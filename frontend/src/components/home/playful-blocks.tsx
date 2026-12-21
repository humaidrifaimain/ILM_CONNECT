'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  ArrowRight,
  Gift,
  BarChart3,
  BellRing,
  CalendarClock,
  Check,
  CheckCheck,
  Eye,
  Gamepad2,
  Lock,
  MessageCircleHeart,
  Plus,
  UserRoundCheck,
} from 'lucide-react';
import WaitlistButton from '@/components/waitlist-button';
import { COURSES, OFFER_ENDS, formatPlanPrice } from '@/lib/launch-offer';
import { useUserLocation } from '@/lib/use-user-location';
import { Medal, PhoneNote, QuizCard, TabletLesson, TeacherRating } from '@/components/site/illustrations';
import { IslamicStar, Kicker, Wave, arabicFont, chunky, edgeScroll, h2, palette } from './playful-shapes';

// ---------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------
export const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.88, y: 16 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 20 } },
};
export const group: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };
export const inView = { once: true, amount: 0.15 } as const;

// ---------------------------------------------------------------------------
// Founding-student badge
// ---------------------------------------------------------------------------
export function FoundingTicket({ source }: { source: string }) {
  return (
    <WaitlistButton
      source={source}
      className="group inline-flex max-w-full items-center gap-2.5 rounded-full border-2 border-dashed border-[#EAD08A] py-2 pl-3.5 pr-4 text-left text-white transition-colors hover:bg-white/5"
    >
      <Gift className="h-4 w-4 shrink-0 text-[#EAD08A]" aria-hidden="true" />
      <span className="text-[14px] font-bold leading-tight sm:text-[14.5px]">First 10 students<span className="hidden sm:inline"> get their</span><span className="sm:hidden">:</span> first month free</span>
      <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#EAD08A] transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
    </WaitlistButton>
  );
}

// ---------------------------------------------------------------------------
// Product snips (small, crafted, not screenshots)
// ---------------------------------------------------------------------------
function SoundWave() {
  const reduce = useReducedMotion();
  return (
    <span className="flex h-5 items-center gap-[3px]" aria-hidden="true">
      {[8, 14, 20, 12, 18, 9, 15].map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-[#095F46]"
          style={{ height: h }}
          animate={reduce ? undefined : { scaleY: [1, 0.45, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
        />
      ))}
    </span>
  );
}

export function LiveLessonWindow({ className = '' }: { className?: string }) {
  return (
    <div className={`w-[280px] rounded-[24px] bg-white p-2.5 shadow-[0_10px_0_rgba(4,36,27,0.18)] ${className}`}>
      <div className="flex items-center justify-between px-1.5 pb-2 pt-0.5">
        <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#04241B]">
          <span className="h-2 w-2 rounded-full bg-[#E5534B]" /> Live lesson
        </span>
        <span className="text-[12px] font-semibold text-[#04241B]/45">24:10</span>
      </div>
      <div className="grid grid-cols-[1fr_92px] gap-2">
        <div className="flex h-[112px] items-center justify-center rounded-[16px] bg-[#FFF7E8]">
          <span className="text-[64px] leading-none text-[#095F46]" style={arabicFont} aria-hidden="true">ب</span>
        </div>
        <div className="relative h-[112px] overflow-hidden rounded-[16px] bg-[#CDE9F7]">
          <Image src="/images/site/teacher-hijab-tablet.jpg" alt="" fill sizes="92px" className="object-cover object-[50%_25%]" />
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 rounded-[14px] bg-[#CDE9F7] px-3 py-2.5">
        <SoundWave />
        <span className="text-[12.5px] font-bold text-[#04241B]">“Ba. Say it with me!”</span>
      </div>
    </div>
  );
}

export function StreakWeek({ className = '' }: { className?: string }) {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const lessonDays = [1, 3];
  return (
    <div className={`rounded-[22px] bg-[#FFD8C2] px-4 py-3.5 shadow-[0_8px_0_#E0A98A] ${className}`}>
      <p className="font-bricolage text-[15px] font-bold text-[#04241B]">This week: 2 of 2 lessons, MashaAllah!</p>
      <div className="mt-2 flex gap-1.5">
        {days.map((d, i) => (
          <span key={i} className="flex flex-col items-center gap-1">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full ${lessonDays.includes(i) ? 'bg-[#095F46]' : 'bg-white/70'}`}>
              {lessonDays.includes(i) && <IslamicStar size={14} fill={palette.gold} />}
            </span>
            <span className="text-[10.5px] font-bold text-[#04241B]/60">{d}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppNote({ className = '' }: { className?: string }) {
  return (
    <div className={`w-[300px] rounded-[24px] bg-[#EFE7DC] p-3 shadow-[0_10px_0_rgba(0,0,0,0.25)] ${className}`}>
      <div className="flex items-center gap-2.5 px-1 pb-2.5">
        <span className="relative h-9 w-9 overflow-hidden rounded-full">
          <Image src="/images/site/teacher-hijab-tablet.jpg" alt="" fill sizes="36px" className="object-cover object-[50%_20%]" />
        </span>
        <span>
          <span className="block text-[13.5px] font-bold leading-tight text-[#04241B]">Aisha’s teacher</span>
          <span className="block text-[11.5px] text-[#04241B]/55">After today’s lesson</span>
        </span>
      </div>
      <div className="relative rounded-[16px] rounded-tl-[4px] bg-white px-3.5 py-3 text-[13.5px] leading-snug text-[#04241B]">
        Aisha read Ba, Ta and Tha beautifully today. For practice: five minutes of Ba before bed.
        <span className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-[#04241B]/45">
          6:42 pm <CheckCheck className="h-3.5 w-3.5 text-[#34B7F1]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-[16px] bg-white px-3.5 py-2.5">
        <span className="text-[13px] font-bold text-[#095F46]">Quiz: 3 out of 3</span>
        <span className="ml-auto flex gap-0.5 text-[#C9A44B]" aria-label="Three stars">★★★</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inner-page hero (same playful language as the home page)
// ---------------------------------------------------------------------------
export function PlayfulHero({
  kicker,
  title,
  intro,
  actions,
  image,
  imageAlt,
  imagePosition = 'object-center',
}: {
  id: string;
  kicker: string;
  title: ReactNode;
  intro: ReactNode;
  actions?: ReactNode;
  image: string;
  imageAlt: string;
  imagePosition?: string;
}) {
  return (
    <section className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-[#04241B] text-white sm:min-h-[640px] lg:min-h-[700px]">
      {/* One photo fills the hero; a brand-green tint keeps the words readable */}
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" className={`-z-20 object-cover ${imagePosition}`} />
      <div className="absolute inset-0 -z-10 bg-[#04241B]/55" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(9,95,70,0.55)_0%,rgba(4,36,27,0.15)_70%)]" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#04241B]/80 to-transparent" aria-hidden="true" />

      <motion.div initial={false} animate="visible" variants={group} className="mx-auto flex w-full max-w-4xl flex-col items-center px-6 pb-20 pt-36 text-center sm:px-8 sm:pt-40 lg:pb-24 lg:pt-44">
        <motion.div variants={rise}><Kicker tone="gold">{kicker}</Kicker></motion.div>
        <motion.h1 variants={rise} className="mt-5 font-bricolage text-[40px] font-bold leading-[1.12] tracking-tight drop-shadow-[0_2px_18px_rgba(4,36,27,0.45)] sm:text-[56px] lg:text-[66px]">
          {title}
        </motion.h1>
        <motion.p variants={rise} className="mt-6 max-w-2xl text-[17px] leading-relaxed text-white/90 sm:text-[19px]">{intro}</motion.p>
        {actions && <motion.div variants={rise} className="mt-9 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row sm:gap-6">{actions}</motion.div>}
      </motion.div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// One lesson, start to finish: what happens in class, then after it
// ---------------------------------------------------------------------------
function SlidesStop() {
  return (
    <div className="relative h-[78%] w-[86%]" aria-hidden="true">
      <span className="absolute inset-0 translate-x-2 -translate-y-2 rounded-[14px] bg-[#CDE9F7]" />
      <span className="absolute inset-0 flex flex-col rounded-[14px] border-[3px] border-[#04241B] bg-white p-2">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-8 rounded-full bg-[#04241B]/70" />
          <span className="ml-auto text-[9px] font-bold text-[#04241B]/50">3/8</span>
        </span>
        <span className="flex flex-1 items-center justify-center gap-2">
          <span className="text-[30px] leading-none text-[#095F46] sm:text-[40px]" style={arabicFont}>ب</span>
          <span className="flex flex-col gap-1">
            <span className="h-1.5 w-7 rounded-full bg-[#EAD08A]" />
            <span className="h-1.5 w-5 rounded-full bg-[#04241B]/15" />
            <span className="h-1.5 w-6 rounded-full bg-[#04241B]/15" />
          </span>
        </span>
      </span>
    </div>
  );
}

function DuaStop() {
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <span className="whitespace-nowrap rounded-[12px] bg-[#FFE6D6] px-2 py-1 text-[15px] leading-[1.5] text-[#04241B] sm:px-3 sm:py-2 sm:text-[20px]" style={arabicFont}>رَبِّ زِدْنِي عِلْمًا</span>
      <span className="mt-1.5 whitespace-nowrap rounded-full bg-[#095F46] px-2 py-0.5 text-[9px] font-bold text-white sm:px-2.5 sm:text-[10.5px]">Du‘a of the day</span>
    </div>
  );
}

function HabitStop() {
  return (
    <div className="relative flex flex-col items-center" aria-hidden="true">
      <svg viewBox="0 0 64 58" className="h-[42px] w-[46px] sm:h-[58px] sm:w-[64px]">
        <path d="M32 54 C 10 40, 2 28, 4 17 C 6 6, 20 0, 32 13 C 44 0, 58 6, 60 17 C 62 28, 54 40, 32 54 Z" fill="#EAD08A" stroke="#04241B" strokeWidth="3" strokeLinejoin="round" />
        <path d="M22 27 l7 7 l13 -13" fill="none" stroke="#04241B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="mt-1.5 whitespace-nowrap rounded-full bg-[#04241B] px-2 py-0.5 text-[9px] font-bold text-[#EAD08A] sm:px-2.5 sm:text-[10.5px]">Sunnah of the day</span>
    </div>
  );
}

const duringClass = [
  { title: 'Tap to join', line: 'One tap into their own private classroom.', time: 'The start', art: <TabletLesson className="w-full" /> },
  { title: 'Today’s new lesson', line: 'The teacher opens today’s slides and teaches the lesson.', time: '20–25 min', art: <SlidesStop /> },
  { title: 'A du‘a or hadith', line: 'A short du‘a or hadith to learn by heart.', time: '10 min', art: <DuaStop /> },
  { title: 'A good habit', line: 'A teaching of the Prophet ﷺ to carry into the week.', time: '10 min', art: <HabitStop /> },
];

const afterClass = [
  { title: 'A note for you', line: 'How the lesson went, sent to your WhatsApp.', art: <PhoneNote className="h-full w-auto" />, bg: palette.gold, shadow: '#C9A44B' },
  { title: 'They rate the teacher', line: 'Your child reviews every class, so quality stays high.', art: <TeacherRating className="h-full w-auto" />, bg: palette.peach, shadow: '#E0A98A' },
  { title: 'A quick quiz', line: 'A few questions to make today’s lesson stick.', art: <QuizCard className="h-full w-auto" />, bg: '#BFE3C9', shadow: '#8CC5A0' },
  { title: 'Stars and badges', line: 'Every finished quiz earns rewards on the platform.', art: <Medal className="h-full w-auto" />, bg: '#FFFFFF', shadow: 'rgba(4,36,27,0.12)' },
]

export function LessonJourney({ next = '#ffffff' }: { next?: string }) {
  return (
    <>
    <section id="how-it-works" className="relative overflow-hidden bg-[#CDE9F7] pb-24 pt-20 sm:pb-28 scroll-mt-16">
      <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="grid gap-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Kicker>Inside a lesson</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>45 minutes,<br />planned with care.</h2>
          </div>
          <p className="text-[17px] text-[#04241B]/70 sm:text-[18px] lg:col-span-5 lg:pb-2">Every lesson follows the same happy rhythm, so your child always knows what comes next.</p>
        </motion.div>

        {/* During the lesson */}
        <div className="relative mt-12">
          <span className="absolute bottom-10 left-[51px] top-6 border-l-[3px] border-dashed border-[#04241B]/20 sm:left-[61px] md:hidden" aria-hidden="true" />
          <svg viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute left-[12%] top-[40px] hidden h-[110px] w-[76%] lg:block">
            <path d="M0 40 C 140 150, 230 -20, 333 120 S 560 -30, 666 40 S 880 140, 1000 120" fill="none" stroke="#04241B" strokeOpacity="0.28" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
          </svg>
          <motion.ol initial="hidden" whileInView="visible" viewport={inView} variants={group} className="relative grid gap-9 md:grid-cols-2 md:gap-x-10 md:gap-y-12 lg:grid-cols-4 lg:gap-6">
            {duringClass.map(({ title, line, time, art }, i) => (
              <motion.li key={title} variants={pop} className={`flex items-center gap-5 sm:gap-7 lg:flex-col lg:gap-0 lg:text-center ${i % 2 === 1 ? 'lg:mt-10' : ''}`}>
                <motion.div whileHover={{ rotate: i % 2 ? 3 : -3, scale: 1.04 }} className="relative shrink-0">
                  <div className="flex h-[104px] w-[104px] items-center justify-center rounded-full bg-white p-3 shadow-[0_8px_0_rgba(4,36,27,0.08)] sm:h-[124px] sm:w-[124px] sm:p-4 lg:h-[136px] lg:w-[136px] lg:p-4">
                    {art}
                  </div>
                  <span className="absolute -left-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#04241B] font-bricolage text-[15px] font-bold text-[#EAD08A] lg:h-10 lg:w-10 lg:text-[16px]">{i + 1}</span>
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#095F46] px-2.5 py-1 text-[11px] font-bold text-white shadow-[0_3px_0_#04241B] lg:px-3 lg:text-[12px]">{time}</span>
                </motion.div>
                <div className="min-w-0 lg:mt-6">
                  <h3 className="font-bricolage text-[19px] font-bold leading-[1.2] text-[#04241B] sm:text-[21px]">{title}</h3>
                  <p className="mt-1.5 max-w-[260px] text-[14.5px] text-[#04241B]/65 sm:text-[15px] lg:mx-auto lg:max-w-[220px]">{line}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
      <Wave fill={palette.cream} />
    </section>

    {/* After the lesson: its own chapter */}
    <section className="relative overflow-hidden bg-[#FFF7E8] pb-24 pt-14 sm:pb-28 sm:pt-16">
      <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="lg:col-span-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#095F46] px-4 py-2 text-[14px] font-bold text-white shadow-[0_4px_0_#04241B]">
              <Check className="h-4 w-4 stroke-[3] text-[#EAD08A]" aria-hidden="true" />
              Lesson complete
            </span>
            <h3 className="mt-5 font-bricolage text-[30px] font-bold leading-[1.15] text-[#04241B] sm:text-[38px]">Then the fun part.</h3>
            <p className="mt-3 text-[16.5px] text-[#04241B]/70">The learning keeps going, and you stay in the loop.</p>
          </motion.div>
          <motion.ol initial="hidden" whileInView="visible" viewport={inView} variants={group} className={`${edgeScroll} md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:col-span-9 lg:grid-cols-4`}>
            {afterClass.map(({ title, line, art, bg, shadow }) => (
              <motion.li
                key={title}
                variants={pop}
                whileHover={{ y: -6 }}
                className="flex w-[74%] shrink-0 snap-start flex-col rounded-[30px] p-5 text-center sm:w-[46%] md:w-auto"
                style={{ backgroundColor: bg, boxShadow: `0 8px 0 ${shadow}` }}
              >
                <span className="flex h-[120px] items-center justify-center">{art}</span>
                <span className="mt-3 block font-bricolage text-[19px] font-bold leading-[1.2] text-[#04241B]">{title}</span>
                <span className="mx-auto mt-1.5 block max-w-[220px] text-[14px] leading-relaxed text-[#04241B]/70">{line}</span>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
      <Wave fill={next} variant={2} />
    </section>
    </>
  );
}

// ---------------------------------------------------------------------------
// Teachers: who they are and how we choose them
// ---------------------------------------------------------------------------
const teacherChecks = [
  { title: 'Qualified first', line: 'Formal qualifications such as Maulavi, Alim or Hafiz, checked first.' },
  { title: 'Tajweed tested', line: 'We listen to every applicant recite and assess their Tajweed.' },
  { title: 'A real teaching demo', line: 'A sample lesson shows how clearly and patiently they teach children.' },
  { title: 'Interviewed in English', line: 'A full conversation in English, so your child follows every word.' },
];

// Top edges of Wave() above, so a photo can tuck up under the previous section's curve
const waveTops = {
  1: 'M0,46 C220,92 460,4 720,36 C980,68 1210,12 1440,42 L1440,0 L0,0 Z',
  2: 'M0,30 C260,4 520,80 760,52 C1000,24 1220,70 1440,36 L1440,0 L0,0 Z',
} as const;

/**
 * `prev` describes the wave the section above ends on (its background colour and variant),
 * so the photo can run right up into that curve instead of leaving a strip of colour.
 */
export function TeacherSection({ next = palette.cream, prev }: { next?: string; prev?: { bg: string; variant: 1 | 2 } }) {
  return (
    <section id="teachers" className="relative overflow-x-clip bg-[#FFE6D6] scroll-mt-16">
      <div className="grid lg:grid-cols-12">
        {/* One teacher mid-lesson, edge to edge from the left of the screen */}
        <div
          className={`relative z-[1] overflow-hidden lg:col-span-6 lg:h-auto ${
            prev ? '-mt-[36px] h-[336px] sm:-mt-[56px] sm:h-[496px] lg:-mt-[72px]' : 'h-[300px] sm:h-[440px]'
          }`}
        >
          {/* Served as-is: the file is already compressed, so re-encoding it only softens it */}
          <Image
            src="/images/site/teacher-online-lesson.webp"
            alt="Teacher in a kufi giving a live one-to-one lesson to a student on his laptop, the Qur’an open on the desk"
            fill
            unoptimized
            className="object-cover object-[76%_center]"
          />
          {prev && (
            <>
              {/* Phones and tablets: the photo spans the full width, so use the whole curve */}
              <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[-1px] block h-[37px] w-full sm:h-[57px] lg:hidden">
                <path d={waveTops[prev.variant]} fill={prev.bg} />
              </svg>
              {/* Desktop: the photo is the left half, so use the left half of the curve */}
              <svg viewBox="0 0 720 90" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[-1px] hidden h-[73px] w-full lg:block">
                <path d={waveTops[prev.variant]} fill={prev.bg} />
              </svg>
            </>
          )}
        </div>

        <div className="px-6 pb-24 pt-12 sm:px-10 sm:pt-14 lg:col-span-6 lg:flex lg:flex-col lg:justify-center lg:pb-20 lg:pt-14 lg:pl-14 lg:pr-[max(2rem,calc((100vw_-_80rem)/2_+_2rem))]">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise}>
            <Kicker>Our teachers</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>Teachers you’d trust<br />with the Qur’an.</h2>
            <p className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-[#04241B]/70 sm:text-[17px]">
              Qualified scholars, interviewed by our team and fluent in English. Male or female, you choose.
            </p>
          </motion.div>
          <motion.ol initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-8 grid gap-3 sm:grid-cols-2">
            {teacherChecks.map((check, i) => (
              <motion.li key={check.title} variants={pop} className="flex items-start gap-3.5 rounded-[22px] bg-white p-4 sm:p-5">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[3px] border-dashed border-[#095F46] font-bricolage text-[18px] font-bold text-[#095F46] ${i % 2 ? 'rotate-6' : '-rotate-6'}`}>
                  {i + 1}
                </span>
                <span className="block">
                  <h3 className="font-bricolage text-[16.5px] font-bold leading-[1.2] text-[#04241B] sm:text-[17px]">{check.title}</h3>
                  <p className="mt-1 text-[14px] leading-snug text-[#04241B]/65">{check.line}</p>
                </span>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
      <Wave fill={next} className="z-[2]" />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Courses as game-style levels, each with its own join button
// ---------------------------------------------------------------------------
const levelColours = [
  { bg: palette.gold, shadow: '#C9A44B' },
  { bg: palette.sky, shadow: '#7DBFE3' },
  { bg: palette.peach, shadow: '#E0A98A' },
];

export function LevelCards({ source }: { source: string }) {
  const { isSriLanka } = useUserLocation();
  const price = formatPlanPrice('standard', isSriLanka);
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group} className={`${edgeScroll} gap-5 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-0`}>
      {COURSES.map((course, i) => {
        const colour = levelColours[i];
        return (
          <motion.article
            key={course.id}
            variants={pop}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="flex w-[84%] shrink-0 snap-center flex-col rounded-[36px] p-3 sm:w-[58%] lg:w-auto"
            style={{ backgroundColor: colour.bg, boxShadow: `0 10px 0 ${colour.shadow}` }}
          >
            <div className="relative h-[210px] overflow-hidden rounded-[28px]">
              <Image src={course.image} alt={course.imageAlt} fill sizes="(max-width: 768px) 92vw, 400px" className="object-cover" />
              <span className="absolute right-3 top-3">
                <IslamicStar size={64} fill={palette.deep}>
                  <span className="block text-center font-bricolage text-[11px] font-bold leading-[1.1] text-[#EAD08A]">Level<br /><span className="text-[18px]">{i + 1}</span></span>
                </IslamicStar>
              </span>
            </div>
            <div className="relative -mt-9 ml-4 w-fit -rotate-3 rounded-[18px] bg-white px-4 py-2 shadow-[0_5px_0_rgba(4,36,27,0.12)]">
              <span className="text-[34px] leading-none text-[#095F46]" style={arabicFont} aria-hidden="true">{course.arabic}</span>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-bricolage text-[25px] font-bold leading-[1.2] text-[#04241B]">{course.title}</h3>
                <span className="shrink-0 rounded-full bg-white/70 px-2.5 py-1 text-[12.5px] font-bold text-[#04241B]">{course.age}</span>
              </div>
              <p className="mt-1.5 text-[15px] text-[#04241B]/75">{course.line}</p>
              <ul className="mt-4 space-y-2 text-[14.5px] font-semibold text-[#04241B]/85">
                {course.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#095F46]">
                      <Check className="h-3 w-3 stroke-[3] text-white" aria-hidden="true" />
                    </span>
                    {outcome}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((s) => (
                  <span key={s} className={`h-2 flex-1 rounded-full ${s <= i ? 'bg-[#095F46]' : 'bg-white/70'}`} />
                ))}
              </div>
              <div className="mt-auto pt-6">
                <p className="mb-3 text-[14px] font-semibold text-[#04241B]/70">
                  From <span className="font-bricolage text-[22px] font-bold text-[#04241B]">{price}</span> a month
                </p>
                <WaitlistButton course={course.id} source={`${source}-course-${i + 1}`} className={`${chunky.green} w-full`}>
                  Join the waitlist
                </WaitlistButton>
              </div>
            </div>
          </motion.article>
        );
      })}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Peace-of-mind tiles for parents
// ---------------------------------------------------------------------------
const promiseTiles = [
  { icon: UserRoundCheck, text: 'You choose the teacher', bg: palette.gold },
  { icon: BellRing, text: 'Class reminders on WhatsApp', bg: palette.sky },
  { icon: Lock, text: 'Private classroom, not Zoom', bg: palette.peach },
  { icon: MessageCircleHeart, text: 'Lesson notes on WhatsApp', bg: '#ffffff' },
  { icon: Eye, text: 'Sit in any time', bg: palette.sky },
  { icon: BarChart3, text: 'Regular assessments', bg: palette.peach },
  { icon: Gamepad2, text: 'Games and quizzes', bg: '#ffffff' },
  { icon: CalendarClock, text: 'Free rescheduling', bg: palette.gold },
];

export function PromiseTiles() {
  return (
    <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={group} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {promiseTiles.map(({ icon: Icon, text, bg }, i) => (
        <motion.li
          key={text}
          variants={pop}
          whileHover={{ y: -4, rotate: i % 2 ? 1.5 : -1.5 }}
          className="flex flex-col gap-3 rounded-[22px] p-4 text-[#04241B]"
          style={{ backgroundColor: bg }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#04241B] text-[#EAD08A]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-bricolage text-[15.5px] font-bold leading-[1.2]">{text}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

// ---------------------------------------------------------------------------
// FAQ: colourful, chunky, numbered
// ---------------------------------------------------------------------------
const faqColours = [
  { bg: palette.gold, shadow: '#B38D35' },
  { bg: palette.sky, shadow: '#7DBFE3' },
  { bg: palette.peach, shadow: '#E0A98A' },
  { bg: '#D9EFE3', shadow: '#8CC5A6' },
];

export function PlayfulFaq({ id, title, intro, items }: { id: string; title: ReactNode; intro?: ReactNode; items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={id} className="relative overflow-hidden bg-[#FFF7E8] py-20 sm:py-24 scroll-mt-16">
      <div className="relative mx-auto grid w-full max-w-[1360px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <Kicker>Good to know</Kicker>
          <h2 id={`${id}-heading`} className={`${h2} mt-3 text-[#04241B]`}>{title}</h2>
          {intro && <p className="mt-4 max-w-sm text-[16px] text-[#04241B]/65">{intro}</p>}
          <div className="relative mt-8 hidden rounded-[30px] lg:block bg-[#095F46] p-6 text-white shadow-[0_8px_0_#04241B]">
            <span className="absolute -right-3 -top-5">
              <IslamicStar size={64} fill={palette.gold}>
                <span className="font-bricolage text-[26px] font-bold text-[#04241B]">?</span>
              </IslamicStar>
            </span>
            <p className="pr-10 font-bricolage text-[20px] font-bold leading-[1.2]">Still wondering about something?</p>
            <p className="mt-2 text-[14.5px] text-emerald-50/80">Ask us anything. A real person replies, usually the same day.</p>
            <a href="mailto:support@ilmbit.com" className={`${chunky.gold} mt-5 w-full`}>Email our team</a>
          </div>
        </motion.div>

        <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={group} className="space-y-4 lg:col-span-8" aria-labelledby={`${id}-heading`}>
          {items.map((item, idx) => {
            const isOpen = open === idx;
            const colour = faqColours[idx % faqColours.length];
            return (
              <motion.li
                key={item.q}
                variants={pop}
                className="rounded-[26px] transition-transform"
                style={{ backgroundColor: colour.bg, boxShadow: `0 ${isOpen ? 8 : 5}px 0 ${colour.shadow}` }}
              >
                <button
                  type="button"
                  id={`${id}-q-${idx}`}
                  onClick={() => setOpen(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-a-${idx}`}
                  className="flex w-full items-center gap-4 rounded-[26px] px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#095F46]/30 sm:px-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white font-bricolage text-[17px] font-bold text-[#095F46]">
                    {idx + 1}
                  </span>
                  <span className="flex-1 font-bricolage text-[17px] font-bold leading-[1.25] text-[#04241B] sm:text-[19px]">{item.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isOpen ? 'bg-[#04241B] text-[#EAD08A]' : 'bg-[#04241B]/10 text-[#04241B]'}`}
                  >
                    <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`${id}-a-${idx}`}
                      role="region"
                      aria-labelledby={`${id}-q-${idx}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="mx-3 mb-3 rounded-[20px] bg-white px-5 py-4 text-[15.5px] leading-relaxed text-[#04241B]/75 sm:mx-4 sm:mb-4">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </motion.ul>
          <div className="relative mt-10 rounded-[30px] lg:hidden bg-[#095F46] p-6 text-white shadow-[0_8px_0_#04241B]">
          <span className="absolute -right-3 -top-5">
            <IslamicStar size={64} fill={palette.gold}>
              <span className="font-bricolage text-[26px] font-bold text-[#04241B]">?</span>
            </IslamicStar>
          </span>
          <p className="pr-10 font-bricolage text-[20px] font-bold leading-[1.2]">Still wondering about something?</p>
          <p className="mt-2 text-[14.5px] text-emerald-50/80">Ask us anything. A real person replies, usually the same day.</p>
          <a href="mailto:support@ilmbit.com" className={`${chunky.gold} mt-5 w-full`}>Email our team</a>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Closing call to action: "join the first students"
// ---------------------------------------------------------------------------
const ctaFaces = [
  { src: '/images/site/girl-pink-hijab.jpg', pos: 'object-[45%_35%]' },
  { src: '/images/site/girl-hijab-tablet.jpg', pos: 'object-[55%_30%]' },
  { src: '/images/site/boy-quran-smile.jpg', pos: 'object-[50%_22%]' },
  { src: '/images/site/boy-kufi-laptop.jpg', pos: 'object-[37%_22%]' },
];

// The launch offer in three big numbers
const ctaOffer = [
  { big: '10', text: 'First month free for the first 10 students' },
  { big: '50', text: 'Up to 50 students get exclusive discounts' },
  { big: '30′', text: 'Everyone gets a free 30-minute session' },
];

export function PlayfulFinalCta({ source, title, line }: { source: string; title?: ReactNode; line?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-[#EAD08A] py-14 sm:py-16 lg:py-20">
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-14">
        {/* The ask */}
        <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group} className="lg:col-span-7">
          <motion.div variants={pop} className="flex">
            <div className="flex -space-x-4">
              {ctaFaces.map((face, i) => (
                <motion.span
                  key={face.src}
                  whileHover={{ y: -6 }}
                  className="relative h-14 w-14 overflow-hidden rounded-full border-[4px] border-[#EAD08A] sm:h-16 sm:w-16"
                  style={{ zIndex: ctaFaces.length - i }}
                >
                  <Image src={face.src} alt="" fill sizes="80px" className={`object-cover ${face.pos}`} />
                </motion.span>
              ))}
              <span className="relative flex h-14 w-14 flex-col items-center justify-center rounded-full border-[3px] border-dashed border-[#04241B]/50 bg-[#FFF7E8] sm:h-16 sm:w-16">
                <Plus className="h-4 w-4 text-[#095F46]" aria-hidden="true" />
                <span className="text-center text-[10px] font-bold leading-[1.1] text-[#04241B] sm:text-[11px]">Your<br />child</span>
              </span>
            </div>
          </motion.div>
          <motion.h2 variants={rise} className={`${h2} mt-6 text-[#04241B]`}>
            {title ?? <>Want to grab<br />your child’s <span className="relative whitespace-nowrap"><span className="relative z-10">spot?</span><span className="absolute inset-x-[-4px] bottom-[6%] -z-0 h-[38%] -rotate-1 rounded-[6px] bg-[#FFF7E8]" aria-hidden="true" /></span></>}
          </motion.h2>
          <motion.p variants={rise} className="mt-4 max-w-lg text-[16px] text-[#04241B]/75 sm:text-[18px]">
            {line ?? `Spots are limited, and the launch offer ends ${OFFER_ENDS}. Joining takes a minute, with no payment.`}
          </motion.p>
          <motion.div variants={pop} className="mt-8">
            <WaitlistButton source={source} className={`${chunky.green} w-full px-10 sm:w-auto`}>
              Grab their spot
              <ArrowRight className="h-4 w-4 text-[#EAD08A]" aria-hidden="true" />
            </WaitlistButton>
          </motion.div>
        </motion.div>

        {/* The offer, in three big numbers */}
        <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={group} className="divide-y-2 divide-dashed divide-[#04241B]/20 border-y-2 border-dashed border-[#04241B]/20 lg:col-span-5">
          {ctaOffer.map(({ big, text }) => (
            <motion.li key={big} variants={rise} className="flex items-center gap-5 py-4 sm:gap-6 sm:py-5">
              <span className="w-[92px] shrink-0 font-bricolage text-[52px] font-bold leading-none tracking-tight text-[#095F46] sm:w-[108px] sm:text-[60px]">{big}</span>
              <span className="text-[16px] font-bold leading-snug text-[#04241B] sm:text-[18px]">{text}</span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
