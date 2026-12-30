import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, User } from 'lucide-react';
import { Breadcrumbs, Button, Card, Input, PageSeo, SafeImage, SafetyNotice } from '../components/ui/Primitives';
import { SITE_IMAGES } from '../utils/images';
import { useApp } from '../context/AppContext';

const ABOUT_OFFERINGS = [
  'Advanced Calorie Calculators',
  'BMI, BMR and TDEE Calculators',
  'Health & Body Measurement Tools',
  'Nutrition & Macronutrient Calculators',
  'Food Calorie Database',
  'Daily Food Diary',
  'Fitness & Exercise Tracking',
  'Weight Management Tools',
  'Health Progress Analytics',
  'Educational Health Resources',
  'PDF and CSV Reports',
];

const ABOUT_COMMITMENTS = [
  'Accessible health and fitness tools.',
  'Transparent calculation methods.',
  'User-friendly experiences.',
  'Privacy-conscious local data storage.',
  'Continuous improvements in functionality and usability.',
];

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14 space-y-12">
      <PageSeo
        title="About NutriCalc"
        description="Empowering better health through knowledge. Learn about NutriCalc, our mission, vision, offerings, and developer Akilesh S, Data Analyst."
      />
      <div>
        <Breadcrumbs items={[{ label: 'About' }]} />

        {/* Hero / Intro */}
        <header className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">About NutriCalc</p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.12]">
              Empowering Better Health Through Knowledge.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              NutriCalc is an all-in-one health, nutrition, and fitness calculator platform designed to make understanding your body easier.
            </p>
          </div>
          <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
            <SafeImage
              src={SITE_IMAGES.bodyHealthMeasurement.src}
              alt={SITE_IMAGES.bodyHealthMeasurement.alt}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="space-y-2.5">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Our Mission</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Our mission is to simplify health and fitness calculations through accurate tools, useful insights, and an intuitive digital experience.
            </p>
          </Card>
          <Card className="space-y-2.5">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">One Convenient Platform</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              From calculating daily calorie requirements and understanding BMI to tracking nutrition and monitoring fitness progress, NutriCalc brings essential health tools together in one convenient platform.
            </p>
          </Card>
        </div>
      </div>

      {/* What We Offer */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">What We Offer</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Essential health, nutrition, and fitness utilities built for clarity and everyday use.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ABOUT_OFFERINGS.map((item, idx) => (
            <div
              key={item}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] px-5 py-4 flex items-center gap-3.5 transition-colors hover:border-emerald-500/60"
            >
              <span className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-sm font-medium text-[#0F172A] dark:text-slate-100 leading-snug">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Vision */}
      <section>
        <Card className="p-7 sm:p-10 bg-slate-50/80 dark:bg-[#0D1426] space-y-4">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Our Vision</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white max-w-2xl">
            We believe better health decisions begin with better understanding.
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Our vision is to make health calculations, nutrition information, and fitness tools accessible and easy to understand for everyone.
          </p>
        </Card>
      </section>

      {/* Meet the Developer */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">Meet the Developer</h2>
        <Card className="p-6 sm:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0F172A] dark:bg-emerald-600/20 border border-slate-800 dark:border-emerald-500/30 flex items-center justify-center shrink-0">
            <User className="w-8 h-8 text-emerald-400" />
          </div>
          <div className="space-y-3 flex-1">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                Akilesh S
              </h3>
              <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Developer · Data Analyst
              </p>
            </div>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              NutriCalc is developed by Akilesh S, a Data Analyst passionate about technology, data analytics, and building useful digital solutions.
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              With an interest in combining technology, data, and everyday problem-solving, the goal behind NutriCalc is to create a simple, accessible platform that helps people understand their health and make more informed wellness decisions.
            </p>
          </div>
        </Card>
      </section>

      {/* Our Commitment */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">Our Commitment</h2>
        <Card className="p-6 sm:p-8">
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ABOUT_COMMITMENTS.map((commitment) => (
              <li key={commitment} className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{commitment}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Brand Closing CTA */}
      <section className="rounded-2xl bg-[#0F172A] dark:bg-[#111A2E] border border-slate-800 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-2xl font-bold tracking-tight text-white" style={{ fontFamily: 'var(--font-display)' }}>
            Nutri<span className="text-emerald-400">Calc</span>
          </p>
          <p className="text-sm sm:text-base text-slate-300">Understand Your Body. Transform Your Health.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/calorie-calculator"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap"
          >
            Explore Calculators
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Contact
          </Link>
        </div>
      </section>

      {/* Disclaimer */}
      <SafetyNotice type="info" title="Disclaimer">
        NutriCalc provides educational health and fitness information. It is not a substitute for professional medical advice, diagnosis, or treatment.
      </SafetyNotice>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !msg.trim()) {
      showToast('Please enter your name, a valid email address, and message.', 'warning');
      return;
    }
    setSent(true);
    showToast('Message draft ready — use the email link below to send.', 'info');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <PageSeo title="Contact NutriCalc" description="Contact developer Akilesh S, Data analyst at akileshinfo@gmail.com." />
      <Breadcrumbs items={[{ label: 'Contact' }]} />
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">Contact &amp; Feedback</h1>

      <Card className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div className="flex items-start gap-3">
          <Mail className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
            <a href="mailto:akileshinfo@gmail.com" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
              akileshinfo@gmail.com
            </a>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <User className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Developer</p>
            <p className="font-semibold text-[#0F172A] dark:text-white">Akilesh S, Data analyst</p>
          </div>
        </div>
      </Card>

      <SafetyNotice type="info" title="Direct Email Contact">
        For questions, feedback, or suggestions, email{' '}
        <a href="mailto:akileshinfo@gmail.com" className="underline font-medium">
          akileshinfo@gmail.com
        </a>{' '}
        directly, or prepare a formatted draft below.
      </SafetyNotice>

      <Card>
        {sent ? (
          <div className="space-y-3 text-sm">
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">Your message draft is ready.</p>
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs whitespace-pre-wrap">
              {`To: akileshinfo@gmail.com\nFrom: ${name} <${email}>\n\n${msg}`}
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:akileshinfo@gmail.com?subject=${encodeURIComponent(`NutriCalc Feedback from ${name}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${msg}`)}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" /> Open in Email App
              </a>
              <Button variant="outline" size="sm" onClick={() => { setSent(false); setName(''); setEmail(''); setMsg(''); }}>
                Write another note
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <div className="space-y-1.5">
              <label htmlFor="contact_msg" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Message</label>
              <textarea
                id="contact_msg"
                rows={4}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                required
              />
            </div>
            <Button type="submit">Prepare Email Draft</Button>
          </form>
        )}
      </Card>
    </div>
  );
}

export function HealthDisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <PageSeo title="Health & Medical Disclaimer" description="Important safety notices regarding NutriCalc estimates, youth users, pregnancy, and medical conditions." />
      <Breadcrumbs items={[{ label: 'Health Disclaimer' }]} />
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">Health Disclaimer</h1>
      <SafetyNotice type="warning" title="Not Medical Advice">
        NutriCalc does not diagnose, treat, cure, or prevent any disease. All calculator results and food nutrition figures are educational estimates — never a substitute for advice from a licensed physician or registered dietitian.
      </SafetyNotice>
      <Card className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p><strong>Youth &amp; Minors:</strong> Adult weight-loss calorie calculations and adult BMI cutoffs must not be applied to children or teenagers under 18.</p>
        <p><strong>Pregnancy &amp; Breastfeeding:</strong> Standard maintenance and deficit formulas do not reflect pregnancy or lactation energy requirements.</p>
        <p><strong>Medical Conditions:</strong> Seek individualized medical guidance if managing diabetes, kidney disease, eating disorders, cardiovascular disease, thyroid conditions, or prescription medications affecting weight or fluid balance.</p>
      </Card>
    </div>
  );
}
