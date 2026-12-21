'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X, Check, Loader2, ArrowRight, ArrowLeft, MessageCircle, CalendarHeart, Sparkles, Baby, UserRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { useUserLocation } from '@/lib/use-user-location';
import { Portal } from '@/components/ui/portal';
import CountryPhoneInput from '@/components/country-phone-input';
import { formatInternationalPhone, getCountryCallingCode, type CountryCallingCode } from '@/lib/country-calling-codes';
import { COURSES, PLANS, formatPlanPrice, plansForRegion, type CourseId, type PlanId } from '@/lib/launch-offer';
import { IslamicStar, StarPattern, arabicFont, chunky, palette } from '@/components/home/playful-shapes';

type Offer = 'free-month' | 'founding-discount' | 'trial';
type Learner = 'child' | 'self';
type TeacherPreference = 'no-preference' | 'female' | 'male';
type Step = 1 | 2 | 3;

const CHILD_AGES = [
  { value: '4–6', bg: palette.gold },
  { value: '7–9', bg: palette.sky },
  { value: '10–12', bg: palette.peach },
  { value: '13–17', bg: '#D9EFE3' },
];

const COURSE_COLOURS = [palette.gold, palette.sky, palette.peach];

const STEP_TITLES: Record<Step, string> = {
  1: 'Who’s learning?',
  2: 'Where should they start?',
  3: 'Last step: how do we reach you?',
};

const SUCCESS_COPY: Record<Offer, { eyebrow: string; title: string; body: string }> = {
  'free-month': {
    eyebrow: 'Founding student',
    title: 'Your first month is on us.',
    body: 'Your child is one of our first ten students. Their first month of Standard lessons is free.',
  },
  'founding-discount': {
    eyebrow: 'Founding student',
    title: 'Your founding discount is reserved.',
    body: 'Your child is one of our first fifty students, so an exclusive founding-student discount is held for them.',
  },
  trial: {
    eyebrow: 'You’re on the list',
    title: 'Your free trial lesson is reserved.',
    body: 'Meet your teacher in a free 30-minute lesson before you pay anything.',
  },
};

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCourse?: CourseId;
  defaultPlan?: PlanId;
}

const inputClass =
  'w-full min-h-[46px] rounded-xl border-2 border-[#04241B]/10 bg-white px-4 text-base text-[#04241B] placeholder:text-[#04241B]/35 transition focus:border-[#095F46] focus:outline-none sm:text-[15px]';

/** A big, tappable, colourful choice. */
function Pick({
  selected,
  onClick,
  children,
  bg = '#ffffff',
  className = '',
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  bg?: string;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className={`relative rounded-[20px] border-[3px] text-[#04241B] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#095F46]/20 ${
        selected ? 'border-[#095F46] shadow-[0_5px_0_#095F46]' : 'border-transparent shadow-[0_5px_0_rgba(4,36,27,0.1)] hover:-translate-y-0.5'
      } ${className}`}
      style={{ backgroundColor: bg }}
    >
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#095F46] text-white"
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
        </motion.span>
      )}
      {children}
    </motion.button>
  );
}

function Legend({ children }: { children: ReactNode }) {
  return <legend className="mb-2 font-bricolage text-[14.5px] font-bold text-[#04241B]">{children}</legend>;
}

export default function WaitlistModal({ isOpen, onClose, defaultCourse, defaultPlan }: WaitlistModalProps) {
  const { isSriLanka, country } = useUserLocation();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [step, setStep] = useState<Step>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryCallingCode>(() => getCountryCallingCode(isSriLanka ? 'LK' : country || 'US'));
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [learner, setLearner] = useState<Learner>('child');
  const [childAge, setChildAge] = useState('');
  const [course, setCourse] = useState<CourseId>(defaultCourse ?? 'Noorani Qaida');
  const [plan, setPlan] = useState<PlanId>(defaultPlan ?? 'standard');
  const [teacher, setTeacher] = useState<TeacherPreference>('no-preference');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [offer, setOffer] = useState<Offer | null>(null);

  const availablePlans = plansForRegion(isSriLanka);
  const effectivePlan: PlanId = availablePlans.includes(plan) ? plan : 'standard';

  // Follow the detected country for the phone prefix until the visitor picks one.
  useEffect(() => {
    if (!phoneTouched && country) setPhoneCountry(getCountryCallingCode(isSriLanka ? 'LK' : country));
  }, [country, isSriLanka, phoneTouched]);

  // Each time the dialog opens, apply the course/plan the visitor clicked on.
  useEffect(() => {
    if (!isOpen) return;
    if (defaultCourse) setCourse(defaultCourse);
    if (defaultPlan) setPlan(defaultPlan);
  }, [isOpen, defaultCourse, defaultPlan]);

  const reset = () => {
    setStep(1);
    setOffer(null);
    setError('');
    setNotes('');
    setChildAge('');
  };

  const handleClose = () => {
    dialogRef.current?.close();
    onClose();
    if (offer) setTimeout(reset, 300);
  };

  const next = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (step === 1 && learner === 'child' && !childAge) {
      setError('Tap your child’s age so we can match the right teacher.');
      return;
    }
    setStep((current) => (current < 3 ? ((current + 1) as Step) : current));
  };

  const back = () => {
    setError('');
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const response = (await apiFetch('/auth/waitlist', {
        method: 'POST',
        skipRedirect: true,
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: formatInternationalPhone(phone, phoneCountry),
          country: phoneCountry.name,
          course,
          pace: effectivePlan,
          notes: notes.trim(),
          childAge: learner === 'self' ? 'Adult learner' : childAge,
          teacherPreference: teacher,
        }),
      })) as { offer?: Offer };
      setOffer(response?.offer ?? 'trial');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not save your place. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const shareText = encodeURIComponent(
    `Assalamu alaikum! I just reserved a place on Ilmbit: live 1:1 Qur’an lessons for children with verified teachers. The first students get special launch offers: ${typeof window !== 'undefined' ? window.location.origin : ''}/#join`,
  );
  const firstName = fullName.trim().split(/\s+/)[0];
  const selectedCourse = COURSES.find((item) => item.id === course);

  return (
    <Portal>
      <dialog
        ref={(node) => {
          dialogRef.current = node;
          if (node && !node.open) node.showModal();
        }}
        onCancel={(event) => {
          event.preventDefault();
          handleClose();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) handleClose();
        }}
        aria-labelledby={titleId}
        className="m-auto max-h-[94dvh] w-[calc(100%-1.25rem)] max-w-[520px] overflow-y-auto rounded-[32px] border-0 bg-transparent p-0 backdrop:bg-[#04241B]/75"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="relative overflow-clip rounded-[32px] bg-[#FFF7E8]"
        >
          {/* Header */}
          <div className="relative overflow-hidden bg-[#095F46] px-5 pb-4 pt-4 text-white sm:px-7 sm:pb-5 sm:pt-5">
            <StarPattern id="waitlist-modal-stars" opacity={0.1} size={56} />
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#04241B] shadow-[0_3px_0_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAD08A]"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {offer ? (
              <div className="relative flex flex-col items-center pt-2 text-center">
                <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}>
                  <IslamicStar size={92} fill={palette.gold}>
                    <Check className="h-9 w-9 stroke-[3] text-[#04241B]" aria-hidden="true" />
                  </IslamicStar>
                </motion.div>
                <p className="mt-3 font-bricolage text-[14px] font-bold text-[#EAD08A]">{SUCCESS_COPY[offer].eyebrow}</p>
                <h2 id={titleId} className="mt-1 font-bricolage text-[28px] font-bold leading-[1.12] tracking-tight">
                  JazakAllahu khayran{firstName ? `, ${firstName}` : ''}!
                </h2>
              </div>
            ) : (
              <div className="relative pr-12">
                <div className="flex items-center gap-2" aria-label={`Step ${step} of 3`}>
                  {[1, 2, 3].map((n) => (
                    <motion.span key={n} animate={{ scale: n === step ? 1.15 : 1 }} className="flex">
                      <IslamicStar size={24} fill={n <= step ? palette.gold : 'rgba(255,255,255,0.18)'}>
                        <span className={`font-bricolage text-[11px] font-bold ${n <= step ? 'text-[#04241B]' : 'text-white/70'}`}>{n}</span>
                      </IslamicStar>
                    </motion.span>
                  ))}
                  <span className="ml-1 text-[13px] font-semibold text-white/70">Step {step} of 3</span>
                </div>
                <h2 id={titleId} className="mt-2.5 font-bricolage text-[21px] font-bold leading-[1.15] tracking-tight sm:text-[24px]">
                  {STEP_TITLES[step]}
                </h2>
                <p className="mt-1 text-[13px] font-semibold text-[#EAD08A]">First 10 students: first month free</p>
              </div>
            )}
          </div>

          <div className="px-5 pt-4 sm:px-7 sm:pt-5">
            <AnimatePresence mode="wait" initial={false}>
              {offer ? (
                <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="text-center font-bricolage text-[20px] font-bold leading-[1.2] text-[#04241B]">{SUCCESS_COPY[offer].title}</p>
                  <p className="mt-1.5 text-center text-[14.5px] leading-relaxed text-[#04241B]/65">{SUCCESS_COPY[offer].body}</p>

                  <ol className="mt-6 space-y-2.5">
                    {[
                      { icon: MessageCircle, bg: palette.sky, text: `We’ll contact you at ${email.trim()}${phone ? ' and on WhatsApp' : ''} before launch.` },
                      { icon: CalendarHeart, bg: palette.peach, text: `We match ${learner === 'self' ? 'you' : 'your child'} with a ${teacher === 'no-preference' ? '' : `${teacher} `}teacher for ${selectedCourse?.short ?? course}.` },
                      { icon: Sparkles, bg: palette.gold, text: 'You pick a time that suits your week, then join the free trial with one tap.' },
                    ].map(({ icon: Icon, bg, text }, index) => (
                      <li key={index} className="flex items-center gap-3 rounded-[18px] bg-white p-3 text-[14px] leading-snug text-[#04241B]/80">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: bg }}>
                          <Icon className="h-5 w-5 text-[#04241B]" aria-hidden="true" />
                        </span>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer" className={`${chunky.green} flex-1`}>
                      Share on WhatsApp
                    </a>
                    <button type="button" onClick={handleClose} className={`${chunky.white} flex-1`}>
                      Done
                    </button>
                  </div>
                  <p className="mt-3 pb-5 text-center text-[12.5px] text-[#04241B]/55">Every friend you tell brings the Qur’an into another home.</p>
                </motion.div>
              ) : step === 1 ? (
                <motion.form key="step1" onSubmit={next} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
                  <fieldset>
                    <Legend>Who will be learning?</Legend>
                    <div className="grid grid-cols-2 gap-3">
                      <Pick selected={learner === 'child'} onClick={() => setLearner('child')} bg={palette.gold} className="flex items-center justify-center gap-2 px-3 py-3">
                        <Baby className="h-6 w-6" aria-hidden="true" />
                        <span className="font-bricolage text-[16px] font-bold">My child</span>
                      </Pick>
                      <Pick selected={learner === 'self'} onClick={() => setLearner('self')} bg={palette.sky} className="flex items-center justify-center gap-2 px-3 py-3">
                        <UserRound className="h-6 w-6" aria-hidden="true" />
                        <span className="font-bricolage text-[16px] font-bold">Myself</span>
                      </Pick>
                    </div>
                  </fieldset>

                  {learner === 'child' && (
                    <fieldset>
                      <Legend>How old are they?</Legend>
                      <div className="grid grid-cols-4 gap-2.5">
                        {CHILD_AGES.map(({ value, bg }) => (
                          <Pick key={value} selected={childAge === value} onClick={() => { setChildAge(value); setError(''); }} bg={bg} className="py-2">
                            <span className="block font-bricolage text-[16px] font-bold">{value}</span>
                            <span className="block text-[11px] font-semibold opacity-60">years</span>
                          </Pick>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  <fieldset>
                    <Legend>Teacher</Legend>
                    <div className="grid grid-cols-3 gap-2.5">
                      {([
                        ['female', 'Female'],
                        ['male', 'Male'],
                        ['no-preference', 'Either'],
                      ] as const).map(([value, label]) => (
                        <Pick key={value} selected={teacher === value} onClick={() => setTeacher(value)} className="min-h-[44px] px-2 text-[14.5px] font-bold">
                          {label}
                        </Pick>
                      ))}
                    </div>
                  </fieldset>

                  {error && <p role="alert" className="rounded-2xl bg-[#FFD8C2] px-4 py-3 text-[14px] font-semibold text-[#7A2E12]">{error}</p>}

                  <div className="sticky bottom-0 z-10 -mx-5 border-t border-[#04241B]/[0.06] bg-[#FFF7E8] px-5 pb-4 pt-3 sm:-mx-7 sm:px-7">
                    <button type="submit" className={`${chunky.green} w-full`}>
                      Next
                      <ArrowRight className="h-4 w-4 text-[#EAD08A]" aria-hidden="true" />
                    </button>
                    <p className="mt-2 text-center text-[12px] text-[#04241B]/55">Free to join. Takes about a minute.</p>
                  </div>
                </motion.form>
              ) : step === 2 ? (
                <motion.form key="step2" onSubmit={next} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
                  <fieldset>
                    <Legend>Pick a course</Legend>
                    <div className="grid grid-cols-3 gap-2.5">
                      {COURSES.map((item, i) => (
                        <Pick key={item.id} selected={course === item.id} onClick={() => setCourse(item.id)} bg={COURSE_COLOURS[i]} className="flex min-h-[84px] flex-col items-center justify-center gap-1 px-1.5 py-2.5">
                          <span className="text-[22px] leading-none text-[#095F46]" style={arabicFont} aria-hidden="true">{item.arabic}</span>
                          <span className="text-[13px] font-bold leading-tight">{item.short}</span>
                          <span className="text-[11px] font-semibold opacity-60">Level {i + 1}</span>
                        </Pick>
                      ))}
                    </div>
                    <p className="mt-2 text-[12px] text-[#04241B]/55">Not sure? Start with Qaida. The teacher checks their level in the free trial.</p>
                  </fieldset>

                  <fieldset>
                    <Legend>Pick a plan</Legend>
                    <div className={`grid gap-2.5 ${availablePlans.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {availablePlans.map((id) => (
                        <Pick key={id} selected={effectivePlan === id} onClick={() => setPlan(id)} className="px-3.5 py-2.5 text-left">
                          <span className="block font-bricolage text-[15px] font-bold">{PLANS[id].name}</span>
                          <span className="block font-bricolage text-[18px] font-bold text-[#095F46]">
                            {formatPlanPrice(id, isSriLanka)}<span className="text-[12px] font-semibold text-[#04241B]/50"> a month</span>
                          </span>
                          <span className="mt-0.5 block text-[12px] text-[#04241B]/55">{PLANS[id].perWeek} lessons a week</span>
                        </Pick>
                      ))}
                    </div>
                  </fieldset>

                  <div className="sticky bottom-0 z-10 -mx-5 border-t border-[#04241B]/[0.06] bg-[#FFF7E8] px-5 pb-4 pt-3 sm:-mx-7 sm:px-7">
                    <div className="flex gap-2.5">
                      <button type="button" onClick={back} className={`${chunky.white} w-[54px] shrink-0 !px-0`} aria-label="Back">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button type="submit" className={`${chunky.green} flex-1`}>
                        Next
                        <ArrowRight className="h-4 w-4 text-[#EAD08A]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.form>
              ) : (
                <motion.form key="step3" onSubmit={handleSubmit} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-3.5">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block font-bricolage text-[14.5px] font-bold text-[#04241B]">Your name</span>
                    <input required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Sarah Ahmed" className={inputClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-bricolage text-[14.5px] font-bold text-[#04241B]">Email</span>
                    <input required type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={inputClass} />
                  </label>
                  </div>
                  <div className="rounded-[18px] bg-[#D9F5E3] px-3.5 py-3">
                    <span className="mb-1.5 flex items-center gap-2 font-bricolage text-[14.5px] font-bold text-[#04241B]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366]">
                        <MessageCircle className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                      </span>
                      WhatsApp <span className="font-sans text-[12.5px] font-semibold text-[#04241B]/55">recommended</span>
                    </span>
                    <CountryPhoneInput
                      value={phone}
                      onChange={setPhone}
                      selectedIso={phoneCountry.iso2}
                      onCountryChange={(nextCountry) => {
                        setPhoneTouched(true);
                        setPhoneCountry(nextCountry);
                      }}
                    />
                    <p className="mt-1.5 text-[12px] leading-snug text-[#04241B]/65">For class reminders and a teacher’s note after every lesson.</p>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block font-bricolage text-[14.5px] font-bold text-[#04241B]">
                      Best days and times <span className="font-sans text-[12.5px] font-semibold text-[#04241B]/45">optional</span>
                    </span>
                    <input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} placeholder="e.g. Weekday evenings after 5pm" className={inputClass} />
                  </label>

                  {error && <p role="alert" className="rounded-2xl bg-[#FFD8C2] px-4 py-3 text-[14px] font-semibold text-[#7A2E12]">{error}</p>}

                  <div className="sticky bottom-0 z-10 -mx-5 border-t border-[#04241B]/[0.06] bg-[#FFF7E8] px-5 pb-4 pt-3 sm:-mx-7 sm:px-7">
                    <div className="flex gap-2.5">
                      <button type="button" onClick={back} className={`${chunky.white} w-[54px] shrink-0 !px-0`} aria-label="Back">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button type="submit" disabled={isSubmitting} className={`${chunky.gold} flex-1 disabled:opacity-60`}>
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                        {isSubmitting ? 'Reserving…' : 'Reserve my place'}
                      </button>
                    </div>
                    <p className="mt-2 text-center text-[12px] text-[#04241B]/55">No payment needed. We never share your details.</p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </dialog>
    </Portal>
  );
}
