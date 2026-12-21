/**
 * Single source of truth for public pricing and the founding-families launch offer.
 * Every public page (home, pricing, about, waitlist) reads from here, so a price
 * or offer change happens in one place. Values mirror the backend MONTHLY_POLICY.
 */

export type PlanId = 'standard' | 'fast-track';
export type CourseId = 'Noorani Qaida' | 'Tajweed Quran Recitation' | 'Hifz Memorization';

export const PLANS: Record<PlanId, {
  id: PlanId;
  name: string;
  usd: number;
  lkr: number | null;
  lessonsPerMonth: number;
  perWeek: number;
  tagline: string;
  features: string[];
}> = {
  standard: {
    id: 'standard',
    name: 'Standard',
    usd: 49,
    lkr: 5500,
    lessonsPerMonth: 8,
    perWeek: 2,
    tagline: 'A calm, steady rhythm',
    features: [
      '8 live 1:1 lessons a month',
      'Teacher’s note on WhatsApp after every lesson',
      'Progress dashboard for parents',
      'Free rescheduling with 12 hours’ notice',
    ],
  },
  'fast-track': {
    id: 'fast-track',
    name: 'Fast Track',
    usd: 69,
    lkr: null, // international only
    lessonsPerMonth: 12,
    perWeek: 3,
    tagline: 'Faster progress',
    features: [
      '12 live 1:1 lessons a month',
      'Everything in Standard',
      'Lesson recordings to watch again',
      'Detailed monthly progress report',
    ],
  },
};

export const SIBLING_DISCOUNTS = [
  { children: 2, percent: 10 },
  { children: 3, percent: 15 },
] as const;

/** Last day of the founding-student launch offer. */
export const OFFER_ENDS = '31 January 2027';

export const LAUNCH_TIERS = [
  {
    range: 'Students 1–10',
    title: 'First month free',
    detail: 'Your first month of Standard lessons, on us.',
  },
  {
    range: 'Students 11–50',
    title: 'Founding-student discount',
    detail: 'An exclusive discount, reserved for early students.',
  },
  {
    range: 'Everyone',
    title: 'Free 30-minute trial',
    detail: 'Meet your teacher before you pay anything.',
  },
] as const;

export const COURSES: {
  id: CourseId;
  short: string;
  step: string;
  arabic: string;
  age: string;
  title: string;
  line: string;
  image: string;
  imageAlt: string;
  outcomes: string[];
}[] = [
  {
    id: 'Noorani Qaida',
    short: 'Noorani Qaida',
    step: 'Start here',
    arabic: 'أ ب ت',
    age: 'Ages 4+',
    title: 'Noorani Qaida',
    line: 'From the first letter to reading on their own.',
    image: '/images/site/boy-kufi-laptop.jpg',
    imageAlt: 'Boy in a kufi learning in a live online lesson on his laptop at home',
    outcomes: ['Every Arabic letter and its sound', 'Joining letters into words', 'Reading the Qur’an independently'],
  },
  {
    id: 'Tajweed Quran Recitation',
    short: 'Tajweed',
    step: 'Next',
    arabic: 'تجويد',
    age: 'Ages 7+',
    title: 'Tajweed Recitation',
    line: 'Reciting clearly and beautifully, as it was revealed.',
    image: '/images/site/quran-stand-tracing.jpg',
    imageAlt: 'A child tracing the words of the Qur’an on a wooden stand',
    outcomes: ['Rules of Tajweed, made simple', 'Fluent, confident recitation', 'Correct stops and pauses'],
  },
  {
    id: 'Hifz Memorization',
    short: 'Hifz',
    step: 'Then',
    arabic: 'حفظ',
    age: 'Ages 7+',
    title: 'Hifz Programme',
    line: 'Holding the Qur’an in their heart, a little every day.',
    image: '/images/site/boy-quran-smile.jpg',
    imageAlt: 'Smiling boy holding his Qur’an',
    outcomes: ['A steady daily memorisation plan', 'Revision that keeps it strong', 'A dedicated Hifz teacher'],
  },
];

export function formatPlanPrice(plan: PlanId, isSriLanka: boolean) {
  const p = PLANS[plan];
  if (isSriLanka && p.lkr) return `LKR ${p.lkr.toLocaleString('en-US')}`;
  return `$${p.usd}`;
}

/** Fast Track is offered to international families only. */
export function plansForRegion(isSriLanka: boolean): PlanId[] {
  return isSriLanka ? ['standard'] : ['standard', 'fast-track'];
}
