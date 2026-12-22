import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ExchangeRateService } from '../pricing/exchange-rate.service';
import { Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { CreateLecturerDto, UpdateLecturerDto } from './dto/create-lecturer.dto';
import { MONTHLY_POLICY, colomboMonth, monthPeriod, money } from '../pricing/monthly-pricing';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService, private exchange?: ExchangeRateService) {}

  async getWaitlist() { return this.prisma.waitlistEntry.findMany({ orderBy: { createdAt: 'desc' } }); }

  /** Teacher applications, newest first, without the CV bytes. */
  async getTeacherApplications() {
    return this.prisma.teacherApplication.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, fullName: true, email: true, phone: true, country: true, city: true, qualification: true, institution: true, experience: true, specializations: true, availability: true, about: true, cvFileName: true, cvSize: true, createdAt: true },
    });
  }

  async getTeacherApplicationCv(id: string) {
    const application = await this.prisma.teacherApplication.findUnique({ where: { id }, select: { cvData: true, cvMimeType: true, cvFileName: true } });
    if (!application) throw new NotFoundException('Application not found');
    return application;
  }

  async deleteTeacherApplication(id: string) {
    const { count } = await this.prisma.teacherApplication.deleteMany({ where: { id } });
    if (!count) throw new NotFoundException('Application not found');
    return { deleted: true };
  }

  async deleteWaitlistEntry(id: string) {
    return this.prisma.waitlistEntry.delete({ where: { id } });
  }

  async getStats() {
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const endOfToday = new Date(today);
    endOfToday.setDate(today.getDate() + 1);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    const startOfMonth = monthPeriod(colomboMonth()).start;

    const [
      totalStudents,
      activeStudents,
      activeLecturers,
      pendingApplications,
      sessionsToday,
      sessionsThisWeek,
      mrrRes,
      revenueRes,
      payoutsRes,
      ratingRes,
      paymentFailures,
      unassignedStudents,
      lecturerChangeRequests,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
      this.prisma.user.count({ where: { role: 'STUDENT', status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { role: 'LECTURER', status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { role: 'LECTURER', status: 'PENDING' } }),
      this.prisma.session.count({ where: { startsAt: { gte: today, lt: endOfToday } } }),
      this.prisma.session.count({ where: { startsAt: { gte: startOfWeek, lt: endOfWeek } } }),
      this.prisma.subscription.aggregate({
        _sum: { lkrAmount: true },
        where: { status: 'ACTIVE', currentPeriodEnd: { gt: now } },
      }),
      this.prisma.payment.aggregate({
        _sum: { amountLkr: true },
        where: { status: 'SUCCESSFUL', processedAt: { gte: startOfMonth } },
      }),
      this.prisma.payout.aggregate({
        _sum: { amountLkr: true },
        where: { status: 'SUCCESSFUL', completedAt: { gte: startOfMonth } },
      }),
      this.prisma.rating.aggregate({
        _avg: { score: true },
      }),
      this.prisma.payment.count({
        where: { status: 'FAILED', processedAt: { gte: startOfWeek } },
      }),
      this.prisma.studentProfile.count({ where: { assignedLecturerId: null } }),
      this.prisma.supportTicket.count({ where: { type: 'LECTURER_CHANGE', status: 'PENDING' } }),
    ]);

    const mrrLKR = mrrRes._sum.lkrAmount || 0;
    const mrrUSD = null; // No verified currency conversion is configured.
    const revenueThisMonth = revenueRes._sum.amountLkr || 0;
    const payoutsThisMonth = payoutsRes._sum.amountLkr || 0;
    const avgRating = ratingRes._avg.score ? Number(ratingRes._avg.score.toFixed(1)) : 0;

    return {
      revenueThisMonth,
      mrrLKR,
      mrrUSD,
      activeStudents,
      totalStudents,
      activeLecturers,
      pendingApplications,
      sessionsToday,
      sessionsThisWeek,
      payoutsThisMonth,
      profitThisMonth: revenueThisMonth - payoutsThisMonth,
      unassignedStudents,
      lecturerChangeRequests,
      paymentFailures,
      churnRate: null,
      avgRating,
    };
  }

  async getUsers(role?: string, status?: string) {
    const roleFilter = role?.toUpperCase();
    const statusFilter = status?.toUpperCase();
    if (roleFilter && roleFilter !== 'ALL' && !Object.values(Role).includes(roleFilter as Role)) throw new BadRequestException('Invalid user role');
    if (statusFilter && statusFilter !== 'ALL' && !Object.values(UserStatus).includes(statusFilter as UserStatus)) throw new BadRequestException('Invalid user status');
    return this.prisma.user.findMany({
      where: {
        ...(roleFilter && roleFilter !== 'ALL' && { role: roleFilter as Role }),
        ...(statusFilter && statusFilter !== 'ALL' && { status: statusFilter as UserStatus }),
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        studentProfile: {
          select: {
            fullName: true,
            phone: true,
            country: true,
            currentTier: true,
            preferredHours: true,
            timezone: true,
            assignedLecturer: {
              select: {
                userId: true,
                fullName: true,
              },
            },
          },
        },
        lecturerProfile: {
          select: {
            fullName: true,
            specializations: true,
            ratingAvg: true,
            ratingCount: true,
            status: true,
            hourlyAvailabilityJson: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createLecturer(dto: import('./dto/create-lecturer.dto').CreateLecturerDto, adminUserId?: string) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existing) {
      throw new ConflictException(`User with email ${email} already exists`);
    }

    const saltRounds = 10;
    const defaultPassword = dto.password;
    const passwordHash = await bcrypt.hash(defaultPassword, saltRounds);

    const specializations = dto.specializations || ['Quran Recitation'];

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role: Role.LECTURER,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date(),
        lecturerProfile: {
          create: {
            fullName: dto.fullName.trim(),
            bio: dto.bio || `Islamic Scholar & Lecturer in ${specializations.join(', ')}`,
            qualifications: dto.qualifications || '',
            specializations,
            languages: dto.languages || ['English', 'Arabic'],
            hourlyAvailabilityJson: Array.isArray(dto.hourlyAvailabilityJson) && dto.hourlyAvailabilityJson.length >= 4
              ? dto.hourlyAvailabilityJson
              : [10, 11, 12, 13],
            payoutMethod: 'bank_transfer',
            payoutDetails: '',
            ratingAvg: 0,
            ratingCount: 0,
            status: UserStatus.ACTIVE,
          },
        },
      },
      include: {
        lecturerProfile: true,
      },
    });

    if (adminUserId) {
      await this.prisma.auditLog.create({
        data: {
          action: 'ADMIN_CREATED_LECTURER',
          actorId: adminUserId,
          entity: 'USER',
          entityId: user.id,
          details: { lecturerId: user.id, email: user.email, name: dto.fullName },
        },
      }).catch(() => null);
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      lecturerProfile: user.lecturerProfile,
    };
  }

  async assignLecturerForRequest(requestId: string, lecturerUserId: string, adminUserId: string) {
    return this.prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${'assignment-request:' + requestId}))::text`;
      const request = await tx.supportTicket.findUnique({ where: { id: requestId } });
      if (!request) throw new NotFoundException('Assignment request not found');
      if (!['STUDENT_REGISTRATION', 'LECTURER_CHANGE', 'STUDENT_REASSIGNMENT'].includes(request.type)) throw new BadRequestException('This request does not require lecturer assignment');
      if (request.status === 'RESOLVED') throw new BadRequestException('This request has already been resolved');
      const studentUserId = request.userId;
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${'student:' + studentUserId}))::text`;
      const studentUser = await tx.user.findUnique({
        where: { id: studentUserId },
        include: { studentProfile: true },
      });
      if (!studentUser) throw new NotFoundException('Student user not found');
      if (studentUser.role !== Role.STUDENT || studentUser.status !== UserStatus.ACTIVE || studentUser.deletedAt) throw new BadRequestException('Choose an active student account');
      if (!studentUser.studentProfile) throw new NotFoundException('Student profile not found');
      if (request.type === 'STUDENT_REGISTRATION' && studentUser.studentProfile.assignedLecturerId) throw new BadRequestException('This student already has a lecturer. Use a lecturer change request to reassign.');

      const lecturerProfile = await tx.lecturerProfile.findUnique({
        where: { userId: lecturerUserId },
        include: { user: { select: { status: true, deletedAt: true, role: true } } },
      });
      if (!lecturerProfile) throw new NotFoundException('Lecturer profile not found');
      if (lecturerProfile.user.role !== Role.LECTURER || lecturerProfile.user.status !== UserStatus.ACTIVE || lecturerProfile.user.deletedAt || lecturerProfile.status !== UserStatus.ACTIVE) throw new BadRequestException('Choose an active lecturer');

      const preferredHours = studentUser.studentProfile.preferredHours;
      const lecturerHours = lecturerProfile.hourlyAvailabilityJson;
      if (Array.isArray(preferredHours) && preferredHours.length > 0 &&
          (!Array.isArray(lecturerHours) || !preferredHours.some(hour => lecturerHours.includes(hour)))) {
        throw new BadRequestException('This lecturer has no shift in the student’s available time windows (Asia/Colombo)');
      }

      const updated = await tx.studentProfile.update({
        where: { userId: studentUserId },
        data: { assignedLecturerId: lecturerUserId },
        include: { assignedLecturer: { select: { userId: true, fullName: true } } },
      });
      await tx.supportTicket.update({ where: { id: requestId }, data: { status: 'RESOLVED', resolvedAt: new Date() } });
      await tx.auditLog.create({
        data: {
          action: 'ADMIN_ASSIGNED_LECTURER',
          actorId: adminUserId,
          entity: 'STUDENT_PROFILE',
          entityId: studentUserId,
          details: { studentUserId, lecturerUserId, requestId },
        },
      });

      return updated;
    });
  }

  async updateLecturer(id: string, dto: UpdateLecturerDto, actorId?: string) {
    const lecturerProfile = await this.prisma.lecturerProfile.findUnique({
      where: { userId: id }
    });
    if (!lecturerProfile) {
      throw new NotFoundException('Lecturer profile not found');
    }
    
    return this.prisma.$transaction(async tx => {
      const result = await tx.lecturerProfile.update({ where: { userId: id }, data: { hourlyAvailabilityJson: dto.hourlyAvailabilityJson } });
      if (actorId) await tx.auditLog.create({ data: { actorId, action: 'LECTURER_AVAILABILITY_UPDATED', entity: 'LECTURER_PROFILE', entityId: id, details: { hours: dto.hourlyAvailabilityJson } } });
      return result;
    });
  }

  async updateUserStatus(id: string, status: UserStatus, actorId?: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.$transaction(async tx => {
      const result = await tx.user.update({
        where: { id },
        data: { status, ...(user.status !== status ? { tokenVersion: { increment: 1 } } : {}) },
        select: { id: true, email: true, role: true, status: true, createdAt: true },
      });
      if (user.role === Role.LECTURER) await tx.lecturerProfile.updateMany({ where: { userId: id }, data: { status } });
      if (actorId) await tx.auditLog.create({ data: { actorId, action: 'USER_STATUS_UPDATED', entity: 'USER', entityId: id, details: { previousStatus: user.status, status } } });
      return result;
    });
  }

  async getSessions() {
    return this.prisma.session.findMany({
      include: {
        student: {
          include: {
            user: { select: { id: true, email: true } },
          },
        },
        lecturer: {
          include: {
            user: { select: { id: true, email: true } },
          },
        },
        lesson: {
          include: {
            module: {
              include: {
                learningPath: true,
              },
            },
          },
        },
        notes: true,
      },
      orderBy: { startsAt: 'desc' },
    });
  }

  async getFinanceOverview() {
    const payments = await this.prisma.payment.findMany({
      where: { status: 'SUCCESSFUL' },
      orderBy: { processedAt: 'desc' },
    });

    const payouts = await this.prisma.payout.findMany({
      include: { lecturer: { select: { fullName: true } }, monthlyEarnings: { select: { studentId: true, region: true, amountLkr: true } } },
      orderBy: { initiatedAt: 'desc' },
    });

    const currentMonth = colomboMonth();
    const monthStart = monthPeriod(currentMonth).start;
    const monthlyPayments = await this.prisma.payment.findMany({
      where: { status: 'SUCCESSFUL', processedAt: { gte: monthStart } },
      select: { amountLkr: true, subscription: { select: { tier: true, studentId: true } } },
    });
    const grouped = new Map<string, { revenue: number; students: Set<string> }>();
    for (const payment of monthlyPayments) {
      const tier = payment.subscription.tier;
      const row = grouped.get(tier) || { revenue: 0, students: new Set<string>() };
      row.revenue += payment.amountLkr;
      row.students.add(payment.subscription.studentId);
      grouped.set(tier, row);
    }
    const revenueByPlan = Array.from(grouped, ([tier, row]) => ({ tier, revenue: row.revenue, students: row.students.size }));
    const exchangeRates = this.exchange ? await this.exchange.snapshot() : [];
    const usd = exchangeRates.find(row => row.code === 'USD');
    const plans = this.exchange ? await this.prisma.subscriptionPlan.findMany({ orderBy: [{ courseId: 'asc' }, { sessions: 'asc' }] }) : [];
    const pricing = plans.map(plan => {
      const monthlyUsd = plan.tier === 'Fast Track' ? MONTHLY_POLICY.fastTrackFeeUsd : MONTHLY_POLICY.standardFeeUsd;
      return { ...plan, monthlyUsd, monthlyLkr: plan.tier === 'Fast Track' ? null : MONTHLY_POLICY.localFeeLkr, internationalLkr: usd?.available && !usd.stale ? money(monthlyUsd * usd.lkrPerUnit) : null };
    });
    const earnings = await this.prisma.monthlyLecturerEarning.findMany({ include: { subscription: { select: { lkrAmount: true } } } });
    const current = earnings.filter(row => row.periodMonth === currentMonth);
    const tuitionLkr = money(current.reduce((sum, row) => sum + row.subscription.lkrAmount, 0));
    const lecturerLkr = current.reduce((sum, row) => sum + row.amountLkr, 0);
    const unpaidMonths = [...new Set(earnings.filter(row => !row.payoutId && row.periodMonth < currentMonth).map(row => row.periodMonth))].sort().reverse();
    return { payments, payouts, revenueByPlan, exchangeRates, pricing, policy: MONTHLY_POLICY, unpaidMonths,
      monthlySummary: { month: currentMonth, students: current.length, tuitionLkr, lecturerLkr, remainingLkr: money(tuitionLkr - lecturerLkr) } };
  }

  async getFeedback() {
    return this.prisma.rating.findMany({
      select: { id: true, score: true, comment: true, createdAt: true, student: { select: { fullName: true } }, lecturer: { select: { fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      include: { actor: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updatePayoutStatus(id: string, status: string, actorId?: string) {
    if (!['SUCCESSFUL', 'FAILED'].includes(status)) throw new BadRequestException('Choose SUCCESSFUL or FAILED');
    return this.prisma.$transaction(async tx => {
      const payout = await tx.payout.findUnique({ where: { id } });
      if (!payout) throw new NotFoundException('Payout not found');
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${payout.lecturerId}))`;
      const updated = await tx.payout.updateMany({ where: { id, status: 'PENDING' }, data: { status: status as any, completedAt: status === 'SUCCESSFUL' ? new Date() : null } });
      if (updated.count !== 1) throw new BadRequestException('Only pending payouts can be processed');
      if (status === 'FAILED') await tx.monthlyLecturerEarning.updateMany({ where: { payoutId: id }, data: { payoutId: null } });
      const blockIds = Array.isArray(payout.sessionBlocksIncluded) ? payout.sessionBlocksIncluded.filter((value): value is string => typeof value === 'string') : [];
      await tx.sessionBlock.updateMany({ where: { id: { in: blockIds }, lecturerId: payout.lecturerId }, data: { status: status === 'SUCCESSFUL' ? 'PAID_OUT' : 'COMPLETED' } });
      if (actorId) await tx.auditLog.create({ data: { actorId, action: 'PAYOUT_STATUS_UPDATED', entity: 'PAYOUT', entityId: id, details: { status, amountLkr: payout.amountLkr } } });
      return tx.payout.findUnique({ where: { id } });
    });
  }
}
