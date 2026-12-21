'use client';

import { motion } from 'framer-motion';
import { BarChart3, CalendarClock, Gamepad2, Lock, MessageCircleHeart, PlayCircle, Sparkles, UserRoundCheck } from 'lucide-react';
import { FoundingTiers, PlanBuilder } from '@/components/pricing/launch-plans';
import WaitlistButton from '@/components/waitlist-button';
import { useUserLocation } from '@/lib/use-user-location';
import { formatPlanPrice } from '@/lib/launch-offer';
import { Kicker, Wave, chunky, h2, palette } from '@/components/home/playful-shapes';
import { LevelCards, PlayfulFaq, PlayfulFinalCta, PlayfulHero, group, inView, pop, rise } from '@/components/home/playful-blocks';

const included = [
  { icon: PlayCircle, text: 'Live 1:1 lessons, 45 minutes', bg: palette.gold },
  { icon: UserRoundCheck, text: 'Male or female teacher', bg: palette.sky },
  { icon: Lock, text: 'Private online classroom', bg: palette.peach },
  { icon: MessageCircleHeart, text: 'A note after every lesson', bg: '#ffffff' },
  { icon: Gamepad2, text: 'Games, quizzes and badges', bg: palette.sky },
  { icon: BarChart3, text: 'Regular assessments', bg: palette.peach },
  { icon: Sparkles, text: 'A good habit every day', bg: '#ffffff' },
  { icon: CalendarClock, text: 'Free rescheduling', bg: palette.gold },
];

const faqs = [
  { q: 'What do founding students get?', a: 'The first 10 students on the waitlist get their first month of Standard lessons free. Students 11 to 50 receive an exclusive founding-student discount. Every student can also book a free 30-minute trial lesson.' },
  { q: 'Is the price the same for every course?', a: 'Yes. Noorani Qaida, Tajweed and Hifz all use the same plans. Standard is 8 lessons a month and Fast Track is 12 lessons a month.' },
  { q: 'What is the difference between Standard and Fast Track?', a: 'Fast Track adds a third lesson each week, recordings to watch again and a detailed monthly progress report. You can move up at the start of any month.' },
  { q: 'Do siblings each get their own lessons?', a: 'Yes. Every child has their own one-to-one lessons. Two children save 10% each, and three children save 15% each.' },
  { q: 'Is there a contract?', a: 'No. Plans are monthly and you can cancel any month. Lessons can be rescheduled for free up to 12 hours before they start.' },
  { q: 'Do I pay to join the waitlist?', a: 'No. Joining is free. We will contact you before launch to match your teacher and arrange your free trial lesson.' },
];

export default function PricingPage() {
  const { isSriLanka } = useUserLocation();
  const price = formatPlanPrice('standard', isSriLanka);

  return (
    <>
      <PlayfulHero
        id="pricing-hero"
        kicker="Pricing"
        title={<>Simple plans.<br />Big smiles.</>}
        intro={`A qualified teacher of their own, from ${price} a month. Every course included, no contracts, and a free trial lesson first.`}
        actions={
          <>
            <WaitlistButton source="pricing-hero" className={`${chunky.gold} w-full sm:w-auto`}>Join the waitlist</WaitlistButton>
            <a href="#plans" className="inline-flex items-center justify-center text-[15.5px] font-bold text-white/90 underline decoration-[#EAD08A] decoration-2 underline-offset-[6px] hover:text-white">
              Build your plan
            </a>
          </>
        }
        image="/images/site/hero-pricing-quran.jpg"
        imageAlt="Mother and son reading the Qur’an together by lantern light"
        imagePosition="object-[50%_45%]"
      />

      <section className="relative overflow-hidden bg-white pb-28 pt-16 sm:pb-32 sm:pt-20">
        <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="max-w-2xl">
            <Kicker>Courses</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>Choose where<br />they begin.</h2>
          </motion.div>
          <div className="mt-14">
            <LevelCards source="pricing" />
          </div>
        </div>
        <Wave fill={palette.cream} />
      </section>

      <section id="plans" className="relative bg-[#FFF7E8] pt-16 sm:pt-20 scroll-mt-16">
        <div className="relative mx-auto w-full max-w-6xl px-6 pb-14 sm:px-8 sm:pb-16">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="mb-12 max-w-2xl">
            <Kicker>Founding students first</Kicker>
            <h2 className={`${h2} mt-3 text-[#04241B]`}>Pick a plan, add<br />their brothers and sisters.</h2>
          </motion.div>
          <FoundingTiers />
        </div>
        <PlanBuilder source="pricing" edge />
      </section>

      <section className="relative overflow-hidden bg-[#095F46] pb-28 pt-20 text-white sm:pb-32 sm:pt-24">
        <div className="relative mx-auto w-full max-w-6xl px-6 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="max-w-2xl">
            <Kicker tone="gold">In every plan</Kicker>
            <h2 className={`${h2} mt-3`}>Everything they need,<br />nothing extra to buy.</h2>
          </motion.div>
          <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={group} className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {included.map(({ icon: Icon, text, bg }, i) => (
              <motion.li key={text} variants={pop} whileHover={{ y: -4, rotate: i % 2 ? 1.5 : -1.5 }} className="flex flex-col gap-3 rounded-[24px] p-5 text-[#04241B]" style={{ backgroundColor: bg }}>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#04241B] text-[#EAD08A]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-bricolage text-[16.5px] font-bold leading-[1.2]">{text}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
        <Wave fill={palette.cream} variant={2} />
      </section>

      <PlayfulFaq id="pricing-faq" title={<>Pricing<br />questions.</>} intro="Anything else? Email support@ilmbit.com." items={faqs} />

      <PlayfulFinalCta source="pricing-final" />
    </>
  );
}
