'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MailWarning, Users, BarChart3, Clock, Lock,
  ArrowRight, MousePointerClick, FileText, QrCode, Car, HeartPulse, Truck, GraduationCap, Cpu, MessageCircle, Smartphone, PhoneCall, Crosshair, Crown, Landmark, Copy, KeyRound, Paperclip, Share2, Mail, Sparkles, TriangleAlert, Menu, X, RotateCw, ShieldCheck, ArrowUp, Check,
} from 'lucide-react';
import { Reveal, SplitHeading, CountUp, useInView } from './reveal';
import { DotGrid } from './dot-grid';
import { LandingChat } from './landing-chat';
import { THREATS, ThreatArt, ThreatModal, type Threat } from './threats';
import {
  SimulationArt, TrackingArt, AnalyticsArt, DirectoryArt, ScheduleArt, ReportArt,
  StepImport, StepLaunch, StepResults,
  AutoArt, HealthArt, LogisticsArt, BankArt, EduArt, ITArt,
} from './illustrations';

const features = [
  {
    icon: MailWarning,
    title: 'Email, QR & WhatsApp Simulations',
    Art: SimulationArt,
    description: 'Launch authorized mock attacks across email, scannable QR codes and WhatsApp, using a library of real-world lures across industries.',
    detail: 'Run the same attack across email, QR codes (every industry from healthcare to logistics) and WhatsApp. Each QR is scannable and tappable, so it works even on the phone reading the email. Choose from a growing library of templates across IT & Security, Finance & Payroll, HR & Benefits, Productivity & Collaboration, and Shipping & Delivery themes, or write your own from scratch with a full HTML editor. Preview exactly what a recipient will see before you send, including the subject line and sender name.',
  },
  {
    icon: MousePointerClick,
    title: 'Real-Time Click Tracking',
    Art: TrackingArt,
    description: 'See exactly who opened, clicked, or reported a simulated attack the moment it happens, down to device and location.',
    detail: 'Every open and click is logged the instant it happens, along with device type, operating system, and IP address. Built-in bot and scanner filtering keeps automated email security tools from skewing your results, so the numbers reflect real human behavior.',
  },
  {
    icon: BarChart3,
    title: 'Department Risk Analytics',
    Art: AnalyticsArt,
    description: 'Spot your most at-risk teams with live vigilance scores, click-rate trends, and recent risk event feeds.',
    detail: 'A vigilance score gauge, a department-by-department click-rate chart, and a campaign performance trend line give you a clear read on organizational risk at a glance, not just a spreadsheet of raw numbers.',
  },
  {
    icon: Users,
    title: 'Employee Directory & Targeting',
    Art: DirectoryArt,
    description: 'Organize your workforce by department, filter and target campaigns precisely, and track individual improvement over time.',
    detail: 'Import your whole team by CSV in one pass, organized by department from the start. Target a campaign at a single department, a custom selection, or your entire organization, and track how each employee\'s click rate improves across rounds of training.',
  },
  {
    icon: Clock,
    title: 'Scheduled Campaigns',
    Art: ScheduleArt,
    description: 'Queue a simulation for the exact date and time you want it to land, with no need to be online when it fires.',
    detail: 'Set a campaign to fire at a specific date and time and walk away. It sends automatically in the background, and you can cancel or reschedule it any time before it goes out.',
  },
  {
    icon: FileText,
    title: 'One-Click Compliance Reports',
    Art: ReportArt,
    description: 'Export branded PDF and CSV reports for audits and leadership reviews, generated in seconds.',
    detail: 'Generate a PDF report carrying your own company logo, complete with department risk breakdowns and campaign totals, ready to hand to auditors or leadership. Need the raw numbers instead? Export the same data as CSV in one click.',
  },
];


const industries = [
  {
    icon: Car, Art: AutoArt, label: 'Automobile & Manufacturing',
    blurb: 'Plants, dealers and suppliers connected by email and shared portals.',
    risks: 'Fake supplier invoices, spoofed vendor bank-detail changes, and "revised shift roster" QR codes on the shop floor.',
    helps: ['Test finance and procurement teams against invoice fraud', 'Reach shop-floor staff by QR code and WhatsApp', 'Track risk plant by plant and department by department'],
  },
  {
    icon: HeartPulse, Art: HealthArt, label: 'Hospitals & Healthcare',
    blurb: 'Patient data and busy staff make clinical teams a favourite target.',
    risks: 'Fake lab results, appointment and insurance lures, and urgent "records request" emails aimed at front-desk and admin staff.',
    helps: ['Healthcare-themed QR and email templates ready to use', 'Short, friendly lessons for staff with no time to spare', 'Reports that support your compliance reviews'],
  },
  {
    icon: Truck, Art: LogisticsArt, label: 'Logistics & Transportation',
    blurb: 'Dispatch, drivers and partners all communicate on the move.',
    risks: 'Fake delivery notices, tracking links, customs and freight-payment requests, sent to dispatchers and drivers\' phones.',
    helps: ['Delivery and shipment lures built for your workflow', 'Test drivers and depots on WhatsApp and QR', 'See which branches and teams need coaching'],
  },
  {
    icon: Landmark, Art: BankArt, label: 'Banking, Financial Services & NBFCs',
    blurb: 'Money moves quickly here, and so do the people trying to divert it.',
    risks: 'Spoofed executives asking for urgent payments, KYC and OTP scams, and credential pages cloned from your own login.',
    helps: ['Simulate executive and payment-fraud scenarios safely', 'Prove awareness training to auditors with one-click reports', 'Spot repeat clickers early, before it costs you'],
  },
  {
    icon: GraduationCap, Art: EduArt, label: 'Educational Institutions',
    blurb: 'Open networks, many users and constant notices from the administration.',
    risks: 'Fake hall tickets, fee and scholarship notices, and "results" QR codes aimed at faculty, staff and students.',
    helps: ['Education-themed QR templates, such as the hall-ticket lure', 'Train faculty and admin teams department by department', 'Simple awareness pages that teach without scaring'],
  },
  {
    icon: Cpu, Art: ITArt, label: 'IT & IT-enabled Services',
    blurb: 'You hold the keys to your clients\' systems, which makes you a prize.',
    risks: 'Fake password resets, shared-document sign-ins, and spear phishing built from public profiles to reach admins and developers.',
    helps: ['Credential-page simulations that record only the click', 'Targeted tests for admins, developers and support desks', 'Live vigilance score to show clients you take security seriously'],
  },
];

const reasons = [
  { title: 'See your real exposure', text: 'Know exactly which teams would click before a real attacker finds out for you.' },
  { title: 'Train at the moment it matters', text: 'Every click turns into an instant lesson, so the mistake becomes the training.' },
  { title: 'Prove it to auditors and leadership', text: 'One-click branded reports that show risk falling, round after round.' },
];

const steps = [
  { step: '01', title: 'Add your team', desc: 'Import your directory from a CSV in one go.', chips: ['CSV import', 'By department', 'Edit anytime'], Art: StepImport },
  { step: '02', title: 'Launch a simulation', desc: 'Pick a lure, choose who gets it, send now or schedule.', chips: ['Template library', 'Target anyone', 'Your own domain'], Art: StepLaunch },
  { step: '03', title: 'Review the results', desc: 'Watch clicks land live, then export a report.', chips: ['Live tracking', 'Per-person view', 'PDF & CSV'], Art: StepResults },
];

const stats = [
  { prefix: '', value: 1, suffix: ' in 3', label: 'employees click a simulated phishing email on their first attempt' },
  { prefix: '<', value: 5, suffix: ' min', label: 'to launch a fully targeted campaign, from template to send' },
  { prefix: '', value: 90, suffix: '%+', label: 'drop in click-through rates after a few rounds of training' },
];

const navLinks = [
  { href: '#threats', label: 'Threats' },
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
  { href: '/blog', label: 'Blog' },
];

function FlipCard({ f, i }: { f: (typeof features)[number]; i: number }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((v) => !v);
  return (
    <Reveal delay={(i % 3) * 110} from="scale">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${f.title}. Press to ${flipped ? 'close' : 'read'} details`}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}
        className="group relative h-[380px] cursor-pointer outline-none [perspective:1200px] focus-visible:ring-2 focus-visible:ring-primary/60 rounded-3xl"
      >
        <div
          className="relative h-full w-full transition-transform duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d]"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Front */}
          <div className="absolute inset-0 flex flex-col rounded-3xl border border-white/60 bg-white/70 p-3 shadow-[0_10px_40px_-12px_rgba(122,18,32,.25)] backdrop-blur-xl transition-shadow duration-500 group-hover:shadow-[0_20px_60px_-10px_rgba(225,29,72,.45)] [backface-visibility:hidden]">
            <div className="h-44 shrink-0"><f.Art /></div>
            <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><f.icon className="h-4 w-4" /></span>
                <h3 className="text-[15px] font-bold leading-tight text-slate-900">{f.title}</h3>
              </div>
              <p className="text-[13px] leading-relaxed text-slate-500">{f.description}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <RotateCw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180" /> Tap to flip
              </span>
            </div>
          </div>
          {/* Back */}
          <div className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a070d] via-[#4d0d16] to-[#7a1220] p-7 text-white shadow-[0_20px_60px_-10px_rgba(225,29,72,.55)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-rose-500/40 blur-3xl" />
            <div className="relative">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur"><f.icon className="h-5 w-5" /></span>
              <h3 className="mb-3 text-lg font-bold leading-snug">{f.title}</h3>
              <p className="text-[13px] leading-relaxed text-white/80">{f.detail}</p>
            </div>
            <span className="relative mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-rose-200">
              <RotateCw className="h-3.5 w-3.5" /> Tap to flip back
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function IndustryCard({ it, i }: { it: (typeof industries)[number]; i: number }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((v) => !v);
  return (
    <Reveal delay={(i % 3) * 110} from="scale">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${it.label}. Press to ${flipped ? 'close' : 'read'} details`}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}
        className="group relative h-[360px] cursor-pointer outline-none [perspective:1200px] focus-visible:ring-2 focus-visible:ring-primary/60 rounded-3xl"
      >
        <div
          className="relative h-full w-full transition-transform duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d]"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          <div className="absolute inset-0 flex flex-col rounded-3xl border border-white/60 bg-white/70 p-3 shadow-[0_10px_40px_-12px_rgba(122,18,32,.25)] backdrop-blur-xl transition-shadow duration-500 group-hover:shadow-[0_20px_60px_-10px_rgba(225,29,72,.45)] [backface-visibility:hidden]">
            <div className="h-44 shrink-0"><it.Art /></div>
            <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><it.icon className="h-4 w-4" /></span>
                <h3 className="text-[15px] font-semibold leading-tight text-slate-900">{it.label}</h3>
              </div>
              <p className="text-[13px] leading-relaxed text-slate-500">{it.blurb}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <RotateCw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180" /> Tap to flip
              </span>
            </div>
          </div>
          <div className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a070d] via-[#4d0d16] to-[#7a1220] p-6 text-white shadow-[0_20px_60px_-10px_rgba(225,29,72,.55)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-rose-500/40 blur-3xl" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur"><it.icon className="h-[18px] w-[18px]" /></span>
                <h3 className="text-[15px] font-semibold leading-snug">{it.label}</h3>
              </div>
              <p className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-rose-200">What attackers send</p>
              <p className="mb-3 text-[12.5px] leading-relaxed text-white/80">{it.risks}</p>
              <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-rose-200">How we help</p>
              <ul className="space-y-1.5">
                {it.helps.map((h) => (
                  <li key={h} className="flex gap-2 text-[12.5px] leading-snug text-white/90"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" /> {h}</li>
                ))}
              </ul>
            </div>
            <span className="relative mt-auto inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-rose-200"><RotateCw className="h-3.5 w-3.5" /> Tap to flip back</span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function StepsInfographic() {
  const [ref, visible] = useInView<HTMLDivElement>(0.25);
  return (
    <div ref={ref} className="relative">
      {/* connector line that draws itself */}
      <div className="absolute left-[16.6%] right-[16.6%] top-[34px] hidden h-[3px] overflow-hidden rounded-full bg-primary/10 md:block">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary via-rose-500 to-primary"
          style={{ width: visible ? '100%' : '0%', transition: 'width 2.4s cubic-bezier(.65,0,.35,1) .3s' }}
        />
      </div>
      <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
        {steps.map((s, i) => (
          <Reveal key={s.step} delay={i * 220} from="up">
            <div className="relative flex flex-col items-center text-center">
              <span className="relative z-10 flex h-[70px] w-[70px] items-center justify-center rounded-full bg-gradient-to-br from-primary to-rose-600 text-xl font-bold text-white shadow-[0_8px_30px_-4px_rgba(225,29,72,.6)] ring-8 ring-white">
                <span className="absolute inset-0 rounded-full bg-primary/40" style={{ animation: visible ? `lp-pulse 2.4s ${i * 0.5}s ease-out infinite` : 'none' }} />
                <span className="relative">{s.step}</span>
              </span>
              <div className="mt-6 w-full rounded-3xl border border-white/70 bg-white/70 p-5 shadow-[0_10px_40px_-14px_rgba(122,18,32,.3)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_-12px_rgba(225,29,72,.4)]">
                <div className="h-36 rounded-2xl bg-gradient-to-br from-rose-50 to-white"><s.Art active={visible} /></div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mx-auto mt-1.5 max-w-[16rem] text-sm leading-relaxed text-slate-500">{s.desc}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {s.chips.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      <Check className="h-3 w-3" /> {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export default function LandingClient() {
  const [scrolled, setScrolled] = useState(false);
  const [openThreat, setOpenThreat] = useState<Threat | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [parallax, setParallax] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setParallax(y);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden scroll-smooth">
      {/* Nav: floating glass bar */}
      <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-6 pt-3 transition-all duration-500">
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl border px-3 sm:px-5 transition-all duration-500 ${
            scrolled
              ? 'h-[72px] border-white/70 bg-white/75 shadow-[0_10px_40px_-12px_rgba(122,18,32,.3)] backdrop-blur-2xl'
              : 'h-[88px] border-transparent bg-white/30 backdrop-blur-md'
          }`}
        >
          <Link href="/" className="flex items-center gap-3.5" aria-label="Workmate Shield home">
            <Image
              src="/workmate-shield-logo-lg.png"
              alt="Workmate Shield"
              width={160}
              height={160}
              priority
              className={`rounded-full shadow-[0_6px_24px_-4px_rgba(122,18,32,.55)] ring-2 ring-white transition-all duration-500 ${scrolled ? 'h-[54px] w-[54px]' : 'h-[68px] w-[68px]'}`}
            />
            <span className="leading-tight">
              <span className="block text-[17px] font-bold tracking-wide text-slate-900">
                WORKMATE <span className="text-primary">SHIELD</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Security awareness platform</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) => (
              <a key={l.label} href={l.href} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-primary/5 hover:text-primary">
                {l.label}
              </a>
            ))}
            <Link href="/auth/login" className="ml-2 rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:text-primary">
              Sign In
            </Link>
            <Link
              href="/register"
              className="group relative overflow-hidden rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
            >
              <span className="relative z-10">Get Started</span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </Link>
          </nav>

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-primary/5 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/70 bg-white/90 p-3 shadow-2xl backdrop-blur-2xl md:hidden animate-[fadeInUp_0.25s_ease-out]">
            {navLinks.map((l) => (
              <a key={l.label} href={l.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-primary/5">
                {l.label}
              </a>
            ))}
            <Link href="/auth/login" className="block rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-primary/5">Sign In</Link>
            <Link href="/register" className="mt-1 block rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground">Get Started</Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <DotGrid />
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl animate-[floatSlow_12s_ease-in-out_infinite]" style={{ transform: `translateY(${parallax * 0.15}px)` }} />
        <div className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-rose-300/20 blur-3xl animate-[floatSlow_15s_ease-in-out_infinite_1s]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-36 pb-12 md:pt-44 md:pb-16 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 border border-primary/15 px-3 py-1 rounded-full mb-6 animate-[fadeInUp_0.6s_ease-out]">
              <Sparkles className="h-3.5 w-3.5" /> Phishing &amp; QR-code attack simulation
            </span>
            <h1 className="text-4xl md:text-[2.75rem] font-semibold tracking-tight leading-[1.15] mb-6 text-slate-900 animate-[fadeInUp_0.7s_ease-out_0.1s_both]">
              Your next breach is one click away.{' '}
              <span className="text-brand-gradient">Make sure it isn&apos;t.</span>
            </h1>
            <p className="text-base md:text-[17px] text-slate-600 leading-relaxed mb-8 max-w-xl animate-[fadeInUp_0.7s_ease-out_0.2s_both]">
              From inbox lures to QR codes on a poster, attackers only need one employee to slip once.
              Workmate Shield simulates the attacks your people will really face, shows you exactly who
              is exposed, and trains them on the spot, so the breach never happens to you.
            </p>
            <div className="flex flex-wrap items-center gap-4 animate-[fadeInUp_0.7s_ease-out_0.3s_both]">
              <Link
                href="/register"
                className="group relative overflow-hidden inline-flex items-center gap-2 text-sm font-bold px-7 py-4 rounded-xl bg-primary text-primary-foreground shadow-xl shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Get Started <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              </Link>
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" /> For internal, authorized security-awareness use only
              </span>
            </div>
          </div>

          <Reveal delay={150} from="right">
            <div className="relative mx-auto max-w-md md:max-w-none animate-[floatSlow_8s_ease-in-out_infinite]">
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/25 to-rose-400/10 rounded-3xl blur-2xl" />
              <div className="relative rounded-2xl border border-slate-200 shadow-2xl shadow-primary/10 bg-white overflow-hidden rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
                  <span className="ml-3 text-[11px] text-slate-400 font-medium">Inbox: Simulated Campaign</span>
                </div>
                <video autoPlay muted loop playsInline className="w-full h-auto block" src="/videos/phishing-inbox.mp4" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Industries served */}
      <section id="industries" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-rose-50/40 to-white">
        <div className="pointer-events-none absolute -left-20 top-10 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-rose-300/20 blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-6 py-8">
          <div className="mx-auto mb-7 max-w-4xl text-center">
            <Reveal><span className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.18em] text-primary"><Landmark className="h-4 w-4" /> Industries we serve</span></Reveal>
            <SplitHeading text="Built for the way your industry gets attacked" highlight={['your', 'industry']} className="mb-3 text-2xl font-semibold leading-[1.2] tracking-tight text-slate-900 sm:text-3xl md:whitespace-nowrap md:text-4xl" />
            <Reveal delay={200}><p className="text-base text-slate-500">Every sector faces different lures. Tap a card to see what attackers send and how Workmate Shield prepares your team.</p></Reveal>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((it, i) => <IndustryCard key={it.label} it={it} i={i} />)}
          </div>
        </div>
      </section>

      {/* The risk */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-rose-50/40 to-white">
        <div className="pointer-events-none absolute top-10 right-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-[floatSlow_14s_ease-in-out_infinite]" />
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-14 grid md:grid-cols-2 gap-10 items-center">
          <Reveal from="left">
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/30 to-rose-400/10 blur-2xl" />
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/60 shadow-2xl bg-black">
                <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover opacity-90" src="/videos/threat-terminal.mp4" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white text-xs font-semibold bg-white/15 border border-white/20 backdrop-blur-md px-3.5 py-2 rounded-full">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-rose-400" /></span>
                  <TriangleAlert className="h-3.5 w-3.5 text-rose-300" /> Live threat simulation
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal><span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.18em] text-primary"><TriangleAlert className="h-4 w-4" /> The risk</span></Reveal>
            <SplitHeading text="One click is all it takes." highlight={['all', 'it', 'takes.']} className="mb-5 text-3xl font-semibold leading-[1.2] tracking-tight text-slate-900 md:text-4xl" />
            <Reveal delay={150}>
              <p className="mb-9 text-base leading-relaxed text-slate-600">
                Phishing, in every form, is still how most breaches begin: stolen logins, hijacked payments,
                ransomware. Most companies only learn how exposed they are after the damage is done.
                Workmate Shield lets you find out first, safely, and fix it before it costs you.
              </p>
            </Reveal>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={250 + i * 120} from="scale">
                  <div className="h-full rounded-2xl border border-white/70 bg-white/70 p-4 shadow-[0_10px_30px_-12px_rgba(122,18,32,.3)] backdrop-blur-xl">
                    <div className="mb-1.5 text-3xl font-semibold text-brand-gradient">
                      <CountUp prefix={s.prefix} value={s.value} suffix={s.suffix} />
                    </div>
                    <div className="text-xs leading-snug text-slate-500">{s.label}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Threat landscape */}
      <section id="threats" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-rose-50/50 to-white">
        <div className="pointer-events-none absolute right-0 top-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-6 py-14">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <Reveal><span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.18em] text-primary"><Crosshair className="h-4 w-4" /> Threat landscape</span></Reveal>
            <SplitHeading text="Attackers don't use just one door. Neither should your defense." highlight={['one', 'door.']} className="mb-4 text-3xl font-semibold leading-[1.2] tracking-tight text-slate-900 md:text-4xl" />
            <Reveal delay={200}>
              <p className="text-base text-slate-500">Every one of these is used against companies like yours today. Your employees meet them on email, on their phones, in chats and in the physical world. If they have not practised spotting them, you are relying on luck.</p>
            </Reveal>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {THREATS.map((t, i) => (
              <Reveal key={t.id} delay={(i % 4) * 90} from="scale">
                <button
                  type="button"
                  onClick={() => setOpenThreat(t)}
                  className="group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/70 p-3 text-left shadow-[0_10px_30px_-14px_rgba(122,18,32,.3)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_55px_-10px_rgba(225,29,72,.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <div className="relative h-36 shrink-0 transition-transform duration-500 group-hover:scale-[1.02]">
                    <ThreatArt id={t.id} />
                    {t.live && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live simulation
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col px-2 pb-1 pt-3.5">
                    <h3 className="mb-1.5 flex items-center gap-2 text-[15px] font-semibold text-slate-900">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><t.icon className="h-4 w-4" /></span>
                      {t.title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-slate-500">{t.text}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-primary">
                      Tap to know more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={i * 120}>
                <div className="flex h-full gap-3 rounded-2xl border border-primary/10 bg-white/70 p-5 backdrop-blur-xl">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"><Check className="h-3.5 w-3.5" /></span>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">{r.title}</h4>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{r.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative scroll-mt-24 overflow-hidden bg-white">
        <div className="pointer-events-none absolute left-0 top-40 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-6 py-14">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <Reveal><span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-primary"><ShieldCheck className="h-3.5 w-3.5" /> Platform</span></Reveal>
            <SplitHeading text="Everything you need to run a real program" highlight={['real', 'program']} className="mb-5 text-3xl font-semibold leading-[1.2] tracking-tight text-slate-900 md:text-4xl" />
            <Reveal delay={200}>
              <p className="text-base text-slate-500 md:text-lg">Not just an email blaster. A complete awareness lifecycle, from the first simulation to the final report.</p>
            </Reveal>
            <Reveal delay={300}><div className="mx-auto mt-6 h-1.5 w-24 rounded-full bg-gradient-to-r from-primary to-rose-500" /></Reveal>
          </div>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => <FlipCard key={f.title} f={f} i={i} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-rose-50/50 to-white">
        <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 rounded-full bg-rose-300/20 blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-6 py-14">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <Reveal><span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.18em] text-primary"><Sparkles className="h-4 w-4" /> How it works</span></Reveal>
            <SplitHeading text="Up and running in three steps" highlight={['three', 'steps']} className="text-3xl font-semibold leading-[1.2] tracking-tight text-slate-900 md:text-4xl" />
          </div>
          <StepsInfographic />
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-14 pt-4 sm:px-6">
        <Reveal from="scale">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2a070d] via-[#5c0f18] to-[#9b1426] text-white shadow-[0_30px_80px_-20px_rgba(122,18,32,.7)]">
            <DotGrid dotColor="rgba(255,255,255,0.35)" />
            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-rose-500/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-primary/60 blur-3xl" />
            <div className="relative z-10 grid items-center gap-10 px-8 py-14 md:grid-cols-[1.4fr_1fr] md:px-14 md:py-12">
              <div>
                <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur"><ShieldCheck className="h-3.5 w-3.5" /> Don&apos;t wait for a real attack</span>
                <h2 className="mb-4 text-2xl font-semibold leading-snug tracking-tight md:text-3xl">
                  Every day untrained is a day you&apos;re exposed. Fix it today.
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-white/75">Launch your first simulation in minutes. See who would click, train them instantly, and show leadership the risk going down.</p>
              </div>
              <div className="flex flex-col gap-3 md:items-end">
                <Link
                  href="/register"
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-white px-7 py-4 text-sm font-bold text-[#7a1220] shadow-xl shadow-black/30 transition-transform hover:scale-105 active:scale-95 md:w-auto"
                >
                  <span className="relative z-10 flex items-center gap-2">Get Started <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-black/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                </Link>
                <Link href="/auth/login" className="inline-flex w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-7 py-4 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/20 md:w-auto">
                  Sign In to Console
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="relative overflow-hidden border-t border-rose-100 bg-gradient-to-b from-rose-50/70 via-white to-rose-50/60 text-slate-800">
        <div className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-rose-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-6">
          <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div>
              <Link href="/" className="inline-flex items-center gap-3.5">
                <Image src="/workmate-shield-logo-lg.png" alt="Workmate Shield" width={120} height={120} className="h-16 w-16 rounded-full ring-2 ring-white shadow-[0_6px_28px_-4px_rgba(122,18,32,.55)]" />
                <span className="text-lg font-bold tracking-wide text-slate-900">WORKMATE <span className="text-primary">SHIELD</span></span>
              </Link>
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-500">
                Authorized phishing simulations, live click tracking and risk analytics that turn your people into your strongest defense.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-primary shadow-sm backdrop-blur">
                <Lock className="h-3 w-3" /> Internal, authorized security-awareness use only
              </p>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-primary">Product</h4>
              <ul className="space-y-3 text-sm text-slate-600">
                <li><a href="#threats" className="transition-colors hover:text-primary">Threats</a></li>
                <li><a href="#features" className="transition-colors hover:text-primary">Features</a></li>
                <li><a href="#how" className="transition-colors hover:text-primary">How it works</a></li>
                <li><Link href="/blog" className="transition-colors hover:text-primary">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-primary">Account</h4>
              <ul className="space-y-3 text-sm text-slate-600">
                <li><Link href="/auth/login" className="transition-colors hover:text-primary">Sign In</Link></li>
                <li><Link href="/register" className="transition-colors hover:text-primary">Get Started</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-primary">Legal</h4>
              <ul className="space-y-3 text-sm text-slate-600">
                <li><Link href="/privacy" className="transition-colors hover:text-primary">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-rose-100 pt-6 text-xs text-slate-500 sm:flex-row">
            <span>© 2026 Workmate Shield. All rights reserved.</span>
            <span className="font-semibold tracking-wide text-primary">Intelligence that shields.</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-white/80 px-3.5 py-1.5 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
            >
              Back to top <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>

      <LandingChat />

      {openThreat && <ThreatModal threat={openThreat} onClose={() => setOpenThreat(null)} />}

      <style jsx global>{`
        html { scroll-behavior: smooth; }
        .text-brand-gradient {
          background: linear-gradient(90deg, #7a1220, #e11d48, #7a1220);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: shimmer 5s linear infinite;
        }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes floatSlow { 0%, 100% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-14px) translateX(6px); } }
        @keyframes shimmer { to { background-position: 200% center; } }
        @keyframes lp-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes lp-pulse { 0% { opacity: .7; transform: scale(1); } 100% { opacity: 0; transform: scale(1.7); } }
        @keyframes lp-slide-in { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: none; } }
        @keyframes lp-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes lp-draw { from { stroke-dashoffset: 200; } to { stroke-dashoffset: 0; } }
        @keyframes lp-pop { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: scale(1); } }
        @keyframes lp-spin { to { transform: rotate(360deg); } }
        @keyframes lp-dash { to { stroke-dashoffset: -18; } }
        @keyframes lp-drive { from { transform: translateX(-14px); } to { transform: translateX(22px); } }
        @keyframes lp-ecg { from { stroke-dashoffset: 400; } to { stroke-dashoffset: 0; } }
        @keyframes lp-beat { 0%, 100% { transform: scale(1); } 20% { transform: scale(1.25); } 40% { transform: scale(1); } }
        @keyframes lp-coin { 0%, 100% { transform: translateY(0) rotateY(0); } 50% { transform: translateY(-6px) rotateY(180deg); } }
        @keyframes lp-type { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes lp-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes lp-modal-in { from { opacity: 0; transform: translateY(40px) scale(.92); filter: blur(10px); } to { opacity: 1; transform: none; filter: blur(0); } }
        @keyframes lp-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes lp-scan { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(82px); } }
        @keyframes lp-hook { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(8deg); } }
        @keyframes lp-ring { 0% { opacity: .8; transform: scale(1); } 100% { opacity: 0; transform: scale(2.4); } }
        @keyframes lp-shake { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-10deg); } 75% { transform: rotate(10deg); } }
        @keyframes lp-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        @keyframes lp-clone { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(38px, 8px); } }
        @keyframes lp-fly { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(8px, -8px); } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
      `}</style>
    </div>
  );
}
