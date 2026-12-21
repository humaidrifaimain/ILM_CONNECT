'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { HeartHandshake, Sparkles, Trophy } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import WaitlistButton from '@/components/waitlist-button';
import { OpenBook } from '@/components/site/illustrations';
import { FlagAustralia, FlagJapan, FlagQatar, FlagUAE, FlagUK, FlagUSA } from '@/components/site/flags';
import { Kicker, Wave, arabicFont, chunky, h2, palette } from '@/components/home/playful-shapes';
import { LessonJourney, PlayfulFinalCta, PlayfulHero, TeacherSection, group, inView, pop, rise } from '@/components/home/playful-blocks';

const beliefs = [
  { icon: Trophy, title: 'Quality comes first', line: 'Every teacher is qualified, tested and interviewed first.', bg: palette.gold, shadow: '#C9A44B' },
  { icon: Sparkles, title: 'Learning feels joyful', line: 'Interactive, warm lessons children look forward to.', bg: palette.sky, shadow: '#7DBFE3' },
  { icon: HeartHandshake, title: 'Parents stay close', line: 'A note after every lesson, so you always know.', bg: palette.peach, shadow: '#E0A98A' },
];

const alongTheWay = [
  { value: '100', label: 'everyday du‘as', arabic: 'رَبِّ زِدْنِي عِلْمًا', english: '“My Lord, increase me in knowledge.”', source: 'Qur’an 20:114', bg: palette.gold, shadow: '#C9A44B' },
  { value: '25', label: 'short hadith by heart', arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ', english: '“The best of you are those who learn the Qur’an and teach it.”', source: 'Sahih al-Bukhari', bg: palette.sky, shadow: '#7DBFE3' },
  { value: '1', label: 'good habit a day', arabic: 'بِسْمِ اللَّهِ', english: 'Say Bismillah before every meal.', source: 'A Sunnah to live by', bg: palette.peach, shadow: '#E0A98A' },
]

// Where our teachers' students have joined from, as a sheet of postage stamps
const countries = [
  { name: 'UAE', Flag: FlagUAE, full: 'United Arab Emirates', bg: palette.gold, tilt: '-rotate-3' },
  { name: 'Qatar', Flag: FlagQatar, full: 'Qatar', bg: palette.sky, tilt: 'rotate-2' },
  { name: 'USA', Flag: FlagUSA, full: 'United States', bg: palette.peach, tilt: '-rotate-1' },
  { name: 'UK', Flag: FlagUK, full: 'United Kingdom', bg: '#CFEBDD', tilt: 'rotate-3' },
  { name: 'Australia', Flag: FlagAustralia, full: 'Australia', bg: palette.gold, tilt: '-rotate-2' },
  { name: 'Japan', Flag: FlagJapan, full: 'Japan', bg: palette.sky, tilt: 'rotate-1' },
];

export default function AboutPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  return (
    <>
      <PlayfulHero
        id="about-hero"
        kicker="About Ilmbit"
        title={<>Quality Qur’an teaching,<br />right at home.</>}
        intro="We are a team fully dedicated to one thing: bringing excellent Islamic education and Qur’an recitation to children who can’t easily reach it, in the comfort of their own home."
        actions={
          <>
            <WaitlistButton source="about-hero" className={`${chunky.gold} w-full sm:w-auto`}>Join the waitlist</WaitlistButton>
            <Link href="#teachers" className="inline-flex items-center justify-center text-[15.5px] font-bold text-white/90 underline decoration-[#EAD08A] decoration-2 underline-offset-[6px] hover:text-white">
              Meet our teachers
            </Link>
          </>
        }
        image="/images/site/hero-about-quran.jpg"
        imageAlt="Mother and daughter in hijabs reading the Qur’an together in soft light"
        imagePosition="object-[50%_40%]"
      />

      {/* Why we exist */}
      <section className="relative overflow-hidden bg-[#FFF7E8] py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-14">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="relative mx-auto w-full max-w-[400px] lg:col-span-5 lg:max-w-none">
            <div className="absolute inset-0 -translate-x-3 translate-y-3 rounded-[40px] bg-[#EAD08A]" aria-hidden="true" />
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-[40px] bg-[#04241B]">
              <Image src="/images/site/dad-son-quran.jpg" alt="Father and son reading the Qur’an together at home" fill sizes="(max-width: 1024px) 90vw, 460px" className="object-cover object-[50%_35%]" />
            </div>
            <div className="absolute -bottom-6 right-4 flex max-w-[280px] items-center gap-3 rounded-[22px] bg-white p-3.5 shadow-[0_6px_0_rgba(4,36,27,0.12)] sm:-right-6">
              <OpenBook className="w-12 shrink-0" />
              <p className="font-bricolage text-[15px] font-bold leading-[1.25] text-[#04241B]">Every child deserves a teacher who knows their name.</p>
            </div>
          </motion.div>

          <div className="lg:col-span-7">
            <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise}>
              <Kicker>Why we exist</Kicker>
              <h2 className="mt-3 font-bricolage text-[30px] font-bold leading-[1.15] tracking-tight text-[#04241B] sm:text-[38px] lg:text-[44px]">
                Great teaching shouldn’t depend<br className="hidden sm:block" /> on where you live.
              </h2>
              <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-[#04241B]/70">
                For many children a qualified Qur’an teacher is out of reach: none nearby, full classes, or a few minutes to read in a crowded room. Ilmbit gives every child a qualified teacher of their own, live and one-to-one, from home.
              </p>
              <p className="mt-3 max-w-2xl font-bricolage text-[17.5px] font-bold leading-[1.4] text-[#095F46]">
                An Islamic learning platform built from the ground up for children, with live lessons, games, quizzes and badges in one place.
              </p>
            </motion.div>
            <motion.ol initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-8 grid gap-3.5 sm:grid-cols-3">
              {beliefs.map(({ icon: Icon, title, line, bg, shadow }) => (
                <motion.li
                  key={title}
                  variants={pop}
                  whileHover={{ y: -4 }}
                  className="rounded-[24px] p-5"
                  style={{ backgroundColor: bg, boxShadow: `0 6px 0 ${shadow}` }}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#04241B] text-[#EAD08A]">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="mt-3 block font-bricolage text-[17px] font-bold leading-[1.2] text-[#04241B]">{title}</span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-[#04241B]/75">{line}</span>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </div>
      </section>

      <TeacherSection next="#ffffff" />

      {/* Around the world */}
      <section aria-labelledby="countries-heading" className="relative overflow-hidden bg-white pb-28 pt-16 sm:pb-32 sm:pt-20">
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-6 sm:px-8 lg:grid-cols-12 lg:gap-10">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="lg:col-span-5">
            <Kicker>Around the world</Kicker>
            <h2 id="countries-heading" className={`${h2} mt-3 text-[#04241B]`}>Our teachers have<br />taught students in…</h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-[#04241B]/70">
              Different time zones, different schools, one goal: a child who loves reading the Qur’an.
            </p>
            <p className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#095F46] py-2 pl-2 pr-5 text-[15px] font-bold text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAD08A] font-bricolage text-[16px] text-[#04241B]">6</span>
              countries, and counting
            </p>
          </motion.div>

          <motion.ul
            initial="hidden"
            whileInView="visible"
            viewport={inView}
            variants={group}
            className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 sm:gap-x-7 sm:gap-y-9 lg:col-span-7"
          >
            {countries.map(({ name, Flag, full, bg, tilt }) => (
              <motion.li key={name} variants={pop} whileHover={{ y: -6, scale: 1.04 }}>
                {/* White dotted border on colour reads as a stamp's perforated edge */}
                <div className={`relative ${tilt} border-[7px] border-dotted border-white p-1.5 shadow-[0_6px_0_rgba(4,36,27,0.12)] transition-transform duration-300 hover:rotate-0`} style={{ backgroundColor: bg }}>
                  <div className="relative flex aspect-[4/5] flex-col border-2 border-dashed border-[#04241B]/25 p-2.5 sm:p-3">
                    {/* The flag fills the top half of the stamp */}
                    <span className="block h-1/2 w-full overflow-hidden rounded-[6px] shadow-[0_0_0_1.5px_rgba(4,36,27,0.12)]">
                      <Flag cover title={`Flag of ${full}`} />
                    </span>
                    <span className="mt-auto block px-1 pb-1">
                      <span className="block text-[11.5px] font-bold text-[#04241B]/60 sm:text-[12.5px]">Students in</span>
                      <span className="block font-bricolage text-[24px] font-bold leading-[1.12] tracking-tight text-[#04241B] sm:text-[28px]">{name}</span>
                      {full !== name && <span className="mt-0.5 block text-[11.5px] font-semibold leading-snug text-[#04241B]/60 sm:text-[12.5px]">{full}</span>}
                    </span>
                  </div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </div>
        <Wave fill={palette.sky} variant={2} />
      </section>

      <LessonJourney next={palette.deep} />

      {/* Beyond reading */}
      <section className="relative overflow-hidden bg-[#04241B] pb-28 pt-16 text-white sm:pb-32 sm:pt-20">
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-10">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="lg:col-span-4">
            <Kicker tone="gold">More than reading</Kicker>
            <h2 className={`${h2} mt-3`}>Faith they carry<br />into everyday life.</h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-emerald-50/75">
              Alongside the Qur’an, every lesson gives your child something to keep: a du‘a, a hadith or a good habit from the Sunnah.
            </p>
          </motion.div>
          <motion.ol initial="hidden" whileInView="visible" viewport={inView} variants={group} className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
            {alongTheWay.map((item, i) => (
              <motion.li
                key={item.label}
                variants={pop}
                whileHover={{ y: -6 }}
                className={`flex flex-col rounded-[30px] p-5 text-[#04241B] ${i === 1 ? 'sm:mt-10' : ''}`}
                style={{ backgroundColor: item.bg, boxShadow: `0 8px 0 ${item.shadow}` }}
              >
                <span className="font-bricolage text-[52px] font-bold leading-[1.12] sm:text-[60px]">{item.value}</span>
                <span className="text-[16px] font-bold leading-snug">{item.label}</span>
                <span className="mt-5 flex flex-1 flex-col rounded-[22px] bg-white p-4">
                  <span dir="rtl" lang="ar" className="text-center text-[22px] leading-[1.7] text-[#095F46]" style={arabicFont}>{item.arabic}</span>
                  <span className="mt-2 text-center text-[14px] leading-snug text-[#04241B]/80">{item.english}</span>
                  <span className="mt-auto pt-3 text-center text-[12px] font-bold text-[#04241B]/45">{item.source}</span>
                </span>
              </motion.li>
            ))}
          </motion.ol>
        </div>
        <Wave fill={palette.gold} />
      </section>

      <div id="waitlist" className="scroll-mt-24">
        <PlayfulFinalCta
          source="about"
          title={<>Be one of our<br />founding students.</>}
          line="The first 10 students get their first month free, and students 11 to 50 get a founding-student discount."
        />
        {isAdmin && (
          <p className="bg-[#EAD08A] pb-10 text-center">
            <Link href="/admin/waitlist" className="text-[14px] font-bold text-[#04241B] underline underline-offset-4">View waitlist entries</Link>
          </p>
        )}
      </div>
    </>
  );
}
