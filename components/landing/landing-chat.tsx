'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, Send, MessageCircle, ArrowRight } from 'lucide-react';

const WHATSAPP_NUMBER = '918527381783';
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

const waLink = (topic: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Workmate Shield team, I was on your website and I'd like to know more${topic ? ` about: ${topic}` : ''}.`
  )}`;

/* ------------------------------- the robot ------------------------------- */

export function SupportBot({ size = 64, talking = false }: { size?: number; talking?: boolean }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true" className="drop-shadow-[0_6px_14px_rgba(122,18,32,.45)]">
      <defs>
        <linearGradient id="bot-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffe4e6" />
        </linearGradient>
        <linearGradient id="bot-band" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a1220" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
      </defs>
      {/* antenna */}
      <line x1="40" y1="8" x2="40" y2="16" stroke="#7a1220" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="7" r="3.5" fill="#e11d48" style={{ animation: 'lc-blink 1.8s ease-in-out infinite' }} />
      {/* head */}
      <rect x="15" y="16" width="50" height="44" rx="16" fill="url(#bot-body)" stroke="#7a1220" strokeWidth="2.5" />
      {/* face screen */}
      <rect x="22" y="26" width="36" height="24" rx="10" fill="#2a070d" />
      <g style={{ transformOrigin: '40px 37px', animation: 'lc-eyes 4s ease-in-out infinite' }}>
        <circle cx="32" cy="37" r="3.4" fill="#fb7185" />
        <circle cx="48" cy="37" r="3.4" fill="#fb7185" />
      </g>
      {talking ? (
        <ellipse cx="40" cy="45" rx="4" ry="2.6" fill="#fb7185" style={{ animation: 'lc-talk .35s ease-in-out infinite alternate', transformOrigin: '40px 45px' }} />
      ) : (
        <path d="M34 44.5 q6 4 12 0" fill="none" stroke="#fb7185" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {/* headphones */}
      <path d="M13 40 C 10 10, 70 10, 67 40" fill="none" stroke="url(#bot-band)" strokeWidth="5" strokeLinecap="round" />
      <rect x="6" y="34" width="12" height="20" rx="6" fill="url(#bot-band)" />
      <rect x="62" y="34" width="12" height="20" rx="6" fill="url(#bot-band)" />
      <rect x="9" y="38" width="4" height="12" rx="2" fill="#fff" opacity=".35" />
      <rect x="67" y="38" width="4" height="12" rx="2" fill="#fff" opacity=".35" />
      {/* mic */}
      <path d="M68 52 q4 12 -14 10" fill="none" stroke="#7a1220" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="53" cy="62" r="3" fill="#e11d48" />
    </svg>
  );
}

/* ------------------------------- the answers ------------------------------ */

interface Answer { text: string[]; topic: string; cta?: boolean; chips?: string[] }

const TOPICS: { id: string; chip: string; words: string[]; answer: Answer }[] = [
  {
    id: 'what', chip: 'What is Workmate Shield?',
    words: ['what is', 'about', 'platform', 'product', 'how does', 'kya hai', 'explain'],
    answer: {
      topic: 'what Workmate Shield does',
      text: [
        'Workmate Shield is a phishing-simulation and security-awareness platform. It sends your team safe, realistic fake attacks, shows you exactly who clicks, and trains them on the spot.',
        'You get live click tracking, department risk analytics and one-click compliance reports.',
      ],
      chips: ['QR code phishing', 'Which attacks can you test?', 'Book a demo'],
    },
  },
  {
    id: 'qr', chip: 'QR code phishing',
    words: ['qr', 'quishing', 'scan', 'barcode'],
    answer: {
      topic: 'QR code phishing simulations',
      text: [
        "QR phishing (quishing) is when an attacker hides a malicious link inside a QR code on a poster, parcel slip or email. One scan on a personal phone skips every corporate filter.",
        'We let you test your team with ready-made QR templates for healthcare, finance, logistics, education and more. The code is scannable and tappable, and every scan is tracked.',
      ],
      chips: ['Which attacks can you test?', 'Book a demo'],
    },
  },
  {
    id: 'attacks', chip: 'Which attacks can you test?',
    words: ['attack', 'types', 'email', 'whatsapp', 'sms', 'vishing', 'smishing', 'spear', 'whaling', 'which', 'kinds'],
    answer: {
      topic: 'the attack types you can simulate',
      text: [
        'Today you can run email phishing, QR code phishing, WhatsApp messages and credential-page simulations, with full tracking on each.',
        "Our Threat landscape section on this page explains all 12 common attack types in detail. Tap any card to read how dangerous it is.",
      ],
      chips: ['What is Workmate Shield?', 'How much does it cost?', 'Book a demo'],
    },
  },
  {
    id: 'price', chip: 'How much does it cost?',
    words: ['price', 'pricing', 'cost', 'plan', 'plans', 'quote', 'charge', 'fees', 'kitna', 'paisa', 'rate'],
    answer: {
      topic: 'pricing',
      cta: true,
      text: [
        "Pricing depends on the size of your team and what you want to run, so I don't want to guess a number for you.",
        'Our team will share an exact quote in a quick WhatsApp chat.',
      ],
    },
  },
  {
    id: 'demo', chip: 'Book a demo',
    words: ['demo', 'trial', 'try', 'see it', 'walkthrough', 'call', 'meeting', 'contact', 'talk', 'human', 'sales', 'buy', 'purchase', 'start', 'whatsapp', 'number', 'baat'],
    answer: {
      topic: 'a demo of Workmate Shield',
      cta: true,
      text: ["Great choice! The fastest way is a quick chat with our team, who can show you the platform live and answer anything specific to your company."],
    },
  },
  {
    id: 'safe', chip: 'Is it safe to use?',
    words: ['safe', 'secure', 'security', 'privacy', 'data', 'password', 'credential', 'legal', 'authorized'],
    answer: {
      topic: 'security and data handling',
      text: [
        "Yes. Simulations are authorized and for internal awareness only. Our landing pages never collect or store passwords. We only record the click, scan or submit signal.",
      ],
      chips: ['How much does it cost?', 'Book a demo'],
    },
  },
  {
    id: 'report', chip: 'Reports & analytics',
    words: ['report', 'reports', 'analytics', 'dashboard', 'track', 'tracking', 'audit', 'compliance', 'pdf'],
    answer: {
      topic: 'reports and analytics',
      text: [
        'You see opens, clicks and scans live, a vigilance score, and which departments are most at risk. One click exports a branded PDF or CSV for auditors and leadership.',
      ],
      chips: ['Is it safe to use?', 'Book a demo'],
    },
  },
];

const STARTER = ['What is Workmate Shield?', 'QR code phishing', 'Which attacks can you test?', 'How much does it cost?', 'Book a demo'];

function reply(input: string): { id: string; answer: Answer } | null {
  const q = input.toLowerCase();
  for (const t of TOPICS) if (t.chip.toLowerCase() === q) return { id: t.id, answer: t.answer };
  let best: { id: string; answer: Answer; score: number } | null = null;
  for (const t of TOPICS) {
    let score = 0;
    for (const w of t.words) if (q.includes(w)) score += w.includes(' ') ? 2 : 1;
    if (score > 0 && (!best || score > best.score)) best = { id: t.id, answer: t.answer, score };
  }
  return best;
}

/* -------------------------------- the widget ------------------------------ */

interface Msg { id: number; role: 'user' | 'bot'; text: string }

export function LandingChat() {
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chips, setChips] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const [cta, setCta] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState(0);
  const idRef = useRef(1);
  const runRef = useRef(0);
  const started = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastTopic = useRef('');

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, typing, chips, cta, open]);

  useEffect(() => {
    const t = window.setTimeout(() => setNudge(true), 4000);
    const h = window.setTimeout(() => setNudge(false), 14000);
    return () => { window.clearTimeout(t); window.clearTimeout(h); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const say = async (texts: string[], nextChips: string[] = [], showCta?: string) => {
    const run = ++runRef.current;
    setChips([]);
    setCta(null);
    for (let i = 0; i < texts.length; i++) {
      setTyping(true);
      await wait(Math.min(600 + texts[i].length * 8, 1500));
      if (runRef.current !== run) return;
      setTyping(false);
      setMsgs((p) => [...p, { id: idRef.current++, role: 'bot', text: texts[i] }]);
      await wait(150);
    }
    if (runRef.current !== run) return;
    if (showCta !== undefined) setCta(showCta);
    setChips(nextChips);
  };

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    runRef.current++;
    setTyping(false);
    setMsgs((p) => [...p, { id: idRef.current++, role: 'user', text: t }]);
    setInput('');
    const nextTurns = turns + 1;
    setTurns(nextTurns);

    if (/^(hi+|hello+|hey+|namaste|hola)\b/i.test(t) && t.split(' ').length <= 3) {
      void say(['Hello! 👋 Happy to help. What would you like to know?'], STARTER);
      return;
    }
    const hit = reply(t);
    if (hit) {
      lastTopic.current = hit.answer.topic;
      // After a couple of answers, always offer WhatsApp so the lead is never lost.
      const showCta = hit.answer.cta || nextTurns >= 2 ? hit.answer.topic : undefined;
      void say(hit.answer.text, hit.answer.chips || ['Book a demo', 'How much does it cost?'], showCta);
    } else {
      lastTopic.current = t.slice(0, 120);
      void say(
        ["Good question! Our team can answer that best, and it only takes a minute on WhatsApp. Tap below and we'll pick it up from there."],
        STARTER,
        t.slice(0, 120)
      );
    }
  };

  const openChat = () => {
    setOpen(true);
    setNudge(false);
    if (!started.current) {
      started.current = true;
      void say(
        ["Hi there! 👋 I'm Shieldy, the Workmate Shield assistant.", 'Ask me anything about phishing simulations, or pick a topic below.'],
        STARTER
      );
    }
  };

  return (
    <>
      {!open && (
        <div className="fixed bottom-5 right-5 z-[55] flex items-end gap-3">
          {nudge && (
            <button
              type="button"
              onClick={openChat}
              className="mb-3 max-w-[230px] rounded-2xl rounded-br-sm border border-rose-100 bg-white px-4 py-2.5 text-left text-xs font-medium leading-snug text-slate-700 shadow-xl"
              style={{ animation: 'lc-pop .45s cubic-bezier(.34,1.56,.64,1)' }}
            >
              Questions? <b className="text-primary">Chat with us</b>, we usually reply in seconds. 🎧
            </button>
          )}
          <button
            onClick={openChat}
            aria-label="Chat with Shieldy, the Workmate Shield assistant"
            className="relative flex h-[84px] w-[84px] items-center justify-center rounded-full bg-gradient-to-br from-white to-rose-50 shadow-[0_14px_40px_-8px_rgba(122,18,32,.55)] ring-1 ring-rose-100 transition-transform hover:scale-110 active:scale-95"
            style={{ animation: 'lc-float 3.2s ease-in-out infinite' }}
          >
            <span className="absolute inset-0 rounded-full bg-primary/30" style={{ animation: 'lc-ring 2.6s ease-out infinite' }} />
            <SupportBot size={70} />
            <span className="absolute right-1 top-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
          </button>
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Chat with Shieldy"
          className="fixed bottom-5 right-5 z-[55] flex h-[600px] max-h-[88vh] w-[380px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-[0_30px_80px_-20px_rgba(122,18,32,.5)] max-sm:bottom-3 max-sm:right-3"
          style={{ animation: 'lc-panel .4s cubic-bezier(.22,1,.36,1)' }}
        >
          <div className="relative flex shrink-0 items-center justify-between overflow-hidden bg-gradient-to-br from-[#4d0d16] via-primary to-[#b4172a] px-4 py-3 text-white">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-rose-300/30 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md"><SupportBot size={44} talking={typing} /></span>
              <div className="leading-tight">
                <div className="text-[15px] font-bold">Shieldy</div>
                <div className="flex items-center gap-1.5 text-[11px] opacity-90"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online · Workmate Shield assistant</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"><X className="h-5 w-5" /></button>
          </div>

          <div ref={scrollRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-rose-50/60 to-slate-50 px-3.5 py-4">
            {msgs.map((m) => (
              <div key={m.id} className={`flex items-end gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`} style={{ animation: 'lc-msg .35s cubic-bezier(.22,1,.36,1)' }}>
                {m.role === 'bot' && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow ring-1 ring-rose-100"><SupportBot size={24} /></span>}
                <div className={`max-w-[84%] px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${m.role === 'user' ? 'rounded-2xl rounded-br-sm bg-gradient-to-br from-primary to-[#b4172a] text-white' : 'rounded-2xl rounded-bl-sm border border-slate-200 bg-white text-slate-700'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex items-end gap-2" aria-label="Shieldy is typing">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow ring-1 ring-rose-100"><SupportBot size={24} talking /></span>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-slate-400" style={{ animation: `lc-dot 1.1s ${i * 0.16}s ease-in-out infinite` }} />)}
                </div>
              </div>
            )}
            {!typing && cta !== null && (
              <div className="pl-9" style={{ animation: 'lc-msg .4s both' }}>
                <a
                  href={waLink(cta)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3 text-white shadow-lg shadow-emerald-500/30 transition-transform hover:scale-[1.02]"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageCircle className="h-6 w-6" />
                    <span className="leading-tight"><span className="block text-sm font-bold">Continue on WhatsApp</span><span className="block text-[11px] opacity-90">Talk to our team now</span></span>
                  </span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            )}
            {!typing && chips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pl-9 pt-1" style={{ animation: 'lc-msg .4s .1s both' }}>
                {chips.map((c) => (
                  <button key={c} onClick={() => ask(c)} className="rounded-full border border-primary/30 bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-white">{c}</button>
                ))}
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-slate-100 bg-white">
            <a href={waLink(lastTopic.current)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-emerald-50 px-3 py-2 text-[12px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100">
              <MessageCircle className="h-4 w-4" /> Prefer to talk to a person? Chat on WhatsApp
            </a>
            <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-center gap-2 p-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question…"
                aria-label="Type your question for Shieldy"
                maxLength={200}
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13px] outline-none transition-colors focus:border-primary focus:bg-white"
              />
              <button type="submit" disabled={!input.trim()} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-md transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"><Send className="h-4 w-4" /></button>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes lc-dot { 0%, 60%, 100% { transform: translateY(0); opacity: .4; } 30% { transform: translateY(-5px); opacity: 1; } }
        @keyframes lc-msg { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
        @keyframes lc-panel { from { opacity: 0; transform: translateY(24px) scale(.94); } to { opacity: 1; transform: none; } }
        @keyframes lc-pop { from { opacity: 0; transform: scale(.85); } to { opacity: 1; transform: scale(1); } }
        @keyframes lc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes lc-ring { 0% { opacity: .55; transform: scale(1); } 100% { opacity: 0; transform: scale(1.55); } }
        @keyframes lc-blink { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
        @keyframes lc-eyes { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
        @keyframes lc-talk { from { transform: scaleY(.5); } to { transform: scaleY(1.2); } }
      `}</style>
    </>
  );
}
