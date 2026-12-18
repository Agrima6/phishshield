'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Send, Mail, MessageCircle, ArrowRight, Lightbulb, ZoomIn } from 'lucide-react';
import {
  GUIDES, GUIDE_BY_ID, STARTER_CHIPS, SUPPORT_EMAILS, WHATSAPP_NUMBER, WHATSAPP_DISPLAY,
  understand, type Guide, type GuideStep,
} from '@/lib/winnie-kb';
import { api } from '@/lib/api';

/* ------------------------------- message model ----------------------------- */

type Block =
  | { type: 'text'; text: string }
  | { type: 'steps'; steps: GuideStep[] }
  | { type: 'tip'; text: string }
  | { type: 'funnel' }
  | { type: 'mine'; rows: { name: string; sent: number; clicked: number }[]; vigilance: number }
  | { type: 'contact' };

interface Msg {
  id: number;
  role: 'user' | 'bot';
  block: Block;
}

interface Chip {
  label: string;
  run: () => void;
}

const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}`;
const mailtoFor = (address: string) => `mailto:${address}?subject=${encodeURIComponent('Workmate Shield support request')}`;
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/* --------------------------------- avatar ---------------------------------- */

function ShieldyAvatar({ size = 36, glow = false }: { size?: number; glow?: boolean }) {
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 via-primary to-[#4d0d16] ring-2 ring-white/70"
      style={{ width: size, height: size, boxShadow: glow ? '0 0 22px rgba(225,29,72,.55)' : undefined }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" width={size * 0.72} height={size * 0.72}>
        <circle cx="14" cy="17" r="2.6" fill="#fff" />
        <circle cx="26" cy="17" r="2.6" fill="#fff" />
        <path d="M12.5 24 q7.5 8 15 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M6 14 q14 -14 28 0" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/* --------------------------------- widgets --------------------------------- */

function TypingDots() {
  return (
    <div className="flex items-end gap-2" aria-label="Shieldy is typing">
      <ShieldyAvatar size={26} />
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 rounded-full bg-slate-400" style={{ animation: `wn-dot 1.1s ${i * 0.16}s ease-in-out infinite` }} />
        ))}
      </div>
    </div>
  );
}

function FunnelChart() {
  const rows = [
    { label: 'Sent', v: 100, c: 'bg-slate-400' },
    { label: 'Opened', v: 62, c: 'bg-amber-400' },
    { label: 'Clicked', v: 18, c: 'bg-rose-500' },
  ];
  return (
    <div className="w-full">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Example of 100 people</div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={r.label} className="flex items-center gap-2">
            <span className="w-14 text-[11px] font-medium text-slate-500">{r.label}</span>
            <div className="h-5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${r.c}`} style={{ width: `${r.v}%`, transformOrigin: 'left', animation: `wn-bar .8s ${0.2 + i * 0.2}s both cubic-bezier(.22,1,.36,1)` }} />
            </div>
            <span className="w-8 text-right text-[11px] font-bold text-slate-700">{r.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MineChart({ rows, vigilance }: { rows: { name: string; sent: number; clicked: number }[]; vigilance: number }) {
  const tone = vigilance >= 80 ? 'text-emerald-600' : vigilance >= 60 ? 'text-amber-600' : 'text-rose-600';
  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Vigilance score</span>
        <span className={`text-xl font-bold ${tone}`}>{vigilance}</span>
      </div>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Click rate by campaign</div>
      <div className="space-y-2">
        {rows.map((r, i) => {
          const pct = r.sent ? Math.round((r.clicked / r.sent) * 100) : 0;
          return (
            <div key={r.name + i}>
              <div className="mb-0.5 flex justify-between text-[11px] text-slate-600">
                <span className="truncate pr-2">{r.name}</span>
                <span className="font-bold">{pct}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-primary" style={{ width: `${Math.max(pct, 2)}%`, transformOrigin: 'left', animation: `wn-bar .8s ${0.15 + i * 0.12}s both cubic-bezier(.22,1,.36,1)` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- widget ---------------------------------- */

export function ChatbotWidget() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [chips, setChips] = useState<Chip[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [zoom, setZoom] = useState<string | null>(null);
  const idRef = useRef(1);
  const runRef = useRef(0); // cancels an in-flight reply if the user sends something new
  const startedRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const userName = useCallback(() => {
    try {
      const n = (localStorage.getItem('phish_display_name') || '').trim();
      return n && !n.includes('@') ? n.split(' ')[0] : '';
    } catch { return ''; }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, chips, open]);

  // A small hello bubble next to the launcher, once per session.
  useEffect(() => {
    try { if (sessionStorage.getItem('winnie_nudged')) return; } catch { /* ignore */ }
    const t = window.setTimeout(() => { setNudge(true); try { sessionStorage.setItem('winnie_nudged', '1'); } catch { /* ignore */ } }, 2500);
    const h = window.setTimeout(() => setNudge(false), 11000);
    return () => { window.clearTimeout(t); window.clearTimeout(h); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (zoom) setZoom(null); else setOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, zoom]);

  const push = (role: 'user' | 'bot', block: Block) => {
    setMessages((prev) => [...prev, { id: idRef.current++, role, block }]);
  };

  // Plays a reply like a person typing: dots, a short pause scaled to the
  // message length, then the bubble. Replaced cleanly if the user interrupts.
  const speak = useCallback(async (blocks: Block[], next: Chip[] = []) => {
    const run = ++runRef.current;
    setChips([]);
    for (let i = 0; i < blocks.length; i++) {
      if (runRef.current !== run) return;
      setTyping(true);
      const b = blocks[i];
      const len = b.type === 'text' || b.type === 'tip' ? b.text.length : 70;
      const delay = i === 0 ? Math.min(650 + len * 8, 1300) : Math.min(550 + len * 9, 1500);
      await wait(delay);
      if (runRef.current !== run) return;
      setTyping(false);
      push('bot', b);
      await wait(180);
    }
    if (runRef.current === run) setChips(next);
  }, []);

  const guideChips = useCallback((ids: string[]): Chip[] =>
    ids.map((id) => GUIDE_BY_ID[id]).filter(Boolean).map((g) => ({ label: g.chip, run: () => ask(g.chip, { guide: g }) })),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  const rootChips = useCallback((): Chip[] => guideChips(STARTER_CHIPS), [guideChips]);

  const logInquiry = (message: string) => {
    let name = userName() || 'Dashboard user';
    let email = '';
    try { const u = localStorage.getItem('phish_username') || ''; if (u.includes('@')) email = u; } catch { /* ignore */ }
    api.chatbot.sendInquiry({ name, email, message }).catch(() => { /* best effort */ });
  };

  const humanChips = (): Chip[] => [{ label: 'Back to help topics', run: () => ask('Back to help topics', { root: true }) }];

  const explainGuide = (g: Guide): { blocks: Block[]; chips: Chip[] } => {
    const blocks: Block[] = [{ type: 'text', text: g.intro }];
    if (g.chart === 'funnel') blocks.push({ type: 'funnel' });
    if (g.steps?.length) blocks.push({ type: 'steps', steps: g.steps });
    if (g.tip) blocks.push({ type: 'tip', text: g.tip });
    const chips = guideChips(g.follow || []);
    if (g.chart === 'mine') chips.unshift({ label: 'How am I doing?', run: () => ask('How am I doing?', { mine: true }) });
    chips.push({ label: 'Something else', run: () => ask('Something else', { root: true }) });
    return { blocks, chips };
  };

  const loadMine = async (): Promise<Block[]> => {
    try {
      const list = await api.campaigns.list();
      const done = list.filter((c) => c.sentCount > 0);
      if (!done.length) {
        return [{ type: 'text', text: "You haven't sent any simulations yet, so there's nothing to chart. Once you deploy your first campaign, I can show your results here." }];
      }
      const rows = done.slice(0, 6).map((c) => ({ name: c.name, sent: c.sentCount, clicked: c.clickedCount }));
      const sent = done.reduce((a, c) => a + c.sentCount, 0);
      const clicked = done.reduce((a, c) => a + c.clickedCount, 0);
      const rate = sent ? Math.round((clicked / sent) * 100) : 0;
      const vigilance = Math.max(0, 100 - rate);
      return [
        { type: 'text', text: `Here's where you stand. Across ${done.length} campaign${done.length > 1 ? 's' : ''}, ${clicked} of ${sent} people clicked (${rate}%).` },
        { type: 'mine', rows, vigilance },
        { type: 'tip', text: rate > 25 ? 'That click rate is on the high side, which is normal for a first round. Run another simulation in a few weeks and watch it fall.' : 'Nice work. A low click rate means your team is getting harder to fool.' },
      ];
    } catch {
      return [{ type: 'text', text: "Hmm, I couldn't load your numbers just now. Try the Reports & Analytics page, or ask me again in a moment." }];
    }
  };

  const runMine = () => {
    const run = runRef.current;
    setTyping(true);
    void (async () => {
      const blocks = await loadMine();
      if (runRef.current !== run) return;
      setTyping(false);
      void speak(blocks, guideChips(['campaign-results', 'reports', 'high-risk']));
    })();
  };

  type AskOpts = { guide?: Guide; root?: boolean; mine?: boolean };
  const ask = (text: string, opts: AskOpts = {}) => {
    const t = text.trim();
    if (!t) return;
    runRef.current++; // interrupt anything still being "typed"
    setTyping(false);
    push('user', { type: 'text', text: t });
    setInput('');
    const name = userName();

    if (opts.root) {
      void speak([{ type: 'text', text: 'Sure! What would you like to do?' }], rootChips());
      return;
    }
    if (opts.mine) {
      runMine();
      return;
    }
    if (opts.guide) {
      const { blocks, chips: c } = explainGuide(opts.guide);
      void speak(blocks, c);
      return;
    }

    const intent = understand(t);
    switch (intent.kind) {
      case 'greeting':
        void speak([{ type: 'text', text: `Hi${name ? ' ' + name : ''}! 😊 Great to see you. What can I help with today?` }], rootChips());
        break;
      case 'thanks':
        void speak([{ type: 'text', text: "You're so welcome! Anything else you'd like to do?" }], rootChips());
        break;
      case 'bye':
        void speak([{ type: 'text', text: 'Bye for now! I will be right here whenever you need me. 👋' }]);
        break;
      case 'identity':
        void speak(
          [{ type: 'text', text: "I'm Shieldy, your Workmate Shield assistant. I can walk you through the platform step by step, with screenshots, so you can run phishing tests without any technical know-how." }],
          rootChips()
        );
        break;
      case 'howareyou':
        void speak([{ type: 'text', text: "Doing great, thanks for asking! Ready to help. What are we working on?" }], rootChips());
        break;
      case 'human':
        logInquiry(t);
        void speak([
          { type: 'text', text: "Of course. I've let our team know, and they'll follow up. You can also reach them directly:" },
          { type: 'contact' },
        ], humanChips());
        break;
      case 'mine':
        runMine();
        break;
      case 'guide': {
        const { blocks, chips: c } = explainGuide(intent.guide);
        void speak([{ type: 'text', text: pick(["Good question, let me show you.", 'Sure thing! Here you go.', "Happy to help with that."]) }, ...blocks], c);
        break;
      }
      case 'maybe':
        void speak(
          [{ type: 'text', text: "I want to make sure I give you the right help. Did you mean one of these?" }],
          [...intent.guides.map((g) => ({ label: g.chip, run: () => ask(g.chip, { guide: g }) })), { label: 'Talk to a person', run: () => ask('Talk to a person') }]
        );
        break;
      default:
        logInquiry(t);
        void speak(
          [
            { type: 'text', text: "I'm not sure I understood that one. Could you say it a different way? Or pick a topic below." },
            { type: 'text', text: "I've also noted your question for our team, in case they can help further." },
          ],
          [...rootChips(), { label: 'Talk to a person', run: () => ask('Talk to a person') }]
        );
    }
  };

  const openChat = () => {
    setOpen(true);
    setNudge(false);
    if (!startedRef.current) {
      startedRef.current = true;
      const name = userName();
      void speak(
        [
          { type: 'text', text: `Hi${name ? ' ' + name : ''}! I'm Shieldy, your Workmate Shield assistant. 👋` },
          { type: 'text', text: "I'll show you around, step by step, with pictures. No technical knowledge needed. What would you like to do?" },
        ],
        rootChips()
      );
    }
    window.setTimeout(() => inputRef.current?.focus(), 300);
  };

  const go = (href: string) => {
    router.push(href);
  };

  /* --------------------------------- render --------------------------------- */

  const renderBlock = (b: Block) => {
    switch (b.type) {
      case 'text':
        return <p className="whitespace-pre-line">{b.text}</p>;
      case 'tip':
        return (
          <p className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /> <span>{b.text}</span>
          </p>
        );
      case 'funnel':
        return <FunnelChart />;
      case 'mine':
        return <MineChart rows={b.rows} vigilance={b.vigilance} />;
      case 'contact':
        return (
          <div className="flex flex-col gap-1.5">
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
              <MessageCircle className="h-4 w-4" /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
            {SUPPORT_EMAILS.map((a) => (
              <a key={a} href={mailtoFor(a)} className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10">
                <Mail className="h-4 w-4" /> {a}
              </a>
            ))}
          </div>
        );
      case 'steps':
        return (
          <ol className="space-y-3">
            {b.steps.map((s, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p>{s.text}</p>
                  {s.img && (
                    <button type="button" onClick={() => setZoom(s.img!)} className="group relative mt-2 block w-full overflow-hidden rounded-lg border border-slate-200 shadow-sm" aria-label="Enlarge screenshot">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.img} alt="Screenshot of the platform with the button to click highlighted" loading="lazy" className="block w-full transition-transform duration-300 group-hover:scale-[1.03]" />
                      <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100"><ZoomIn className="h-3 w-3" /> Enlarge</span>
                    </button>
                  )}
                  {s.href && (
                    <button type="button" onClick={() => go(s.href!)} className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-[11.5px] font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
                      {s.hrefLabel || 'Take me there'} <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        );
    }
  };

  return (
    <>
      {/* Launcher */}
      {!open && (
        <div className="fixed bottom-6 right-6 z-50 flex items-end gap-3">
          {nudge && (
            <button
              type="button"
              onClick={openChat}
              className="mb-2 max-w-[220px] rounded-2xl rounded-br-sm border border-slate-200 bg-white px-4 py-2.5 text-left text-xs font-medium leading-snug text-slate-700 shadow-xl"
              style={{ animation: 'wn-pop .4s cubic-bezier(.34,1.56,.64,1)' }}
            >
              Hi! I&apos;m <b className="text-primary">Shieldy</b>. Stuck anywhere? I can show you how. 👋
            </button>
          )}
          <button
            onClick={openChat}
            aria-label="Open Shieldy, your Workmate Shield assistant"
            className="relative flex h-16 w-16 items-center justify-center rounded-full shadow-xl shadow-primary/30 transition-transform duration-200 hover:scale-110 active:scale-95"
            style={{ animation: 'wn-float 3.2s ease-in-out infinite' }}
          >
            <span className="absolute inset-0 rounded-full bg-primary/40" style={{ animation: 'wn-ring 2.6s ease-out infinite' }} />
            <ShieldyAvatar size={60} glow />
            <span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
          </button>
        </div>
      )}

      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Chat with Shieldy"
          className="fixed bottom-6 right-6 z-50 flex h-[640px] max-h-[88vh] w-[400px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_30px_80px_-20px_rgba(122,18,32,.45)] max-sm:bottom-3 max-sm:right-3"
          style={{ animation: 'wn-panel .35s cubic-bezier(.22,1,.36,1)' }}
        >
          <div className="relative flex shrink-0 items-center justify-between overflow-hidden bg-gradient-to-br from-[#4d0d16] via-primary to-[#b4172a] px-4 py-3.5 text-primary-foreground">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-rose-300/30 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <div className="relative">
                <ShieldyAvatar size={42} />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-primary bg-emerald-400" />
              </div>
              <div className="leading-tight">
                <div className="text-[15px] font-bold">Shieldy</div>
                <div className="text-[11px] opacity-85">Your Workmate Shield assistant · Online</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="relative flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/15">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-rose-50/50 to-slate-50 px-3.5 py-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex items-end gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`} style={{ animation: 'wn-msg .35s cubic-bezier(.22,1,.36,1)' }}>
                {m.role === 'bot' && <ShieldyAvatar size={26} />}
                <div
                  className={`max-w-[86%] px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'rounded-2xl rounded-br-sm bg-gradient-to-br from-primary to-[#b4172a] text-primary-foreground'
                      : 'rounded-2xl rounded-bl-sm border border-slate-200 bg-white text-slate-700'
                  } ${m.block.type === 'steps' || m.block.type === 'mine' || m.block.type === 'funnel' ? 'w-full max-w-[92%]' : ''}`}
                >
                  {renderBlock(m.block)}
                </div>
              </div>
            ))}
            {typing && <TypingDots />}
            {!typing && chips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pl-9 pt-1" style={{ animation: 'wn-msg .4s .1s both' }}>
                {chips.map((c, i) => (
                  <button key={c.label + i} onClick={c.run} className="rounded-full border border-primary/30 bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground">
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex shrink-0 items-center gap-2 border-t border-slate-100 bg-white p-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything, e.g. how do I send a test?"
              aria-label="Type your question for Shieldy"
              maxLength={300}
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13px] outline-none transition-colors focus:border-primary focus:bg-white"
            />
            <button type="submit" disabled={!input.trim()} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Screenshot lightbox */}
      {zoom && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" style={{ animation: 'wn-fade .2s ease-out' }} onClick={() => setZoom(null)} role="dialog" aria-label="Screenshot">
          <button type="button" aria-label="Close" className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-lg" onClick={() => setZoom(null)}><X className="h-5 w-5" /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="Platform screenshot" className="max-h-[90vh] max-w-[94vw] rounded-xl shadow-2xl" style={{ animation: 'wn-pop .35s cubic-bezier(.22,1,.36,1)' }} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <style jsx global>{`
        @keyframes wn-dot { 0%, 60%, 100% { transform: translateY(0); opacity: .4; } 30% { transform: translateY(-5px); opacity: 1; } }
        @keyframes wn-msg { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
        @keyframes wn-panel { from { opacity: 0; transform: translateY(24px) scale(.94); } to { opacity: 1; transform: none; } }
        @keyframes wn-pop { from { opacity: 0; transform: scale(.85); } to { opacity: 1; transform: scale(1); } }
        @keyframes wn-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes wn-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes wn-ring { 0% { opacity: .6; transform: scale(1); } 100% { opacity: 0; transform: scale(1.6); } }
        @keyframes wn-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      `}</style>
    </>
  );
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Keep GUIDES referenced so tree-shaking keeps the knowledge base in one chunk.
export const WINNIE_GUIDE_COUNT = GUIDES.length;
