'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { BarChart3, BellRing, CalendarClock, CheckCheck, MessageCircleHeart, UserRoundCheck } from 'lucide-react';
import WaitlistButton from '@/components/waitlist-button';
import { MatchGame, Medal, QuizCard } from '@/components/site/illustrations';
import { Kicker, Wave, arabicFont, chunky, h2, palette } from '@/components/home/playful-shapes';
import { LessonJourney, LiveLessonWindow, PlayfulFinalCta, PlayfulHero, StreakWeek, group, inView, pop, rise } from '@/components/home/playful-blocks';

const childFeatures = [
  {
    title: 'A private classroom',
    line: 'Live video, the lesson slides and a shared board in one place. One tap to join, nothing to install.',
    bg: palette.gold,
    shadow: '#B38D35',
    art: <LiveLessonWindow className="!w-full max-w-[280px]" />,
    wide: true,
  },
  {
    title: 'Games after every new letter',
    line: 'Matching, memory and sound games turn practice into play.',
    bg: palette.sky,
    shadow: '#7DBFE3',
    art: <MatchGame className="w-full max-w-[220px]" />,
    wide: false,
  },
  {
    title: 'Quizzes and assessments',
    line: 'A quick quiz in every lesson and a fuller check each month, so progress is clear.',
    bg: palette.peach,
    shadow: '#E0A98A',
    art: <QuizCard className="w-full max-w-[220px]" />,
    wide: false,
  },
  {
    title: 'Badges and streaks',
    line: 'Stars for every lesson, streaks for practice and badges for every milestone.',
    bg: '#D9EFE3',
    shadow: '#8CC5A6',
    art: (
      <div className="flex items-center gap-4">
        <Medal className="w-[96px] shrink-0" />
        <StreakWeek className="hidden sm:block" />
      </div>
    ),
    wide: true,
  },
];

const chat = [
  { time: '4:30 pm', tag: 'Class reminder', text: 'Assalamu alaikum! Aisha’s Qur’an lesson starts at 5:00 pm today. Tap the link in her Ilmbit app to join.' },
  { time: '5:48 pm', tag: 'Lesson note', text: 'Aisha read Ba, Ta and Tha beautifully today. Practice: five minutes of Ba before bed. Quiz: 3 out of 3 ★★★' },
  { time: 'Sunday', tag: 'Monthly report', text: 'Aisha’s monthly progress report is ready: 8 lessons, 12 new letters, 2 new badges. MashaAllah!' },
];

const parentTiles = [
  { icon: CalendarClock, title: 'Pick and change times', line: 'Book lessons around school and family life.', bg: palette.gold },
  { icon: UserRoundCheck, title: 'Choose the teacher', line: 'Male or female, matched to your child.', bg: palette.sky },
  { icon: BarChart3, title: 'See their progress', line: 'Lessons, quiz scores and badges in one view.', bg: palette.peach },
];

const alongTheWay = [
  { value: '100', label: 'everyday du‘as', arabic: 'رَبِّ زِدْنِي عِلْمًا', english: '“My Lord, increase me in knowledge.”', source: 'Qur’an 20:114', bg: palette.gold, shadow: '#C9A44B' },
  { value: '25', label: 'short hadith by heart', arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ', english: '“The best of you are those who learn the Qur’an and teach it.”', source: 'Sahih al-Bukhari', bg: palette.sky, shadow: '#7DBFE3' },
  { value: '1', label: 'good habit a day', arabic: 'بِسْمِ اللَّهِ', english: 'Say Bismillah before every meal.', source: 'A Sunnah to live by', bg: palette.peach, shadow: '#E0A98A' },
];

export default function ExplorePage() {
  return (
    <>
      <PlayfulHero
        id="explore-hero"
        kicker="Explore Ilmbit"
        title={<>Take a peek<br />inside.</>}
        intro="A quick look at what your child sees in a lesson, and how you stay in the loop as a parent."
        actions={
          <>
            <WaitlistButton source="explore-hero" className={`${chunky.gold} w-full sm:w-auto`}>Join the waitlist</WaitlistButton>
            <a href="#whatsapp" className="inline-flex items-center justify-center text-[15.5px] font-bold text-white/90 underline decoration-[#EAD08A] decoration-2 underline-offset-[6px] hover:text-white">
              Updates on WhatsApp
            </a>
          </>
        }
        image="/images/site/hero-explore-quran.jpg"
        imageAlt="Mother and daughter in colourful hijabs studying the Qur’an together"
        imagePosition="object-[50%_45%]"
      />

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
        <Wave fill="#FFF7E8" />
      </section>

      {/* For your child */}
      <section className="relative overflow-hidden bg-[#FFF7E8] pb-28 pt-16 sm:pb-32 sm:pt-20">
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Kicker>For your child</Kicker>
              <h2 className={`${h2} mt-3 text-[#04241B]`}>Lessons that feel<br />like play.</h2>
            </div>
            <p className="text-[17px] leading-relaxed text-[#04241B]/70 lg:col-span-5 lg:pb-2">
              Every lesson is live with a real teacher, and built by our team to keep young minds busy, curious and proud of what they learn.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-12 grid gap-6 md:grid-cols-5">
            {childFeatures.map((feature) => (
              <motion.article
                key={feature.title}
                variants={pop}
                whileHover={{ y: -6 }}
                className={`flex flex-col justify-between gap-8 overflow-hidden rounded-[34px] p-7 sm:p-8 ${feature.wide ? 'md:col-span-3' : 'md:col-span-2'}`}
                style={{ backgroundColor: feature.bg, boxShadow: `0 10px 0 ${feature.shadow}` }}
              >
                <div>
                  <h3 className="font-bricolage text-[24px] font-bold leading-[1.2] text-[#04241B]">{feature.title}</h3>
                  <p className="mt-2 max-w-md text-[15.5px] leading-relaxed text-[#04241B]/75">{feature.line}</p>
                </div>
                <div className="flex justify-center md:justify-start">{feature.art}</div>
              </motion.article>
            ))}
          </motion.div>
        </div>
        <Wave fill={palette.deep} variant={2} />
      </section>

      {/* WhatsApp updates */}
      <section id="whatsapp" className="relative overflow-hidden bg-[#04241B] pb-28 pt-16 text-white sm:pb-32 sm:pt-20 scroll-mt-16">
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={group}>
            <motion.div variants={rise}><Kicker tone="gold">For parents</Kicker></motion.div>
            <motion.h2 variants={rise} className={`${h2} mt-3`}>Every update,<br />right on WhatsApp.</motion.h2>
            <motion.p variants={rise} className="mt-5 max-w-lg text-[17px] text-emerald-50/80">
              No new app to check. Ilmbit sends what matters straight to the WhatsApp you already use.
            </motion.p>
            <motion.ul variants={group} className="mt-9 space-y-3.5">
              {[
                { icon: BellRing, title: 'Class reminders', line: 'A friendly nudge before every lesson, so it never slips by.', bg: palette.gold },
                { icon: MessageCircleHeart, title: 'A note after every lesson', line: 'What they learned, how they did and what to practise.', bg: palette.sky },
                { icon: BarChart3, title: 'Monthly progress report', line: 'Lessons, quiz scores and badges, all in one message.', bg: palette.peach },
              ].map(({ icon: Icon, title, line, bg }) => (
                <motion.li key={title} variants={pop} className="flex items-start gap-4 rounded-[24px] bg-white/[0.06] p-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: bg }}>
                    <Icon className="h-5 w-5 text-[#04241B]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-bricolage text-[19px] font-bold leading-[1.2]">{title}</span>
                    <span className="mt-1 block text-[15px] text-emerald-50/75">{line}</span>
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Phone */}
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={pop} className="relative mx-auto w-full max-w-[360px]">
            <div className="absolute inset-0 translate-x-5 translate-y-5 rounded-[48px] bg-[#095F46]" aria-hidden="true" />
            <div className="relative rounded-[48px] bg-[#0E2A22] p-3 shadow-[0_12px_0_rgba(0,0,0,0.3)]">
              <div className="overflow-hidden rounded-[38px] bg-[#EFE7DC]">
                <div className="flex items-center gap-3 bg-[#075E54] px-4 pb-3 pt-6 text-white">
                  <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white">
                    <Image src="/images/ilmbit-mark-green.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-bold leading-tight">Ilmbit</span>
                    <span className="block text-[12px] text-white/70">Aisha’s lessons</span>
                  </span>
                </div>
                <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.45, delayChildren: 0.3 } } }} className="space-y-3 px-3 py-4">
                  {chat.map((msg) => (
                    <motion.li key={msg.tag} variants={pop} className="max-w-[92%] rounded-[16px] rounded-tl-[4px] bg-white px-3.5 py-2.5 text-[13.5px] leading-snug text-[#04241B] shadow-[0_1px_0_rgba(0,0,0,0.08)]">
                      <span className="mb-1 block text-[11.5px] font-bold text-[#095F46]">{msg.tag}</span>
                      {msg.text}
                      <span className="mt-1 flex items-center justify-end gap-1 text-[10.5px] text-[#04241B]/45">
                        {msg.time} <CheckCheck className="h-3.5 w-3.5 text-[#34B7F1]" aria-hidden="true" />
                      </span>
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            </div>
          </motion.div>
        </div>
        <Wave fill="#ffffff" />
      </section>

      {/* Parent space */}
      <section className="relative overflow-hidden bg-white pb-20 pt-16 sm:pb-24 sm:pt-20">
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="max-w-2xl">
            <Kicker>Your parent space</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>You stay in charge.</h2>
          </motion.div>
          <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-10 grid gap-5 md:grid-cols-3">
            {parentTiles.map(({ icon: Icon, title, line, bg }, i) => (
              <motion.li key={title} variants={pop} whileHover={{ y: -5, rotate: i === 1 ? 0 : i === 0 ? -1 : 1 }} className="flex items-start gap-4 rounded-[28px] p-6" style={{ backgroundColor: bg }}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#04241B] text-[#EAD08A]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-bricolage text-[19px] font-bold leading-[1.2] text-[#04241B]">{title}</span>
                  <span className="mt-1 block text-[15px] text-[#04241B]/70">{line}</span>
                </span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>

      <PlayfulFinalCta source="explore-final" title={<>See it for yourself<br />in a free trial.</>} line="Join the waitlist and your child’s first 30-minute lesson is free. The first 10 students get their first month free too." />
    </>
  );
}
