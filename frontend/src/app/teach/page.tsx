'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUserLocation } from '@/lib/use-user-location';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Upload,
  X,
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

import { Calendar, Certificate, SpeechBubbles, TabletLesson } from '@/components/site/illustrations';
import { IslamicStar, Kicker, Wave, arabicFont, chunky, edgeScroll, h2, palette } from '@/components/home/playful-shapes';
import { PlayfulFinalCta, PlayfulHero, inView, pop, rise } from '@/components/home/playful-blocks';

const fadeUp = pop;
import CountryPhoneInput from '@/components/country-phone-input';
import {
  formatInternationalPhone,
  getCountryCallingCode,
  type CountryCallingCode,
} from '@/lib/country-calling-codes';
import { apiFetch } from '@/lib/api';

const specializationsList = [
  'Noorani Qaida & Arabic Phonetics',
  'Tajweed & Quran Recitation',
  'Hifz-ul-Quran (Memorization)',
  'Islamic Studies (Fiqh, Aqeedah, Seerah)',
  'Arabic Language & Grammar',
  'Supplications & Daily Duas',
];


const TEACH_STEPS = ['About you', 'Qualifications', 'What you teach', 'Your time'];
const TEACH_STEP_TITLES = ['First, a little about you.', 'Your qualifications.', 'What can you teach?', 'When can you teach?'];
const PICK_COLOURS = [palette.gold, palette.sky, palette.peach, '#D9EFE3'];
const SPEC_GLYPHS = ['أ', 'ت', 'ح', 'ف', 'ع', 'د'];
const QUALIFICATIONS = [
  { value: 'Maulavi / Alim Graduate', label: 'Maulavi or Alim graduate' },
  { value: 'Alimah / Islamic Scholar', label: 'Alimah (female scholar)' },
  { value: 'Hafiz-ul-Quran (Certified)', label: 'Certified Hafiz' },
  { value: 'Sanad / Ijazah Holder in Tajweed', label: 'Ijazah in Tajweed' },
  { value: 'Islamic Studies Degree / Diploma', label: 'Islamic studies degree' },
  { value: 'Other Traditional Madrasah Sanad', label: 'Other madrasa sanad' },
];
const AVAILABILITY = [
  { value: '2-3 Sessions / Day (~2 hours)', title: '2–3 lessons', line: 'About 2 hours a day' },
  { value: '4-5 Sessions / Day (~3-4 hours)', title: '4–5 lessons', line: 'About 3–4 hours a day' },
  { value: '6+ Sessions / Day (Full-Time)', title: '6+ lessons', line: 'Full time' },
];
const fieldLabel = 'mb-1.5 block font-bricolage text-[14px] font-bold text-[#04241B]';

// CV rules, matching the server: PDF or Word, up to 4 MB
const CV_MAX_BYTES = 4 * 1024 * 1024;
const CV_EXTENSIONS = ['pdf', 'doc', 'docx'];
function cvProblem(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!CV_EXTENSIONS.includes(extension)) return 'Please choose a PDF or Word (.doc, .docx) file.';
  if (file.size > CV_MAX_BYTES) return 'Your CV must be 4 MB or smaller.';
  return '';
}
function fileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
const fieldInput = 'w-full min-h-[46px] rounded-xl border-2 border-[#04241B]/10 bg-white px-3.5 text-base text-[#04241B] placeholder:text-[#04241B]/35 outline-none transition focus:border-[#095F46] sm:text-[15px]';

function TeachPick({ selected, onClick, children, bg = '#ffffff', className = '' }: { selected: boolean; onClick: () => void; children: React.ReactNode; bg?: string; className?: string }) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className={`relative rounded-[20px] border-[3px] text-[#04241B] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#095F46]/20 ${selected ? 'border-[#095F46] shadow-[0_5px_0_#095F46]' : 'border-transparent shadow-[0_5px_0_rgba(4,36,27,0.1)] hover:-translate-y-0.5'} ${className}`}
      style={{ backgroundColor: bg }}
    >
      {selected && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#095F46] text-white">
          <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
        </motion.span>
      )}
      {children}
    </motion.button>
  );
}

const isMobileClient = () => typeof window !== 'undefined' && window.innerWidth < 768;
const publicPageViewPort = { once: true, amount: 0.15 };

const staggerContainer: Variants = {
  hidden: () => (isMobileClient() ? { opacity: 1 } : { opacity: 0 }),
  visible: () => (isMobileClient()
    ? { opacity: 1, transition: { staggerChildren: 0, delayChildren: 0 } }
    : { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.04 } }),
};

const reasons = [
  { title: 'Students who are keen to learn', line: 'Children and families who chose one-to-one lessons because they care about doing it properly.', Art: SpeechBubbles, bg: palette.sky, shadow: '#7DBFE3' },
  { title: 'Your hours, your choice', line: 'Pick the daily time blocks that suit you. Your calendar is managed for you.', Art: Calendar, bg: palette.peach, shadow: '#E0A98A' },
  { title: 'Lessons ready to teach', line: 'Interactive slides, games and quizzes, built by our team, so you can focus on teaching.', Art: TabletLesson, bg: palette.gold, shadow: '#C9A44B' },
  { title: 'Respected and paid monthly', line: 'A professional platform that values teachers, with a dependable monthly payment.', Art: Certificate, bg: '#ffffff', shadow: 'rgba(4,36,27,0.12)' },
];

const onboardingSteps = [
  { title: 'Apply', line: 'A short form with your qualifications and experience. About five minutes.' },
  { title: 'Recitation and Tajweed review', line: 'A friendly call where we listen to you recite and talk through Tajweed.' },
  { title: 'Teaching demo and English interview', line: 'Teach a short sample lesson and chat with us in English.' },
  { title: 'Orientation, then your first student', line: 'A walkthrough of the classroom and lesson materials, then we match you with students.' },
];

export default function TeachPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryCallingCode>(() =>
    getCountryCallingCode('LK')
  );
  const { isSriLanka, country: detectedCountry } = useUserLocation();
  const [country, setCountry] = useState('Sri Lanka');

  useEffect(() => {
    if (detectedCountry) {
      setPhoneCountry(getCountryCallingCode(isSriLanka ? 'LK' : detectedCountry));
      if (!country || country === 'Sri Lanka') {
        setCountry(isSriLanka ? 'Sri Lanka' : detectedCountry);
      }
    }
  }, [detectedCountry, isSriLanka]);
  const [city, setCity] = useState('');
  const [qualification, setQualification] = useState('Maulavi / Alim Graduate');
  const [institution, setInstitution] = useState('');
  const [experience, setExperience] = useState('1-2 years');
  const [specializations, setSpecializations] = useState<string[]>([
    'Noorani Qaida & Arabic Phonetics',
    'Tajweed & Quran Recitation',
  ]);
  const [dailyAvailability, setDailyAvailability] = useState('2-3 Sessions / Day (~2 hours)');
  const [bio, setBio] = useState('');
  const [cv, setCv] = useState<File | null>(null);
  const [cvDragging, setCvDragging] = useState(false);

  const chooseCv = (file: File | undefined) => {
    if (!file) return;
    const problem = cvProblem(file);
    setError(problem);
    setCv(problem ? null : file);
  };

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formStep, setFormStep] = useState(1);

  const nextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formStep === 2 && !cv) {
      setError('Please attach your CV to continue.');
      return;
    }
    if (formStep === 3 && specializations.length === 0) {
      setError('Please choose at least one subject you can teach.');
      return;
    }
    setFormStep((s) => Math.min(TEACH_STEPS.length, s + 1));
  };
  const prevStep = () => {
    setError('');
    setFormStep((s) => Math.max(1, s - 1));
  };

  const toggleSpecialization = (item: string) => {
    setSpecializations((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (specializations.length === 0) {
      setError('Please select at least one teaching specialization.');
      return;
    }
    if (!cv) {
      setError('Please attach your CV (step 2) before sending your application.');
      return;
    }

    setIsLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const formattedPhone = formatInternationalPhone(phone, phoneCountry);
      // An application only: no account is created. Selected teachers get a sign-up invite after their interview.
      const application = new FormData();
      application.append('fullName', fullName.trim());
      application.append('email', cleanEmail);
      application.append('phone', formattedPhone || phone.trim());
      application.append('country', country.trim());
      if (city.trim()) application.append('city', city.trim());
      application.append('qualification', qualification);
      if (institution.trim()) application.append('institution', institution.trim());
      application.append('experience', experience);
      application.append('specializations', JSON.stringify(specializations));
      application.append('availability', dailyAvailability);
      if (bio.trim()) application.append('about', bio.trim());
      if (cv) application.append('cv', cv);
      await apiFetch('/auth/teacher-application', { method: 'POST', body: application });

      setIsSubmitted(true);
      document.getElementById('apply-form')?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg || 'An error occurred while submitting your application. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7E8] text-[#04241B] selection:bg-[#095F46] selection:text-white">
      <PlayfulHero
        id="teach-hero"
        kicker="Teach with Ilmbit"
        title={<>Teach the Qur’an,<br />one child at a time.</>}
        intro="We are looking for qualified, patient teachers with excellent Tajweed and clear English, to teach children live from home."
        actions={
          <>
            <a href="#apply-form" className={`${chunky.gold} w-full sm:w-auto`}>Apply to teach</a>
            <span className="text-center text-[15px] font-semibold text-white/85">Male and female teachers welcome</span>
          </>
        }
        image="/images/site/hero-teach-elder.jpg"
        imageAlt="An elder teaching the Qur’an to children of all ages"
        imagePosition="object-[50%_40%]"
      />

      <section id="why-teach" className="relative overflow-hidden bg-[#FFF7E8] pb-28 pt-16 sm:pb-32 sm:pt-20 scroll-mt-24">
        <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="max-w-2xl">
            <Kicker>Why teach here</Kicker>
            <h2 className={`${h2} mt-3`}>Do what you love.<br />We handle the rest.</h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={publicPageViewPort} variants={staggerContainer} className={`mt-12 ${edgeScroll} sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4`}>
            {reasons.map(({ title, line, Art, bg, shadow }, i) => (
              <motion.article
                key={title}
                variants={fadeUp}
                whileHover={{ y: -6, rotate: i % 2 ? 1 : -1 }}
                className="flex w-[78%] shrink-0 snap-start flex-col rounded-[32px] p-7 sm:w-auto"
                style={{ backgroundColor: bg, boxShadow: `0 10px 0 ${shadow}` }}
              >
                <div className="flex min-h-[150px] items-center justify-center pb-4">
                  <Art className="w-[170px]" />
                </div>
                <h3 className="font-bricolage text-[21px] font-bold leading-[1.2]">{title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-[#04241B]/75">{line}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
        <Wave fill={palette.green} variant={2} />
      </section>

      <section id="onboarding" className="relative overflow-hidden bg-[#095F46] pb-28 pt-16 text-white sm:pb-32 sm:pt-20 scroll-mt-24">
        <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={rise} className="max-w-2xl">
            <Kicker tone="gold">How to join</Kicker>
            <h2 className={`${h2} mt-3`}>From application<br />to your first student.</h2>
            <p className="mt-5 text-[17px] text-emerald-50/80">Every step protects the children we teach, and the reputation of every teacher on Ilmbit.</p>
          </motion.div>
          <motion.ol initial="hidden" whileInView="visible" viewport={inView} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }} className="relative mt-12 grid gap-7 md:mt-14 md:grid-cols-4 md:gap-6">
            {/* Dotted path joining the steps: down the left on phones, a gentle zigzag on wider screens */}
            <span className="pointer-events-none absolute bottom-10 left-[37px] top-10 border-l-2 border-dashed border-[#EAD08A]/60 md:hidden" aria-hidden="true" />
            <svg viewBox="0 0 1000 124" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 hidden h-[124px] w-full md:block" aria-hidden="true">
              <path
                d="M125,38 C250,38 250,86 375,86 S500,38 625,38 S750,86 875,86"
                fill="none"
                stroke="#EAD08A"
                strokeOpacity="0.7"
                strokeWidth="2.5"
                strokeDasharray="2 9"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {onboardingSteps.map((step, i) => (
              <motion.li key={step.title} variants={pop} className={`flex items-center gap-5 md:flex-col md:gap-0 md:text-center ${i % 2 ? 'md:mt-12' : ''}`}>
                <span className="relative z-10 shrink-0">
                  <IslamicStar size={76} fill={[palette.gold, palette.sky, palette.peach, '#ffffff'][i]}>
                    <span className="font-bricolage text-[26px] font-bold text-[#04241B]">{i + 1}</span>
                  </IslamicStar>
                </span>
                <span className="block md:mt-5">
                  <h3 className="font-bricolage text-[19px] font-bold leading-[1.2] md:text-[20px]">{step.title}</h3>
                  <p className="mt-1.5 max-w-[260px] text-[14.5px] leading-relaxed text-emerald-50/75 md:mx-auto md:max-w-[240px] md:text-[15px]">{step.line}</p>
                </span>
              </motion.li>
            ))}
          </motion.ol>
        </div>
        <Wave fill={palette.cream} />
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: TUTOR APPLICATION FORM                                         */}
      {/* ========================================================================= */}
      <section id="apply-form" className="relative overflow-x-clip bg-[#FFF7E8] py-16 sm:py-20 scroll-mt-20">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {isSubmitted ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="relative overflow-hidden rounded-[40px] bg-[#095F46] px-6 py-14 text-center text-white shadow-[0_10px_0_#04241B] sm:px-14"
              >
                <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }} className="relative mx-auto w-fit">
                  <IslamicStar size={104} fill={palette.gold}>
                    <Check className="h-10 w-10 stroke-[3] text-[#04241B]" aria-hidden="true" />
                  </IslamicStar>
                </motion.div>
                <p className="relative mt-5 font-bricolage text-[17px] font-bold text-[#EAD08A]">Alhamdulillah</p>
                <h2 className={`${h2} relative mt-2`}>Application received!</h2>
                <p className="relative mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-emerald-50/85">
                  JazakAllahu khayran for applying to teach with Ilmbit. We review every application personally and will contact you on WhatsApp and email within 2 to 3 working days to book your recitation review.
                </p>

                <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href="/" className={chunky.gold}>Back to home</Link>
                  <Link href="/about" className={chunky.white}>About Ilmbit</Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" initial="hidden" whileInView="visible" viewport={publicPageViewPort} variants={rise} className="grid gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Progress path */}
                <div className="lg:col-span-3">
                  <Kicker>Apply to teach</Kicker>
                  <h2 className={`${h2} mt-3`}>Four quick steps.</h2>
                  <p className="mt-3 text-[16px] text-[#04241B]/65">About five minutes. We review every application personally.</p>
                  <ol className="mt-8 grid grid-cols-4 gap-2 lg:grid-cols-1 lg:gap-0">
                    {TEACH_STEPS.map((label, i) => {
                      const n = i + 1;
                      const state = n < formStep ? 'done' : n === formStep ? 'now' : 'next';
                      return (
                        <li key={label} className="relative flex min-w-0 flex-col items-center gap-2 text-center lg:flex-row lg:gap-4 lg:pb-7 lg:text-left">
                          {i < TEACH_STEPS.length - 1 && (
                            <span className={`absolute left-[22px] top-12 hidden h-[calc(100%-3rem)] w-[3px] rounded-full lg:block ${n < formStep ? 'bg-[#095F46]' : 'bg-[#04241B]/10'}`} aria-hidden="true" />
                          )}
                          <motion.span className="shrink-0" animate={{ scale: state === 'now' ? 1.1 : 1 }}>
                            <IslamicStar size={46} fill={state === 'next' ? '#E9E1D2' : state === 'now' ? palette.gold : palette.green}>
                              {state === 'done' ? (
                                <Check className="h-4 w-4 stroke-[3] text-white" aria-hidden="true" />
                              ) : (
                                <span className="font-bricolage text-[16px] font-bold text-[#04241B]">{n}</span>
                              )}
                            </IslamicStar>
                          </motion.span>
                          <span className={`text-[12.5px] font-bold leading-tight lg:font-bricolage lg:text-[17px] ${state === 'next' ? 'text-[#04241B]/45' : 'text-[#04241B]'}`}>{label}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Step panel */}
                <div className="rounded-[30px] bg-white p-5 shadow-[0_8px_0_rgba(4,36,27,0.08)] sm:p-7 lg:col-span-9 lg:self-center">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.form
                      key={formStep}
                      onSubmit={formStep === TEACH_STEPS.length ? handleSubmit : nextStep}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <p className="font-bricolage text-[21px] font-bold leading-[1.2] text-[#04241B] sm:text-[23px]">{TEACH_STEP_TITLES[formStep - 1]}</p>

                      {formStep === 1 && (
                        <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
                          <label className="block">
                            <span className={fieldLabel}>Full name</span>
                            <input required type="text" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Maulavi Mohamed Ismail" className={fieldInput} />
                          </label>
                          <label className="block">
                            <span className={fieldLabel}>Email</span>
                            <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={fieldInput} />
                          </label>
                          <div className="sm:col-span-2 rounded-[18px] bg-[#D9F5E3] px-3.5 py-3">
                            <span className={fieldLabel}>WhatsApp number</span>
                            <CountryPhoneInput value={phone} onChange={setPhone} selectedIso={phoneCountry.iso2} onCountryChange={setPhoneCountry} placeholder="77 123 4567" />
                          </div>
                          <label className="block">
                            <span className={fieldLabel}>Country</span>
                            <input required type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Sri Lanka" className={fieldInput} />
                          </label>
                          <label className="block">
                            <span className={fieldLabel}>City or town <span className="font-sans text-[12.5px] font-semibold text-[#04241B]/45">optional</span></span>
                            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Colombo" className={fieldInput} />
                          </label>
                        </div>
                      )}

                      {formStep === 2 && (
                        <>
                          <fieldset>
                            <legend className={fieldLabel}>Your main qualification</legend>
                            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 xl:grid-cols-4">
                              {QUALIFICATIONS.map((q, i) => (
                                <TeachPick key={q.value} selected={qualification === q.value} onClick={() => setQualification(q.value)} bg={PICK_COLOURS[i % PICK_COLOURS.length]} className="px-3.5 py-2.5 text-left">
                                  <span className="block font-bricolage text-[15px] font-bold leading-[1.2]">{q.label}</span>
                                </TeachPick>
                              ))}
                            </div>
                          </fieldset>
                          <div className="grid gap-4 lg:grid-cols-2">
                          <div>
                            <span className={fieldLabel}>Your CV</span>
                            {cv ? (
                              <div className="flex min-h-[52px] items-center gap-3 rounded-2xl border-2 border-[#095F46] bg-[#E9F5EF] px-4 py-2">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#095F46] text-white">
                                  <FileText className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[15px] font-bold">{cv.name}</span>
                                  <span className="block text-[13px] text-[#04241B]/60">{fileSize(cv.size)} · ready to send</span>
                                </span>
                                <button type="button" onClick={() => setCv(null)} aria-label="Remove this CV" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#04241B]/60 transition hover:bg-white hover:text-[#04241B]">
                                  <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              <label
                                onDragOver={(e) => { e.preventDefault(); setCvDragging(true); }}
                                onDragLeave={() => setCvDragging(false)}
                                onDrop={(e) => { e.preventDefault(); setCvDragging(false); chooseCv(e.dataTransfer.files?.[0]); }}
                                className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed px-3 py-2 text-left transition ${cvDragging ? 'border-[#095F46] bg-[#E9F5EF]' : 'border-[#04241B]/20 bg-white hover:border-[#095F46]/60'}`}
                              >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAD08A] text-[#04241B]">
                                  <Upload className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[15px] font-bold leading-tight">Upload your CV</span>
                                  <span className="block text-[12.5px] leading-snug text-[#04241B]/55">PDF or Word, up to 4 MB · drop or tap</span>
                                </span>
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                  className="sr-only"
                                  onChange={(e) => { chooseCv(e.target.files?.[0]); e.target.value = ''; }}
                                />
                              </label>
                            )}
                          </div>
                          <label className="block">
                            <span className={fieldLabel}>Where did you study? <span className="font-sans text-[12.5px] font-semibold text-[#04241B]/45">optional</span></span>
                            <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g. Jamiah Naleemiah" className={fieldInput} />
                          </label>
                          </div>
                          <fieldset>
                            <legend className={fieldLabel}>Teaching experience</legend>
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                              {['1-2 years', '3-5 years', '5-10 years', '10+ years'].map((exp) => (
                                <TeachPick key={exp} selected={experience === exp} onClick={() => setExperience(exp)} className="py-2.5">
                                  <span className="font-bricolage text-[17px] font-bold">{exp.replace(' years', '')}</span>
                                  <span className="block text-[11.5px] font-semibold opacity-60">years</span>
                                </TeachPick>
                              ))}
                            </div>
                          </fieldset>
                        </>
                      )}

                      {formStep === 3 && (
                        <fieldset>
                          <legend className={fieldLabel}>Tap everything you can teach</legend>
                          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {specializationsList.map((spec, i) => (
                              <TeachPick key={spec} selected={specializations.includes(spec)} onClick={() => toggleSpecialization(spec)} bg={PICK_COLOURS[i % PICK_COLOURS.length]} className="flex min-h-[54px] items-center gap-3 px-3.5 py-2.5 text-left">
                                <span className="text-[22px] leading-none text-[#095F46]" style={arabicFont} aria-hidden="true">{SPEC_GLYPHS[i]}</span>
                                <span className="text-[14.5px] font-bold leading-snug">{spec}</span>
                              </TeachPick>
                            ))}
                          </div>
                          <p className="mt-3 text-[13px] text-[#04241B]/55">All lessons are taught in English.</p>
                        </fieldset>
                      )}

                      {formStep === 4 && (
                        <>
                          <fieldset>
                            <legend className={fieldLabel}>How much can you teach each day?</legend>
                            <div className="grid gap-2.5 sm:grid-cols-3">
                              {AVAILABILITY.map((slot, i) => (
                                <TeachPick key={slot.value} selected={dailyAvailability === slot.value} onClick={() => setDailyAvailability(slot.value)} bg={PICK_COLOURS[i]} className="px-3 py-3">
                                  <span className="block font-bricolage text-[19px] font-bold">{slot.title}</span>
                                  <span className="block text-[12.5px] font-semibold opacity-65">{slot.line}</span>
                                </TeachPick>
                              ))}
                            </div>
                          </fieldset>
                          <label className="block">
                            <span className={fieldLabel}>A little about how you teach <span className="font-sans text-[12.5px] font-semibold text-[#04241B]/45">optional</span></span>
                            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Your teaching style, how you keep children engaged, your Hifz methods…" className={`${fieldInput} min-h-[96px] py-2.5`} />
                          </label>
                        </>
                      )}

                      {error && <p role="alert" className="rounded-2xl bg-[#FFD8C2] px-4 py-3 text-[14px] font-semibold text-[#7A2E12]">{error}</p>}

                      {/* On phones and tablets the buttons stay pinned to the bottom of the screen */}
                      <div className="sticky bottom-0 z-10 -mx-5 flex gap-3 border-t border-[#04241B]/[0.06] bg-white px-5 pb-4 pt-3 sm:-mx-7 sm:px-7 lg:static lg:mx-0 lg:border-0 lg:px-0 lg:pb-0 lg:pt-2">
                        {formStep > 1 && (
                          <button type="button" onClick={prevStep} className={`${chunky.white} w-[54px] shrink-0 !px-0`} aria-label="Back">
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                        {formStep < TEACH_STEPS.length ? (
                          <button type="submit" className={`${chunky.green} flex-1`}>
                            Next
                            <ArrowRight className="h-4 w-4 text-[#EAD08A]" aria-hidden="true" />
                          </button>
                        ) : (
                          <button type="submit" disabled={isLoading} className={`${chunky.gold} flex-1`}>
                            {isLoading ? 'Sending your application…' : 'Send my application'}
                          </button>
                        )}
                      </div>
                      {formStep === TEACH_STEPS.length && (
                        <p className="text-center text-[12.5px] text-[#04241B]/55">By applying you confirm your qualifications are accurate. Your details stay private.</p>
                      )}
                    </motion.form>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <PlayfulFinalCta source="teach-final" title={<>Know a family who<br />needs a teacher?</>} line="Share Ilmbit with them. The first 10 students get their first month free." />
    </div>
  );
}
