'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import WaitlistButton from '@/components/waitlist-button';
import { Float, IslamicStar, Kicker, Wave, arabicFont, chunky, h2, palette } from '@/components/home/playful-shapes';
import {
  FoundingTicket,
  LessonJourney,
  LevelCards,
  PlayfulFaq,
  PlayfulFinalCta,
  PromiseTiles,
  TeacherSection,
  WhatsAppNote,
  group,
  inView,
  pop,
  rise,
} from '@/components/home/playful-blocks';

const heroFacts = [
  { big: '1:1', label: 'One teacher, one child' },
  { big: '4+', label: 'From age four: Qaida, Tajweed and Hifz' },
  { big: '2–3', label: 'Live lessons a week, at times you choose' },
  { big: 'Free', label: '30-minute trial lesson first' },
];

// Long eased fade on the left edge, so the photo melts into the green with no visible seam
const heroPhotoMask = {
  WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.03) 6%, rgba(0,0,0,0.09) 12%, rgba(0,0,0,0.19) 18%, rgba(0,0,0,0.32) 24%, rgba(0,0,0,0.47) 30%, rgba(0,0,0,0.62) 36%, rgba(0,0,0,0.76) 42%, rgba(0,0,0,0.88) 48%, rgba(0,0,0,0.96) 54%, #000 60%)',
  maskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.03) 6%, rgba(0,0,0,0.09) 12%, rgba(0,0,0,0.19) 18%, rgba(0,0,0,0.32) 24%, rgba(0,0,0,0.47) 30%, rgba(0,0,0,0.62) 36%, rgba(0,0,0,0.76) 42%, rgba(0,0,0,0.88) 48%, rgba(0,0,0,0.96) 54%, #000 60%)',
} as const;

const alongTheWay = [
  { value: '100', label: 'du‘as for every day', fill: palette.gold },
  { value: '25', label: 'hadith by heart', fill: palette.sky },
  { value: '1', label: 'good habit a day', fill: palette.peach },
];

const swaps = [
  { from: 'One teacher for twenty children', to: 'One teacher, just for them' },
  { from: 'A drive there and back', to: 'One tap, from home' },
  { from: 'Fixed class times', to: 'Times that suit your week' },
  { from: 'Guessing how it’s going', to: 'A note after every lesson' },
  { from: 'A missed class is lost', to: 'Rescheduled, no fuss' },
];

const faqs = [
  { q: 'What do the first students get?', a: 'The first 10 students to join get their first month of Standard lessons free. Students 11 to 50 get an exclusive founding-student discount. Everyone gets a free 30-minute trial lesson.' },
  { q: 'Does joining the waitlist cost anything?', a: 'No. It’s free, takes about a minute, and you can change your mind any time. We’ll contact you before launch to match a teacher and pick a time.' },
  { q: 'What age can my child start?', a: 'From age 4. Most little ones begin with the Noorani Qaida, then move on to Tajweed and Hifz at their own pace. Teens and adults are welcome too.' },
  { q: 'Who are the teachers?', a: 'Qualified scholars who pass four checks: qualifications, a recitation and Tajweed assessment, a live teaching demo and an English interview. You choose a male or female teacher.' },
  { q: 'How do the lessons work?', a: 'Every lesson is live, one-to-one and about 45 minutes long: today’s new lesson with slides, then a du‘a or hadith, then a good habit from the Sunnah. Afterwards you get a note on WhatsApp, and your child takes a quick quiz to earn stars and badges. A laptop, tablet or phone with a camera is all you need.' },
  { q: 'Will I hear how my child is doing?', a: 'Yes. You get class reminders and a short note from the teacher after every lesson on WhatsApp, plus a monthly progress report with quiz scores and badges.' },
  { q: 'What if we need to miss a lesson?', a: 'Reschedule for free up to 12 hours before it starts. No long contracts; cancel any month.' },
];

export default function HomePage() {

  return (
    <>
      {/* ================================================================= */}
      {/* HERO                                                              */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-[#095F46] text-white">
        {/* Desktop: the scene fills the right of the hero, top to bottom, melting into the green */}
        <div className="absolute inset-y-0 left-[44%] right-0 hidden lg:block xl:left-[42%]" style={heroPhotoMask}>
          <Image
            src="/images/site/family-online-lesson.webp"
            alt="Muslim family at home, the children having a live Qur’an lesson with their teacher on a laptop"
            fill
            priority
            unoptimized
            sizes="55vw"
            className="object-cover object-[58%_center]"
          />
        </div>

        {/* Phones: the scene across the top, fading into the green */}
        <div className="relative h-[360px] sm:h-[500px] lg:hidden">
          <Image
            src="/images/site/family-online-lesson.webp"
            alt="Muslim family at home, the children having a live Qur’an lesson with their teacher on a laptop"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-[52%_center]"
          />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#095F46] via-[#095F46]/70 to-transparent" aria-hidden="true" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 sm:px-8 sm:pb-20 lg:pb-24 lg:pt-40">

          <motion.div initial={false} animate="visible" variants={group} className="-mt-16 max-w-[600px] sm:-mt-20 lg:mt-0 xl:max-w-[660px]">
            <motion.div variants={rise}>
              <FoundingTicket source="home-hero-ticket" />
            </motion.div>

            <motion.h1 variants={rise} className="mt-8 font-bricolage text-[44px] font-bold leading-[1.12] tracking-tight sm:text-[60px] lg:text-[58px] xl:text-[76px]">
              Your child’s own<br />
              <span className="relative inline-block">
                <span className="absolute -inset-x-3 inset-y-1 -rotate-2 rounded-[18px] bg-[#EAD08A]" aria-hidden="true" />
                <span className="relative text-[#04241B]">Qur’an</span>
              </span>{' '}
              teacher.
            </motion.h1>

            <motion.p variants={rise} className="mt-7 max-w-md text-[17px] leading-relaxed text-emerald-50/85 sm:text-[19px]">
              Live one-to-one lessons with qualified, English-speaking teachers, packed with games, quizzes and badges. From home, from age 4.
            </motion.p>

            <motion.div variants={rise} className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <WaitlistButton source="home-hero" className={`${chunky.gold} w-full sm:w-auto`}>
                Join the waitlist
              </WaitlistButton>
              <Link href="#courses" className="group inline-flex items-center justify-center gap-2 text-[15.5px] font-bold text-white/90 hover:text-white">
                Our courses
                <ArrowDown className="h-4 w-4 text-[#EAD08A] transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.div variants={rise} className="mt-9 flex items-center gap-4">
              <div className="flex -space-x-3">
                {['/images/site/teacher-hijab-tablet.jpg', '/images/site/teacher-male.jpg'].map((src) => (
                  <span key={src} className="relative h-11 w-11 overflow-hidden rounded-full border-[3px] border-[#095F46]">
                    <Image src={src} alt="" fill sizes="44px" className="object-cover object-[55%_25%]" />
                  </span>
                ))}
              </div>
              <p className="text-[14px] font-semibold leading-snug text-emerald-50/85">
                Qualified male and female teachers.<br className="hidden sm:block" /> You choose.
              </p>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* Key facts: one clean line, end to end */}
      <section aria-label="Key facts" className="bg-[#FFF7E8]">
        <ul className="grid grid-cols-2 border-y border-[#04241B]/10 lg:grid-cols-4">
          {heroFacts.map(({ big, label }, i) => (
            <li
              key={big}
              className={`flex flex-col items-start gap-2 px-6 py-6 sm:flex-row sm:items-center sm:gap-4 sm:px-8 sm:py-7 lg:justify-center lg:px-6 ${i % 2 === 0 ? 'border-r border-[#04241B]/10' : ''} ${i < 2 ? 'border-b border-[#04241B]/10 lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''}`}
            >
              <span className="whitespace-nowrap font-bricolage text-[32px] font-bold leading-none tracking-tight text-[#095F46] sm:text-[38px]">{big}</span>
              <span className="max-w-[170px] text-[13.5px] font-semibold leading-snug text-[#04241B]/70 sm:text-[15px]">{label}</span>
            </li>
          ))}
        </ul>
        {/* What Ilmbit is, in one line */}
        <div className="border-b border-[#04241B]/10">
          <p className="mx-auto flex w-full max-w-7xl items-start gap-3 px-6 py-6 font-bricolage text-[18px] font-bold leading-[1.35] text-[#04241B] sm:px-8 sm:text-[22px] lg:py-7">
            <span className="mt-[0.3em] h-2.5 w-2.5 shrink-0 rotate-45 rounded-[3px] bg-[#EAD08A]" aria-hidden="true" />
            <span>
              An Islamic learning platform <span className="text-[#095F46]">built from the ground up for children</span>, with live lessons, games, quizzes and badges in one place.
            </span>
          </p>
        </div>
      </section>

      {/* ================================================================= */}
      {/* THE WORRY: 20 seats vs one                                        */}
      {/* ================================================================= */}
      <section id="why" className="relative overflow-hidden bg-[#FFF7E8] pt-16 sm:pt-20">
        <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="mx-auto grid w-full max-w-7xl gap-6 px-5 pb-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:pb-14">
          <div className="lg:col-span-7">
            <Kicker>Why one-to-one</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>In a class of twenty,<br />your child reads for six minutes.</h2>
          </div>
          <p className="text-[17px] leading-relaxed text-[#04241B]/70 lg:col-span-5 lg:pb-2">
            A busy class can’t hear every letter. With a teacher of their own, every mistake is caught gently and every success is celebrated.
          </p>
        </motion.div>

        <div className="relative grid md:grid-cols-2">
          {/* The crowded class */}
          <div className="relative overflow-hidden bg-[#FFD8C2] px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
            <div className="mx-auto flex max-w-[460px] flex-col md:ml-auto md:mr-0">
              <span className="w-fit rounded-full bg-white px-4 py-1.5 text-[14px] font-bold text-[#04241B]">Physical Qur’an class</span>
              <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-8 grid w-fit grid-cols-5 gap-3" aria-hidden="true">
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.span
                    key={i}
                    variants={pop}
                    className={`flex h-10 w-10 items-center justify-center rounded-full sm:h-12 sm:w-12 ${i === 12 ? 'bg-[#095F46] ring-4 ring-white' : 'bg-[#04241B]/[0.12]'}`}
                  >
                    {i === 12 && <span className="text-center text-[9px] font-bold leading-[1.05] text-white sm:text-[10px]">Your<br />child</span>}
                  </motion.span>
                ))}
              </motion.div>
              <div className="mt-9 flex items-end gap-4">
                <span className="font-bricolage text-[64px] font-bold leading-[1.12] text-[#04241B] sm:text-[76px]">6</span>
                <span className="pb-3 text-[16px] font-bold leading-snug text-[#04241B]/70">minutes of reading<br />in a two-hour class</span>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2">
                {['Long waits for a turn', 'Little personal feedback', 'Easy to fall behind'].map((fact) => (
                  <li key={fact} className="rounded-full bg-white/70 px-3.5 py-1.5 text-[13.5px] font-semibold text-[#04241B]/75">{fact}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* With Ilmbit */}
          <div className="relative min-h-[460px] overflow-hidden bg-[#095F46]">
            <Image src="/images/site/girl-hijab-tablet.jpg" alt="Girl learning one-to-one on a tablet at home" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-[55%_30%]" />
            <div className="absolute inset-x-5 bottom-5 rounded-[30px] bg-[#095F46] p-6 text-white shadow-[0_8px_0_#04241B] sm:inset-x-auto sm:left-10 sm:max-w-[360px] lg:bottom-10">
              <span className="w-fit rounded-full bg-[#EAD08A] px-4 py-1.5 text-[14px] font-bold text-[#04241B]">With Ilmbit</span>
              <div className="mt-3 flex items-end gap-3">
                <span className="font-bricolage text-[64px] font-bold leading-[1.12] text-[#EAD08A] sm:text-[72px]">45</span>
                <span className="pb-3 text-[16px] font-bold leading-snug">minutes, every one<br />of them theirs</span>
              </div>
              <p className="mt-1 text-[14.5px] text-emerald-50/80">One teacher, one child, from home.</p>
            </div>
          </div>

          <span className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block" aria-hidden="true">
            <IslamicStar size={84} fill={palette.deep}>
              <span className="font-bricolage text-[20px] font-bold text-[#EAD08A]">vs</span>
            </IslamicStar>
          </span>
        </div>
      </section>

      {/* ================================================================= */}
      {/* COURSES                                                           */}
      {/* ================================================================= */}
      <section id="courses" className="relative overflow-hidden bg-white pb-28 pt-16 sm:pb-32 sm:pt-20 lg:pb-36 scroll-mt-16">
        <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Kicker>What they’ll learn</Kicker>
              <h2 className={`${h2} mt-3 text-[#04241B]`}>
                From the first letter<br />to the whole Qur’an.
              </h2>
            </div>
            <p className="text-[17px] text-[#04241B]/70 lg:col-span-5 lg:pb-2">Three levels, one clear path, at your child’s own pace. Every level has its own place on the waitlist.</p>
          </motion.div>

          <div className="mt-12">
            <LevelCards source="home" />
          </div>

          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-16 flex flex-col gap-6 rounded-[32px] bg-[#FFF7E8] p-6 sm:p-8 lg:mx-auto lg:max-w-4xl lg:flex-row lg:items-center lg:justify-between">
            <motion.p variants={rise} className="font-bricolage text-[22px] font-bold leading-[1.2] text-[#04241B] lg:max-w-[170px]">
              And along the way…
            </motion.p>
            <div className="grid grid-cols-3 gap-3 sm:flex sm:gap-10">
            {alongTheWay.map((item, i) => (
              <motion.div key={item.label} variants={pop} className="flex flex-col items-center gap-2 text-center sm:flex-row sm:gap-3.5 sm:text-left">
                <Float distance={5} delay={i * 0.6} duration={4.5}>
                  <IslamicStar size={76} fill={item.fill}>
                    <span className="font-bricolage text-[22px] font-bold text-[#04241B]">{item.value}</span>
                  </IslamicStar>
                </Float>
                <span className="max-w-[110px] text-[13.5px] font-bold leading-snug text-[#04241B]/80 sm:text-[15px]">{item.label}</span>
              </motion.div>
            ))}
            </div>
          </motion.div>
        </div>
        <Wave fill={palette.sky} variant={2} />
      </section>

      {/* ================================================================= */}
      {/* A LESSON: five steps on a dotted path                            */}
      {/* ================================================================= */}
      <LessonJourney next="#FFE6D6" />

      {/* ================================================================= */}
      {/* TEACHERS                                                          */}
      {/* ================================================================= */}
      <TeacherSection next={palette.deep} prev={{ bg: '#FFF7E8', variant: 2 }} />

      {/* ================================================================= */}
      {/* FOR PARENTS                                                       */}
      {/* ================================================================= */}
      <section id="parents" className="relative overflow-hidden bg-[#04241B] pb-28 pt-16 text-white sm:pb-32 sm:pt-20 lg:pb-36 scroll-mt-16">
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-20 px-6 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="relative mx-auto hidden w-full max-w-[480px] sm:block">
            <div className="absolute -left-4 -top-4 aspect-square w-full rounded-[48%_52%_46%_54%/52%_44%_56%_48%] bg-[#095F46]" aria-hidden="true" />
            <div className="relative aspect-square overflow-hidden rounded-[48%_52%_46%_54%/52%_44%_56%_48%] border-[6px] border-[#FFF7E8]">
              <Image
                src="/images/site/dad-son-quran-stand.jpg"
                alt="Father and son reading the Qur’an together at home"
                fill
                sizes="(max-width: 1024px) 90vw, 480px"
                className="object-cover object-center"
              />
            </div>
            <Float className="relative z-10 -mt-14 ml-auto mr-1 w-fit sm:absolute sm:-bottom-16 sm:-right-10 sm:mt-0 sm:mr-0" rotate={3} delay={0.4}>
              <WhatsAppNote />
            </Float>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group} className="pt-10 lg:pt-0">
            <motion.div variants={rise}><Kicker tone="gold">For parents</Kicker></motion.div>
            <motion.h2 variants={rise} className={`${h2} mt-3`}>
              You’ll always know<br />how it’s going.
            </motion.h2>
            <motion.p variants={rise} className="mt-5 max-w-lg text-[17px] text-emerald-50/80">
              A message after every lesson, regular assessments, and a classroom you can sit in on any time.
            </motion.p>
            <div className="mt-9">
              <PromiseTiles />
            </div>
            <motion.div variants={pop} className="mt-6 flex items-center gap-4 rounded-[26px] bg-[#EAD08A] py-4 pl-4 pr-6 text-[#04241B] shadow-[0_7px_0_#B38D35]">
              <IslamicStar size={52} fill={palette.deep}>
                <span className="text-[22px] leading-none text-[#EAD08A]" style={arabicFont} aria-hidden="true">ع</span>
              </IslamicStar>
              <p className="font-bricolage text-[19px] font-bold leading-[1.2] sm:text-[21px]">
                Prefer a female teacher for your daughter? Just pick one.
              </p>
            </motion.div>
          </motion.div>
        </div>
        <Wave fill={palette.sky} />
      </section>

      {/* ================================================================= */}
      {/* WHY ILMBIT: a notebook of swaps                                   */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-[#CDE9F7] pb-28 pt-16 sm:pb-32 sm:pt-20 lg:pb-36">
        <div className="relative mx-auto grid w-full max-w-7xl gap-20 px-6 sm:gap-16 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-14">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="lg:col-span-4">
            <Kicker>Why parents switch</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>Goodbye,<br />weekend rush.</h2>
            <p className="mt-5 max-w-sm text-[17px] text-[#04241B]/70">No drives, no waiting rooms, no guessing. Here’s what changes.</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={inView}
            variants={rise}
            className="relative rotate-[-0.6deg] rounded-[28px] bg-white px-6 py-8 lg:col-span-8 shadow-[0_10px_0_rgba(4,36,27,0.08)] ring-1 ring-[#04241B]/5 sm:px-12 sm:py-10"
            style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 63px, rgba(125,191,227,0.35) 63px, rgba(125,191,227,0.35) 64px)', backgroundPosition: '0 28px' }}
          >
            <span className="absolute bottom-0 left-10 top-0 hidden w-px bg-[#F29A6E]/50 sm:block" aria-hidden="true" />
            <motion.ul variants={group} className="sm:pl-10">
              {swaps.map((swap) => (
                <motion.li key={swap.from} variants={rise} className="flex min-h-[64px] flex-col justify-center gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <span className="text-[15px] text-[#04241B]/45 line-through decoration-[#F29A6E] decoration-2 sm:text-[16px]">{swap.from}</span>
                  <span className="flex items-center gap-2 font-bricolage text-[17px] font-bold text-[#095F46] sm:text-[19px]">
                    <ArrowRight className="hidden h-4 w-4 text-[#C9A44B] sm:block" aria-hidden="true" />
                    {swap.to}
                  </span>
                </motion.li>
              ))}
            </motion.ul>
            <Float className="absolute -top-16 right-2 sm:-right-10 sm:-top-8" rotate={10} distance={6}>
              <span className="flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full bg-[#095F46] text-center text-white shadow-[0_6px_0_#04241B]">
                <span className="font-bricolage text-[26px] font-bold leading-[1.12] text-[#EAD08A]">~8 hrs</span>
                <span className="mt-0.5 text-[11.5px] font-bold leading-tight">back every<br />month</span>
              </span>
            </Float>
          </motion.div>
        </div>
        <Wave fill={palette.cream} variant={2} />
      </section>

      <PlayfulFaq
        id="faq"
        title={<>Questions<br />parents ask.</>}
        intro="Still unsure? Joining is free, and you can ask us anything after."
        items={faqs}
      />

      <PlayfulFinalCta source="home-final" />
    </>
  );
}
