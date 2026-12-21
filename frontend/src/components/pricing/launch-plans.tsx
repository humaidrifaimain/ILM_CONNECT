'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, Smile } from 'lucide-react';
import { useUserLocation } from '@/lib/use-user-location';
import { LAUNCH_TIERS, PLANS, SIBLING_DISCOUNTS, plansForRegion, type PlanId } from '@/lib/launch-offer';
import WaitlistButton from '@/components/waitlist-button';
import { IslamicStar, chunky, palette } from '@/components/home/playful-shapes';

const ticketColours = [palette.gold, palette.peach, palette.sky];
const ticketShadows = ['#B38D35', '#E0A98A', '#7DBFE3'];
const childColours = ['#EAD08A', '#CDE9F7', '#FFD8C2'];

function discountFor(children: number) {
  return [...SIBLING_DISCOUNTS].reverse().find((d) => children >= d.children)?.percent ?? 0;
}

function money(amount: number, isSriLanka: boolean) {
  if (isSriLanka) return `LKR ${Math.round(amount).toLocaleString('en-US')}`;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

/** The three founding-student rewards. */
export function FoundingTiers() {
  return (
      <ol className="grid gap-4 md:grid-cols-3 md:gap-5 md:pt-10" aria-label="Founding-student launch offer">
        {LAUNCH_TIERS.map((tier, index) => {
          const badge = tier.range.replace(/^Students\s+/i, '');
          const numbered = badge !== tier.range;
          return (
            <motion.li
              key={tier.range}
              whileHover={{ y: -5 }}
              className="relative flex items-center gap-4 rounded-[28px] p-4 pr-5 text-[#04241B] md:flex-col md:gap-0 md:rounded-[30px] md:px-6 md:pb-7 md:pt-16 md:text-center"
              style={{ backgroundColor: ticketColours[index], boxShadow: `0 8px 0 ${ticketShadows[index]}` }}
            >
              <span className="shrink-0 md:absolute md:-top-12 md:left-1/2 md:-translate-x-1/2">
                <IslamicStar size={98} fill={palette.deep}>
                  <span className="block text-center font-bricolage leading-[1.1] text-[#EAD08A]">
                    {numbered ? (
                      <>
                        <span className="block text-[10px] font-bold text-white/70">Students</span>
                        <span className="block text-[16px] font-bold">{badge}</span>
                      </>
                    ) : (
                      <span className="block text-[13px] font-bold">{tier.range}</span>
                    )}
                  </span>
                </IslamicStar>
              </span>
              <span className="block min-w-0">
                <span className="block font-bricolage text-[19px] font-bold leading-[1.2] md:text-[21px]">{tier.title}</span>
                <span className="mt-1 block text-[14px] leading-snug opacity-75 md:mt-1.5 md:text-[14.5px]">{tier.detail}</span>
              </span>
            </motion.li>
          );
        })}
      </ol>
  );
}

// Lines up edge-to-edge halves with the page's 72rem content column
const gutterRight = 'lg:pr-[max(2rem,calc((100vw_-_72rem)/2_+_2rem))]';

/** Interactive plan builder. `edge` runs it end to end as a full-width band. */
export function PlanBuilder({ source, edge = false }: { source: string; edge?: boolean }) {
  const { isSriLanka } = useUserLocation();
  const available = plansForRegion(isSriLanka);
  const [planChoice, setPlanChoice] = useState<PlanId>('standard');
  const [children, setChildren] = useState(1);

  const planId: PlanId = available.includes(planChoice) ? planChoice : 'standard';
  const plan = PLANS[planId];
  const unit = isSriLanka && plan.lkr ? plan.lkr : plan.usd;
  const percent = discountFor(children);
  const perChild = unit * (1 - percent / 100);
  const total = perChild * children;
  const perLesson = perChild / plan.lessonsPerMonth;

  return (
      <div className={edge ? 'grid text-[#04241B] lg:grid-cols-2' : 'grid overflow-hidden rounded-[40px] bg-white text-[#04241B] shadow-[0_12px_0_rgba(4,36,27,0.35)] lg:grid-cols-12'}>
        <div className={edge ? 'bg-white px-6 py-10 sm:px-8 lg:px-[max(3rem,calc((50vw_-_560px)/2))] lg:py-12' : 'p-7 sm:p-10 lg:col-span-7'}>
          <p className="font-bricolage text-[26px] font-bold leading-[1.2]">Build your plan</p>
          <p className="mt-1 text-[15.5px] text-[#04241B]/60">Every course is included. Change or cancel any month.</p>

          <fieldset className={edge ? 'mt-6' : 'mt-8'}>
            <legend className="mb-3 text-[15px] font-bold">How many lessons?</legend>
            <div className={`grid gap-3 ${available.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {available.map((id) => {
                const p = PLANS[id];
                const selected = id === planId;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPlanChoice(id)}
                    className={`relative rounded-[24px] border-[3px] p-5 text-left transition ${selected ? 'border-[#095F46] bg-[#E9F5EF]' : 'border-[#04241B]/10 hover:border-[#095F46]/40'}`}
                  >
                    {id === 'fast-track' && (
                      <span className="absolute -right-2 -top-3 rotate-6 rounded-full bg-[#04241B] px-3 py-1 text-[12px] font-bold text-[#EAD08A]">Faster progress</span>
                    )}
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-bricolage text-[20px] font-bold">{p.name}</span>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full ${selected ? 'bg-[#095F46]' : 'border-2 border-[#04241B]/20'}`}>
                        {selected && <Check className="h-3.5 w-3.5 stroke-[3] text-white" aria-hidden="true" />}
                      </span>
                    </span>
                    <span className="mt-1 block text-[14.5px] text-[#04241B]/65">{p.perWeek} lessons a week · {p.lessonsPerMonth} a month</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={edge ? 'mt-6' : 'mt-8'}>
            <legend className="mb-3 text-[15px] font-bold">How many children?</legend>
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2 rounded-full bg-[#FFF7E8] p-1.5">
                <button type="button" aria-label="One fewer child" disabled={children <= 1} onClick={() => setChildren((c) => Math.max(1, c - 1))} className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#04241B] shadow-[0_3px_0_rgba(4,36,27,0.12)] disabled:opacity-40">
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-bricolage text-[24px] font-bold" aria-live="polite">{children}</span>
                <button type="button" aria-label="One more child" disabled={children >= 3} onClick={() => setChildren((c) => Math.min(3, c + 1))} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#095F46] text-white shadow-[0_3px_0_#04241B] disabled:opacity-40">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex -space-x-3" aria-hidden="true">
                <AnimatePresence initial={false}>
                  {Array.from({ length: children }).map((_, i) => (
                    <motion.span
                      key={i}
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                      className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-white"
                      style={{ backgroundColor: childColours[i] }}
                    >
                      <Smile className="h-6 w-6 text-[#04241B]" />
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
              <span className="text-[14.5px] font-semibold text-[#095F46]">
                {children === 1 ? 'Add a sibling to save 10%' : `Sibling discount: ${percent}% off each child`}
              </span>
            </div>
          </fieldset>

          <ul className={`${edge ? 'mt-6' : 'mt-8'} grid gap-2.5 sm:grid-cols-2`}>
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-[15px] font-medium">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EAD08A]">
                  <Check className="h-3 w-3 stroke-[3] text-[#04241B]" aria-hidden="true" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Receipt */}
        <div className={edge ? `relative flex flex-col justify-center bg-[#04241B] px-6 py-10 sm:px-8 lg:py-12 lg:pl-14 ${gutterRight}` : 'relative bg-[#FFF7E8] p-7 sm:p-10 lg:col-span-5'}>
          <div className="relative rounded-[24px] bg-white p-6 shadow-[0_6px_0_rgba(4,36,27,0.08)]">
            <div className="flex items-center justify-between">
              <p className="font-bricolage text-[18px] font-bold">Your monthly plan</p>
              <IslamicStar size={34} fill={palette.gold} />
            </div>
            <dl className="mt-5 space-y-3 border-y-2 border-dashed border-[#04241B]/15 py-5 text-[15px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#04241B]/65">{plan.name} × {children} {children === 1 ? 'child' : 'children'}</dt>
                <dd className="font-semibold">{money(unit * children, isSriLanka)}</dd>
              </div>
              {percent > 0 && (
                <div className="flex justify-between gap-3 text-[#095F46]">
                  <dt>Sibling discount ({percent}%)</dt>
                  <dd className="font-semibold">−{money(unit * children - total, isSriLanka)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-[#04241B]/65">Lessons</dt>
                <dd className="font-semibold">{plan.lessonsPerMonth * children} a month</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-x-3">
              <span className="pb-2 text-[15px] font-bold">Total</span>
              <motion.span key={`${planId}-${children}-${isSriLanka}`} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-bricolage text-[36px] font-bold leading-[1.12] tracking-tight sm:text-[44px]">
                {money(total, isSriLanka)}
              </motion.span>
            </div>
            <p className="text-right text-[13.5px] text-[#04241B]/55">a month · about {money(perLesson, isSriLanka)} a lesson</p>
          </div>

          <div className={`mt-4 flex items-center gap-3 rounded-[20px] px-4 py-3.5 text-white ${edge ? 'bg-[#0B6E52]' : 'bg-[#095F46]'}`}>
            <IslamicStar size={30} fill={palette.gold} />
            <p className="text-[14px] font-semibold leading-snug">Students 1–10: the first month of Standard is free.</p>
          </div>

          <WaitlistButton plan={planId} source={`${source}-${planId}-${children}`} className={`${edge ? chunky.gold : chunky.green} mt-6 w-full`}>
            Join the waitlist
          </WaitlistButton>
          <p className={`mt-3 text-center text-[13.5px] ${edge ? 'text-white/60' : 'text-[#04241B]/55'}`}>Free to join. Starts with a free 30-minute trial.</p>
          {edge && isSriLanka && <p className="mt-2 text-center text-[13.5px] text-white/60">Fast Track is currently offered to students outside Sri Lanka.</p>}
        </div>
      </div>
  );
}

/** Founding-student rewards plus the plan builder, boxed. Sits on green sections. */
export default function LaunchPlans({ source }: { source: string }) {
  const { isSriLanka } = useUserLocation();
  return (
    <div className="space-y-12">
      <FoundingTiers />
      <PlanBuilder source={source} />
      {isSriLanka && <p className="text-center text-[14px] text-emerald-50/75">Fast Track is currently offered to students outside Sri Lanka.</p>}
    </div>
  );
}
