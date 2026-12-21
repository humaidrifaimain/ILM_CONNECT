import { randomBytes } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { colomboMonth, MONTHLY_POLICY } from '../src/pricing/monthly-pricing';

const databaseName = 'ilmconnect_demo';
const fixtureId = (name: string) => `demo-${name}`;
const admin = fixtureId('admin');
const lecturer = fixtureId('lecturer');
const student = fixtureId('student');
const course = fixtureId('course');
const moduleId = fixtureId('module');
const lesson = fixtureId('lesson');
const session = fixtureId('session');
const subscription = fixtureId('subscription');
const ticket = fixtureId('ticket');
const fixtureAccountIds = [admin, lecturer, student];

function demoConnection() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo seeding is disabled in production.');
  }

  let url: URL;
  try {
    // Deliberately never use DATABASE_URL or fall back to a linked Neon branch.
    url = new URL(process.env.SEED_DATABASE_URL ?? '');
  } catch {
    throw new Error('Set SEED_DATABASE_URL to a disposable ilmconnect_demo database.');
  }
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const isNeon = url.hostname.endsWith('.neon.tech');
  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    (!isLocal && !isNeon) ||
    url.pathname !== `/${databaseName}` ||
    url.searchParams.has('schema') ||
    url.searchParams.has('options')
  ) {
    throw new Error('Use a local or Neon Postgres URL for the dedicated ilmconnect_demo database.');
  }
  return url.toString();
}

async function main() {
  const connectionString = demoConnection();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 16 || Buffer.byteLength(password) > 72) {
    throw new Error('Set a unique SEED_ADMIN_PASSWORD (at least 16 characters, no more than 72 bytes).');
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    // Non-admin accounts are for display only; no usable password is shipped.
    const otherPasswordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
    const startsAt = new Date(Date.now() - 86_400_000);
    const endsAt = new Date(startsAt.getTime() + 45 * 60_000);
    const tomorrow = new Date(Date.now() + 86_400_000);
    const periodMonth = colomboMonth();
    const expired = new Date('2000-01-01T00:00:00Z');
    const cv = Uint8Array.from(Buffer.from('Synthetic teacher CV fixture. No applicant data.\n'));

    await prisma.$transaction(async (db) => {
      const [{ name }] = await db.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
      if (name !== databaseName || await db.user.count({ where: { id: { notIn: fixtureAccountIds } } })) {
        throw new Error('Refusing to seed a database with non-demo accounts.');
      }

      // These tables are initialized by migrations; never replace the application catalog.
      const [plan, currency] = await Promise.all([
        db.subscriptionPlan.findUnique({ where: { id: 'beginner-qaida-standard' } }),
        db.pricingCurrency.findUnique({ where: { code: 'LKR' } }),
      ]);
      if (plan?.monthlyLkr == null || !currency) {
        throw new Error('Apply the Prisma migrations before loading demo data.');
      }
      const amountLkr = plan.monthlyLkr;

      await db.user.createMany({ skipDuplicates: true, data: [
        { id: admin, email: 'admin@ilmconnect.example', role: 'ADMIN', status: 'ACTIVE', passwordHash, emailVerifiedAt: startsAt },
        { id: lecturer, email: 'lecturer@ilmconnect.example', role: 'LECTURER', status: 'ACTIVE', passwordHash: otherPasswordHash },
        { id: student, email: 'student@ilmconnect.example', role: 'STUDENT', status: 'ACTIVE', passwordHash: otherPasswordHash },
      ] });
      await db.lecturerProfile.createMany({ skipDuplicates: true, data: {
        userId: lecturer, fullName: 'Demo Lecturer', bio: 'Synthetic demo profile.',
        qualifications: 'Demo teaching qualification', specializations: ['Noorani Qaida'],
        languages: ['English'], hourlyAvailabilityJson: [], payoutMethod: 'wise',
        payoutDetails: 'Not a real payout account', status: 'ACTIVE',
      } });
      await db.studentProfile.createMany({ skipDuplicates: true, data: {
        userId: student, fullName: 'Demo Student', phone: '+12025550101',
        country: 'LK', timezone: 'Asia/Colombo', preferredLanguage: 'English',
        learningGoals: 'Practise basic recitation', assignedLecturerId: lecturer, currentTier: plan.tier,
      } });

      await db.learningPath.createMany({ skipDuplicates: true, data: {
        id: course, title: 'Demo Qaida Foundations', level: 'Beginner', difficulty: 'Beginner',
        description: 'Synthetic learning path', targetAudience: 'Beginners', objectives: 'Read basic letters',
      } });
      await db.module.createMany({ skipDuplicates: true, data: {
        id: moduleId, learningPathId: course, title: 'Recognising letters', orderIndex: 1,
      } });
      await db.lesson.createMany({ skipDuplicates: true, data: {
        id: lesson, moduleId, title: 'Introduction to letters', objectives: 'Recognise three letters', orderIndex: 1,
      } });
      await db.courseAssessment.createMany({ skipDuplicates: true, data: {
        id: fixtureId('assessment'), learningPathId: course, lecturerId: lecturer, title: 'Demo letter review',
        questions: [{ id: 'demo-q1', question: 'Write the first letter of the Arabic alphabet.' }],
      } });
      await db.courseRequest.createMany({ skipDuplicates: true, data: {
        id: fixtureId('course-request'), learningPathId: course, studentId: student, lecturerId: lecturer,
        status: 'ACCEPTED', reviewedAt: startsAt,
      } });
      await db.studentProgress.createMany({ skipDuplicates: true, data: {
        id: fixtureId('student-progress'), studentId: student, currentLearningPathId: course,
        currentModuleId: moduleId, currentLessonId: lesson, progressPercentage: 100,
      } });
      await db.certificate.createMany({ skipDuplicates: true, data: {
        id: fixtureId('certificate'), studentId: student, learningPathId: course, scholarId: lecturer,
        performanceSummary: 'Completed the synthetic learning path.',
      } });

      await db.availabilitySlot.createMany({ skipDuplicates: true, data: {
        id: fixtureId('slot'), lecturerId: lecturer, startsAt: tomorrow,
        endsAt: new Date(tomorrow.getTime() + 45 * 60_000),
      } });
      await db.session.createMany({ skipDuplicates: true, data: {
        id: session, lecturerId: lecturer, studentId: student, lessonId: lesson, startsAt, endsAt, status: 'COMPLETED',
      } });
      await db.sessionBlock.createMany({ skipDuplicates: true, data: {
        id: fixtureId('block'), studentId: student, lecturerId: lecturer, session1Id: session, status: 'PENDING',
      } });
      await db.sessionNotes.createMany({ skipDuplicates: true, data: {
        id: fixtureId('session-notes'), sessionId: session, lecturerId: lecturer, topicsCovered: 'Letter recognition',
        homework: 'Practise the first three letters', studentProgressRating: 4, internalNotes: 'Demo only.',
        sharedNotes: 'Good work identifying new letters.',
      } });
      await db.material.createMany({ skipDuplicates: true, data: {
        id: fixtureId('material'), uploaderId: lecturer, sessionId: session, title: 'Demo worksheet (metadata only)',
        fileUrl: 'https://example.invalid/demo-worksheet.pdf', fileType: 'application/pdf',
        fileSize: 0, virusScanStatus: 'CLEAN',
      } });
      await db.rating.createMany({ skipDuplicates: true, data: {
        id: fixtureId('rating'), sessionId: session, studentId: student, lecturerId: lecturer,
        score: 5, comment: 'Synthetic feedback.',
      } });
      await db.progressReport.createMany({ skipDuplicates: true, data: {
        id: fixtureId('progress-report'), studentId: student, lecturerId: lecturer, periodMonth,
        contentJson: { summary: 'Synthetic progress report.' },
      } });

      await db.subscription.createMany({ skipDuplicates: true, data: {
        id: subscription, studentId: student, tier: plan.tier, billingMonth: periodMonth,
        currentPeriodStart: startsAt, currentPeriodEnd: new Date(startsAt.getTime() + 30 * 86_400_000),
        lkrAmount: amountLkr, fxRateApplied: currency.lkrPerUnit,
      } });
      await db.payment.createMany({ skipDuplicates: true, data: {
        id: fixtureId('payment'), subscriptionId: subscription, amountLkr, fxRate: currency.lkrPerUnit,
        gateway: 'demo', gatewayChargeId: 'demo-not-a-charge', processedAt: startsAt, status: 'SUCCESSFUL',
      } });
      await db.payout.createMany({ skipDuplicates: true, data: {
        id: fixtureId('payout'), lecturerId: lecturer, amountLkr: MONTHLY_POLICY.localPayoutLkr, sessionBlocksIncluded: [],
        method: 'demo', periodMonth, status: 'SUCCESSFUL', completedAt: endsAt,
      } });
      await db.monthlyLecturerEarning.createMany({ skipDuplicates: true, data: {
        id: fixtureId('earning'), lecturerId: lecturer, studentId: student, subscriptionId: subscription,
        periodMonth, region: 'LK', amountLkr: MONTHLY_POLICY.localPayoutLkr, payoutId: fixtureId('payout'),
      } });

      await db.message.createMany({ skipDuplicates: true, data: {
        id: fixtureId('message'), threadId: fixtureId('thread'), senderId: lecturer, recipientId: student,
        content: 'Welcome to the demo course.',
      } });
      await db.notification.createMany({ skipDuplicates: true, data: {
        id: fixtureId('notification'), userId: student, type: 'BOOKING_CONFIRMED',
        payloadJson: { sessionId: session, message: 'Demo lesson reminder' }, channel: 'IN_APP', readAt: endsAt,
      } });
      await db.auditLog.createMany({ skipDuplicates: true, data: {
        id: fixtureId('audit'), actorId: admin, action: 'DEMO_SEEDED', entity: 'LearningPath',
        entityId: course, details: { synthetic: true },
      } });
      await db.supportTicket.createMany({ skipDuplicates: true, data: {
        id: ticket, userId: student, type: 'GENERAL_SUPPORT', reason: 'How do I find my demo worksheet?',
      } });
      await db.supportTicketMessage.createMany({ skipDuplicates: true, data: {
        id: fixtureId('ticket-reply'), ticketId: ticket, senderId: admin, senderRole: 'ADMIN',
        senderName: 'Demo Admin', message: 'The demo worksheet appears under Materials.',
      } });
      await db.passwordReset.createMany({ skipDuplicates: true, data: {
        id: fixtureId('expired-reset'), userId: student, tokenHash: randomBytes(32).toString('hex'),
        createdAt: expired, expiresAt: expired,
      } });
      await db.waitlistEntry.createMany({ skipDuplicates: true, data: {
        id: fixtureId('waitlist'), fullName: 'Demo Family', email: 'family@ilmconnect.example',
        phone: '+12025550102', country: 'US', course: 'Noorani Qaida', pace: 'standard',
        notes: 'Synthetic enquiry for dashboard testing.', childAge: '8', teacherPreference: 'no-preference',
      } });
      await db.teacherApplication.createMany({ skipDuplicates: true, data: {
        id: fixtureId('teacher-application'), fullName: 'Demo Applicant', email: 'teacher@ilmconnect.example',
        phone: '+12025550103', country: 'US', qualification: 'Demo teaching qualification',
        experience: '3–5 years', specializations: ['Noorani Qaida'], availability: 'Weekdays',
        cvFileName: 'demo-cv.txt', cvMimeType: 'text/plain', cvSize: cv.byteLength, cvData: cv,
      } });
    }, { timeout: 60_000 });
    console.log('Demo fixtures are ready. Admin: admin@ilmconnect.example');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Demo seeding failed:', error instanceof Error ? error.message : 'Unknown error');
  process.exitCode = 1;
});
