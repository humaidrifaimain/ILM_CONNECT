import { BadRequestException, ServiceUnavailableException, ConflictException, Injectable, Logger, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { Resend } from 'resend';
import * as bcrypt from 'bcrypt';
import { LoginDto, RegisterDto, WaitlistDto } from './dto/auth.dto';
import { Role, UserStatus } from '@prisma/client';
import { validateStudentHours } from '../availability/student-hours';
import { CvUpload, TeacherApplicationDto, validateCv } from './teacher-application';

/** Launch offer: families 1–10 get a free first month, 11–50 a founding-family discount, everyone a free trial. */
export const FREE_MONTH_FAMILIES = 10;
export const FOUNDING_DISCOUNT_FAMILIES = 50;
export type WaitlistOffer = 'free-month' | 'founding-discount' | 'trial';
const OFFER_LABELS: Record<WaitlistOffer, string> = {
  'free-month': 'first month free',
  'founding-discount': 'founding-family discount',
  trial: 'free 30-minute trial',
};
export function waitlistOffer(position: number): WaitlistOffer {
  if (position <= FREE_MONTH_FAMILIES) return 'free-month';
  if (position <= FOUNDING_DISCOUNT_FAMILIES) return 'founding-discount';
  return 'trial';
}
function teacherPreferenceLabel(value: string | null) {
  if (value === 'male') return 'Male teacher';
  if (value === 'female') return 'Female teacher';
  return 'No preference';
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async joinWaitlist(dto: WaitlistDto) {
    const fullName = dto.fullName.trim();
    if (!fullName) throw new BadRequestException('Enter your full name.');
    const email = dto.email.trim().toLowerCase();
    await this.prisma.waitlistEntry.createMany({ data: [{ fullName, email, phone: dto.phone, country: dto.country, course: dto.course, pace: dto.pace, notes: dto.notes, childAge: dto.childAge?.trim() || null, teacherPreference: dto.teacherPreference ?? null }], skipDuplicates: true });
    const entry = await this.prisma.waitlistEntry.findUniqueOrThrow({ where: { email_course: { email, course: dto.course } } });
    // Founding-family position: count distinct families (by email) who joined up to this family's first sign-up.
    const firstJoin = await this.prisma.waitlistEntry.findFirst({ where: { email }, orderBy: { createdAt: 'asc' }, select: { createdAt: true } });
    const earlierFamilies = await this.prisma.waitlistEntry.findMany({ where: { createdAt: { lte: firstJoin?.createdAt ?? entry.createdAt } }, distinct: ['email'], select: { email: true } });
    const position = Math.max(earlierFamilies.length, 1);
    const offer = waitlistOffer(position);
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.RESEND_FROM_EMAIL?.trim();
    if (!apiKey || !from) {
      throw new ServiceUnavailableException('Your request is saved, but email notifications are not configured. Please contact support.');
    }
    try {
      const result = await new Resend(apiKey).emails.send({
        from,
        to: [process.env.WAITLIST_NOTIFICATION_EMAIL?.trim() || 'contact@bitmosolutions.com'],
        replyTo: entry.email,
        subject: 'New Ilmbit trial / waitlist request',
        text: [
          'New Ilmbit trial / waitlist request',
          '',
          `Name: ${entry.fullName}`,
          `Email: ${entry.email}`,
          `Phone / WhatsApp: ${entry.phone || 'Not provided'}`,
          `Country: ${entry.country}`,
          `Course: ${entry.course}`,
          `Learning pace: ${entry.pace === 'fast-track' ? 'Fast Track' : 'Standard'}`,
          `Child's age: ${entry.childAge || 'Not provided'}`,
          `Teacher preference: ${teacherPreferenceLabel(entry.teacherPreference)}`,
          `Founding student #${position}: ${OFFER_LABELS[offer]}`,
          '',
          'Notes / preferred schedule:',
          entry.notes || 'Not provided',
          '',
          `Request ID: ${entry.id}`,
          `Received at: ${entry.createdAt.toISOString()}`,
        ].join('\n'),
      }, { idempotencyKey: `waitlist/${entry.id}` });
      if (result.error || !result.data?.id) throw new Error('Email provider did not accept the notification');
    } catch {
      this.logger.warn('Waitlist request saved; notification delivery failed');
      throw new ServiceUnavailableException('Your request is saved, but we could not email the team. Please try submitting again.');
    }
    return { message: 'Your interest has been registered. Our team will contact you when a suitable schedule is available.', offer };
  }

  async requestPasswordReset(email: string) {
    if (!process.env.RESEND_API_KEY) throw new ServiceUnavailableException('Password reset email is not configured. Please contact support.');
    const message = 'If an active account matches this email, a password reset link will arrive shortly.';
    const user = await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || user.status !== UserStatus.ACTIVE || user.deletedAt) return { message };
    const recent = await this.prisma.passwordReset.findFirst({ where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 60000) } } });
    if (recent) return { message };
    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const reset = await this.prisma.passwordReset.create({ data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 30 * 60000) } });
    const url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/reset-password?token=${token}`;
    try {
      const result = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.RESEND_FROM_EMAIL || 'IlmConnect <onboarding@resend.dev>', to: user.email, subject: 'Reset your IlmConnect password', text: `Reset your password: ${url}\nThis link expires in 30 minutes. If you did not request this, ignore this email.` });
      if (result.error) throw new Error('Delivery failed');
    } catch {
      await this.prisma.passwordReset.delete({ where: { id: reset.id } });
      throw new ServiceUnavailableException('Unable to send password recovery email. Please contact support.');
    }
    return { message };
  }

  async resetPassword(token: string, password: string) {
    if (!/^[a-f0-9]{64}$/.test(token)) throw new BadRequestException('Invalid or expired reset link');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const reset = await this.prisma.passwordReset.findUnique({ where: { tokenHash }, include: { user: true } });
    if (!reset || reset.expiresAt <= new Date() || reset.user.status !== UserStatus.ACTIVE || reset.user.deletedAt) throw new BadRequestException('Invalid or expired reset link');
    const passwordHash = await bcrypt.hash(password, 10);
    await this.prisma.$transaction(async tx => {
      const consumed = await tx.passwordReset.deleteMany({ where: { id: reset.id, expiresAt: { gt: new Date() } } });
      if (consumed.count !== 1) throw new BadRequestException('Invalid or expired reset link');
      await tx.user.update({ where: { id: reset.userId }, data: { passwordHash, tokenVersion: { increment: 1 } } });
      await tx.passwordReset.deleteMany({ where: { userId: reset.userId } });
      await tx.auditLog.create({ data: { actorId: reset.userId, action: 'PASSWORD_RESET', entity: 'USER', entityId: reset.userId, details: {} } });
    });
    return { message: 'Password updated. Sign in with your new password.' };
  }

  async register(dto: RegisterDto) {
    try {
      for (const field of ['fullName', 'phone', 'country', 'timezone'] as const) {
        if (typeof dto[field] !== 'string' || !dto[field].trim()) throw new BadRequestException(`Provide a valid ${field}`);
        dto[field] = dto[field].trim();
      }
      if (dto.phone.startsWith('+')) {
        dto.phone = dto.phone.replace(/[\s()-]/g, '');
        if (!/^\+[1-9]\d{6,14}$/.test(dto.phone)) throw new BadRequestException('Enter a valid WhatsApp number with its country code');
      }
      try { new Intl.DateTimeFormat('en', { timeZone: dto.timezone }); }
      catch { throw new BadRequestException('Choose a valid timezone, such as Asia/Colombo'); }
      if (dto.gender !== undefined && !['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'].includes(dto.gender)) {
        throw new BadRequestException('Choose a valid gender');
      }
      let dateOfBirth: Date | undefined;
      if (dto.dateOfBirth !== undefined) {
        const value = dto.dateOfBirth;
        dateOfBirth = new Date(`${value}T00:00:00.000Z`);
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(dateOfBirth.getTime()) || dateOfBirth.toISOString().slice(0, 10) !== value || value < '0001-01-01' || value > new Date().toISOString().slice(0, 10)) {
          throw new BadRequestException('Enter a valid date of birth that is not in the future');
        }
      }
      const preferredHours = dto.preferredHours === undefined ? [] : validateStudentHours(dto.preferredHours);
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase() },
      });

      if (existingUser) {
        throw new ConflictException('Email already registered');
      }

      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(dto.password, saltRounds);

      const role = dto.role || Role.STUDENT;
      if (role !== Role.STUDENT && role !== Role.LECTURER) throw new BadRequestException('Only student and lecturer accounts can register');
      const status = role === Role.LECTURER ? UserStatus.PENDING : UserStatus.ACTIVE;

      const user = await this.prisma.$transaction(async tx => {
        const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
          role,
          status,
          gender: dto.gender,
          dateOfBirth,
          emailVerifiedAt: role === Role.STUDENT ? new Date() : null, // Auto-verify student for local setup
        },
      });

      if (role === Role.LECTURER) {
        await tx.lecturerProfile.create({
          data: {
            userId: user.id,
            fullName: dto.fullName,
            bio: dto.bio || 'New lecturer onboarding',
            qualifications: dto.qualifications || 'Pending evaluation',
            specializations: dto.specializations || ['Quran Recitation'],
            languages: dto.languages || ['English'],
            hourlyAvailabilityJson: [],
            payoutMethod: dto.payoutMethod || 'wise',
            payoutDetails: dto.payoutDetails || '',
            status: UserStatus.PENDING,
          },
        });
      } else {
        await tx.studentProfile.create({
          data: {
            userId: user.id,
            fullName: dto.fullName,
            phone: dto.phone,
            country: dto.country,
            timezone: dto.timezone,
            preferredLanguage: dto.preferredLanguage || 'English',
            learningGoals: dto.learningGoals || 'Quran Recitation and Tajweed',
            preferredHours,
          },
        });
        await tx.supportTicket.create({
          data: {
            userId: user.id,
            type: 'STUDENT_REGISTRATION',
            reason: 'New student registration. Assign a lecturer using the student’s available time windows.',
            status: 'PENDING',
          },
        });
      }

      // Write audit log
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'USER_REGISTER',
          entity: 'USER',
          entityId: user.id,
          details: {},
        },
      });

        return user;
      });

      return this.sanitizeUser(user);
    } catch (e: any) {
      if (e instanceof ConflictException || e instanceof BadRequestException) throw e;
      throw new InternalServerErrorException(e.message || String(e));
    }
  }

  /**
   * Saves a teacher application with its CV. No account is created: the team reviews it,
   * interviews the applicant, and invites only selected teachers to sign up.
   */
  async submitTeacherApplication(dto: TeacherApplicationDto, file: CvUpload | undefined) {
    const { fileName, mimeType } = validateCv(file);
    let specializations: string[];
    try {
      const parsed: unknown = JSON.parse(dto.specializations);
      if (!Array.isArray(parsed)) throw new Error();
      specializations = parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim().slice(0, 120)).slice(0, 12);
    } catch {
      throw new BadRequestException('Choose at least one subject you can teach.');
    }
    if (!specializations.length) throw new BadRequestException('Choose at least one subject you can teach.');
    const clean = (value?: string) => value?.trim() || null;

    const application = await this.prisma.teacherApplication.create({
      data: {
        fullName: dto.fullName.trim(),
        email: dto.email.trim().toLowerCase(),
        phone: dto.phone.trim(),
        country: dto.country.trim(),
        city: clean(dto.city),
        qualification: dto.qualification.trim(),
        institution: clean(dto.institution),
        experience: dto.experience.trim(),
        specializations,
        availability: dto.availability.trim(),
        about: clean(dto.about),
        cvFileName: fileName,
        cvMimeType: mimeType,
        cvSize: file!.size,
        cvData: Uint8Array.from(file!.buffer),
      },
    });

    // Let the team know. The application is already saved, so a failed email is only logged.
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.RESEND_FROM_EMAIL?.trim();
    if (apiKey && from) {
      try {
        await new Resend(apiKey).emails.send({
          from,
          to: [process.env.WAITLIST_NOTIFICATION_EMAIL?.trim() || 'contact@bitmosolutions.com'],
          replyTo: application.email,
          subject: `New teacher application: ${application.fullName}`,
          text: [
            'New Ilmbit teacher application',
            '',
            `Name: ${application.fullName}`,
            `Email: ${application.email}`,
            `Phone / WhatsApp: ${application.phone}`,
            `Location: ${[application.city, application.country].filter(Boolean).join(', ')}`,
            `Qualification: ${application.qualification}${application.institution ? ` (${application.institution})` : ''}`,
            `Experience: ${application.experience}`,
            `Subjects: ${specializations.join(', ')}`,
            `Availability: ${application.availability}`,
            '',
            'About them:',
            application.about || 'Not provided',
            '',
            `CV: ${fileName} (download it from Admin > Applications)`,
            `Application ID: ${application.id}`,
          ].join('\n'),
        }, { idempotencyKey: `teacher-application/${application.id}` });
      } catch {
        this.logger.warn('Teacher application saved; team notification failed');
      }
    }
    return { received: true };
  }

  async login(dto: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase() },
        include: {
          studentProfile: true,
          lecturerProfile: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      if (user.deletedAt || user.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedException('Account suspended. Please contact administrator.');
      }

      const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
      if (!passwordMatches) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Log active login in audit
      await this.prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: 'USER_LOGIN',
          entity: 'USER',
          entityId: user.id,
          details: {},
        },
      });

      const token = this.generateJwtToken(user.id, user.email, user.role, user.tokenVersion);

      return {
        user: this.sanitizeUser(user),
        token,
      };
    } catch (err: any) {
      console.error('CRITICAL AUTH LOGIN ERROR:', err);
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new InternalServerErrorException(err.message || 'Login failed');
    }
  }

  generateJwtToken(userId: string, email: string, role: Role, version = 0) {
    const payload = { email, sub: userId, role, version };
    return this.jwtService.sign(payload);
  }

  async logout(userId: string) {
    await this.prisma.$transaction(async tx => {
      await tx.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } });
      await tx.auditLog.create({ data: { actorId: userId, action: 'USER_LOGOUT', entity: 'USER', entityId: userId, details: {} } });
    });
  }

  sanitizeUser(user: any) {
    const { passwordHash, twoFactorSecret, ...sanitized } = user;
    return sanitized;
  }
}
