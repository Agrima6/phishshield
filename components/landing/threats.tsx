'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  QrCode, MessageCircle, Smartphone, PhoneCall, Crosshair, Crown, Landmark, Copy,
  KeyRound, Paperclip, Share2, Mail, X, ArrowRight, ShieldAlert, Eye, Lightbulb,
} from 'lucide-react';

export type Threat = {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  live?: boolean;
  danger: number; // 1-5
  dangerLabel: string;
  what: string;
  why: string;
  example: string;
  spot: string[];
};

export const THREATS: Threat[] = [
  {
    id: 'quishing', icon: QrCode, title: 'QR Code Phishing (Quishing)', live: true, danger: 5, dangerLabel: 'Critical',
    text: 'A QR code on a poster, parcel slip or email. One scan on a personal phone skips every corporate filter.',
    what: 'The attacker hides a malicious link inside a QR code and places it where people scan without thinking: emails, posters, parking notices, invoices, even "HR forms".',
    why: 'Email filters cannot read an image, and the scan usually happens on a personal phone that sits outside your security tools. The victim never sees the real URL before they land on it.',
    example: 'A "revised shift roster" email asks staff to scan a QR code to confirm their slot. The code opens a fake company sign-in page that captures the login.',
    spot: ['A QR code where a normal link would do', 'Urgent wording: "scan within 24 hours"', 'The address shown after scanning does not match the company domain', 'A sign-in prompt right after a scan'],
  },
  {
    id: 'email', icon: Mail, title: 'Email Phishing', live: true, danger: 4, dangerLabel: 'High',
    text: 'Fake password resets, invoices and delivery notices that look exactly like the real thing.',
    what: 'Mass or semi-targeted emails that imitate a trusted brand, colleague or service and push the reader to click, log in or open a file.',
    why: 'It is cheap, it scales to thousands of inboxes and it only has to work once. A single reused password can open email, files and finance systems.',
    example: '"Your mailbox is almost full. Verify now to avoid deactivation," with a button to a perfect copy of the sign-in page.',
    spot: ['Sender name and real address do not match', 'Generic greeting and a sense of panic', 'Links that show a different address on hover', 'Requests for passwords or codes'],
  },
  {
    id: 'whatsapp', icon: MessageCircle, title: 'WhatsApp & Messaging', live: true, danger: 4, dangerLabel: 'High',
    text: 'Urgent chats from "HR" or "IT" in the app people trust the most and question the least.',
    what: 'Attackers message employees directly on chat apps, posing as a manager, HR, a courier or a bank, and send a link or ask for a quick favour.',
    why: 'Chats feel personal and instant, so people respond before they think. There is no mail gateway, no banner and no warning.',
    example: '"Hi, this is HR. Please open this link and confirm your salary details before 5 pm today."',
    spot: ['Unknown number using a familiar name or photo', 'Pressure to act immediately', 'Shortened or odd-looking links', 'Requests to keep it confidential'],
  },
  {
    id: 'credentials', icon: KeyRound, title: 'Credential Harvesting', live: true, danger: 5, dangerLabel: 'Critical',
    text: 'Pixel-perfect cloned login pages built to capture passwords the moment they are typed.',
    what: 'A fake sign-in page that looks identical to a real service. Whatever the victim types is sent straight to the attacker.',
    why: 'Stolen logins let attackers walk in through the front door, bypass most defenses and quietly move across systems for weeks.',
    example: 'A "shared document" link opens a familiar Microsoft-style sign-in. After typing the password, the victim is redirected to the real site and notices nothing.',
    spot: ['The web address is not the official domain', 'A login prompt you did not ask for', 'Missing or odd padlock and typos in the URL', 'Sign-in requested from an email link'],
  },
  {
    id: 'smishing', icon: Smartphone, title: 'Smishing (SMS)', danger: 4, dangerLabel: 'High',
    text: 'Short, urgent texts with a link: bank alerts, courier fees, fake OTP verifications.',
    what: 'Phishing delivered by text message. The sender spoofs a bank, courier, tax office or employer and includes a link or a number to call back.',
    why: 'Texts get opened almost every time, links are hard to inspect on a phone, and mobile devices are rarely covered by company security.',
    example: '"Your parcel is held. Pay the 49 rupee fee to release it," followed by a link to a card-capture page.',
    spot: ['Unexpected text from an unknown number', 'A small fee or a threat of account closure', 'Shortened links', 'A request to reply with a code'],
  },
  {
    id: 'vishing', icon: PhoneCall, title: 'Vishing (Voice)', danger: 5, dangerLabel: 'Critical',
    text: 'A confident caller posing as IT support or your bank, pressing for a code right now.',
    what: 'Phone-based social engineering. The caller builds trust and urgency, then talks the victim into sharing a code, installing software or approving a payment.',
    why: 'A live voice defeats suspicion. Callers adapt in real time, and voice cloning now makes them sound like someone you know.',
    example: 'A "help desk" call says your account was breached and asks you to read out the one-time code just sent to your phone.',
    spot: ['Caller creates urgency or fear', 'Asks for one-time codes or remote access', 'Refuses to let you call back on an official number', 'Knows some details, but not all'],
  },
  {
    id: 'spear', icon: Crosshair, title: 'Spear Phishing', danger: 5, dangerLabel: 'Critical',
    text: 'Personalised lures that use real names, roles and projects to earn instant trust.',
    what: 'A targeted attack built from research: the victim\'s manager, current project, vendors and writing style are all used to make the message convincing.',
    why: 'It does not look like phishing. Generic warnings fail because everything in the message checks out at a glance.',
    example: 'An email from "your CFO" mentions the exact vendor you paid last week and asks you to review a revised invoice.',
    spot: ['Context is right but the request is unusual', 'Slightly different sender address', 'Pressure to skip normal approval steps', 'A new link or attachment in a familiar thread'],
  },
  {
    id: 'whaling', icon: Crown, title: 'Whaling', danger: 5, dangerLabel: 'Critical',
    text: 'Attacks aimed at executives and finance heads, where one click can move serious money.',
    what: 'Spear phishing aimed at senior leaders and the people who hold the keys: CEOs, CFOs, finance and HR heads.',
    why: 'A single compromised executive can authorise payments, access confidential data and be impersonated to the whole company.',
    example: 'A fake legal notice addressed to the CEO demands immediate review of an attached "subpoena".',
    spot: ['Official-looking legal or board topics', 'Strict confidentiality and deadlines', 'Attachments or links from unusual senders', 'Requests that bypass your assistant or process'],
  },
  {
    id: 'bec', icon: Landmark, title: 'Business Email Compromise', danger: 5, dangerLabel: 'Critical',
    text: 'A spoofed CEO or vendor asks for an urgent payment or a change of bank details.',
    what: 'Fraud that impersonates an executive or supplier, usually asking finance to send money or update bank details. Often there is no link or malware at all.',
    why: 'It is one of the costliest cyber crimes because the money is sent voluntarily and is very hard to recover.',
    example: 'A trusted supplier "has changed bank accounts" and asks that all future invoices go to the new one.',
    spot: ['Change of payment details by email', 'Reply-to address differs from sender', 'Urgent and confidential tone', 'No chance to verify by phone'],
  },
  {
    id: 'clone', icon: Copy, title: 'Clone Phishing', danger: 4, dangerLabel: 'High',
    text: 'A genuine email is copied and resent with a malicious link swapped in.',
    what: 'The attacker takes a real, previously delivered email, replaces the link or attachment with a malicious one, and resends it as an "updated" version.',
    why: 'The message is familiar, so it lowers the reader\'s guard. It often appears to come from the original sender.',
    example: '"Resending with the correct file attached," a follow-up to a real thread, with a poisoned link.',
    spot: ['A repeat of an email you already received', '"Updated" or "corrected" wording', 'Links that changed since the original', 'Unexpected re-sent attachments'],
  },
  {
    id: 'attachments', icon: Paperclip, title: 'Malicious Attachments', danger: 4, dangerLabel: 'High',
    text: 'Invoices, résumés and "scanned" documents that quietly carry the payload.',
    what: 'Files that look ordinary but contain malware or hidden links: office documents with macros, PDFs, archives and disguised executables.',
    why: 'Opening one file can install ransomware or spyware that spreads across the network.',
    example: 'An "Invoice_2026.pdf.zip" sent to the accounts team installs malware as soon as it is opened.',
    spot: ['Unexpected invoice or résumé', 'Double extensions like .pdf.exe', 'Requests to "enable content" or "enable macros"', 'Password-protected archives'],
  },
  {
    id: 'social', icon: Share2, title: 'Social Media Phishing', danger: 3, dangerLabel: 'Elevated',
    text: 'Fake recruiters, support accounts and giveaways on the platforms your team uses daily.',
    what: 'Attackers reach employees through professional and social networks with fake job offers, support handles and prize links.',
    why: 'Employees lower their guard in personal feeds, and attackers harvest names and roles there to craft sharper attacks later.',
    example: 'A "recruiter" sends a job description PDF that asks the candidate to sign in with their work email.',
    spot: ['Brand-new account with few connections', 'Too-good-to-be-true offers', 'Requests to move the chat elsewhere', 'Links to log in with company credentials'],
  },
];

/* ------------------------------ Animated art ------------------------------ */

const W = 'rgba(255,255,255,';

function Scene({ id }: { id: string }) {
  switch (id) {
    case 'quishing':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <g transform="translate(60 12)">
            <rect width="86" height="86" rx="8" fill="#fff" />
            {Array.from({ length: 49 }).map((_, i) => {
              const x = i % 7, y = Math.floor(i / 7);
              const on = (x * 3 + y * 5 + x * y) % 3 !== 0;
              const corner = (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4);
              return on || corner ? <rect key={i} x={7 + x * 10.2} y={7 + y * 10.2} width="8" height="8" rx="1.5" fill="#1a0509" /> : null;
            })}
            <rect x="0" y="0" width="86" height="4" fill="#fb7185" opacity=".85" style={{ animation: 'lp-scan 2s ease-in-out infinite' }} />
          </g>
          <circle cx="172" cy="36" r="16" fill="#e11d48" opacity=".3" style={{ animation: 'lp-pulse 2s ease-out infinite', transformOrigin: '172px 36px' }} />
          <circle cx="172" cy="36" r="10" fill="#e11d48" />
          <path d="M168 36 h8 M172 32 v8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'email':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <rect x="50" y="26" width="110" height="68" rx="8" fill={`${W}.1)`} stroke={`${W}.4)`} />
          <path d="M50 32 L105 66 L160 32" fill="none" stroke={`${W}.55)`} strokeWidth="2" />
          <g style={{ animation: 'lp-hook 2.4s ease-in-out infinite', transformOrigin: '170px 14px' }}>
            <line x1="170" y1="6" x2="170" y2="40" stroke="#fff" strokeWidth="1.5" />
            <path d="M170 40 q0 14 -10 12 q-6 -2 -2 -8" fill="none" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <g style={{ animation: 'lp-slide-in .6s .1s both' }}><rect x="24" y="12" width="110" height="26" rx="13" fill={`${W}.18)`} /><text x="38" y="29" fontSize="10" fill="#fff">Hi, this is HR 👋</text></g>
          <g style={{ animation: 'lp-slide-in .6s .9s both' }}><rect x="24" y="44" width="150" height="26" rx="13" fill={`${W}.18)`} /><text x="38" y="61" fontSize="10" fill="#fff">Confirm your salary details</text></g>
          <g style={{ animation: 'lp-pop .5s 1.7s both' }}><rect x="104" y="76" width="92" height="24" rx="12" fill="#e11d48" /><text x="150" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">bit.ly/hr-form</text></g>
        </svg>
      );
    case 'credentials':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <rect x="52" y="8" width="116" height="94" rx="10" fill="#fff" />
          <circle cx="110" cy="26" r="8" fill="#e11d48" />
          <rect x="68" y="42" width="84" height="14" rx="4" fill="#f1f5f9" />
          <rect x="68" y="62" width="84" height="14" rx="4" fill="#f1f5f9" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={76 + i * 8} cy="69" r="2.4" fill="#1a0509" style={{ animation: `lp-pop .3s ${0.4 + i * 0.25}s both` }} />
          ))}
          <rect x="68" y="82" width="84" height="14" rx="7" fill="#e11d48" />
          <path d="M150 30 l10 14 l-5 1 l4 8 l-3 1 l-4 -8 l-4 4z" fill="#1a0509" stroke="#fff" strokeWidth=".8" style={{ animation: 'lp-float 1.6s ease-in-out infinite' }} />
        </svg>
      );
    case 'smishing':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <rect x="78" y="4" width="64" height="102" rx="12" fill="#1a0509" stroke={`${W}.55)`} strokeWidth="2" />
          <g style={{ animation: 'lp-slide-in .6s .2s both' }}><rect x="86" y="22" width="48" height="20" rx="8" fill={`${W}.2)`} /><rect x="91" y="29" width="30" height="4" rx="2" fill="#fff" /></g>
          <g style={{ animation: 'lp-slide-in .6s .8s both' }}><rect x="86" y="48" width="48" height="26" rx="8" fill="#e11d48" /><text x="110" y="65" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff">Pay ₹49 →</text></g>
          <circle cx="150" cy="22" r="9" fill="#fb7185" style={{ animation: 'lp-pulse 1.8s ease-out infinite', transformOrigin: '150px 22px' }} />
          <circle cx="150" cy="22" r="6" fill="#fb7185" />
        </svg>
      );
    case 'vishing':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="110" cy="55" r="18" fill="none" stroke="#fb7185" strokeWidth="2" style={{ animation: `lp-ring 2.4s ${i * 0.7}s ease-out infinite`, transformOrigin: '110px 55px' }} />
          ))}
          <circle cx="110" cy="55" r="22" fill="#e11d48" />
          <path d="M101 46 q-3 10 8 21 q11 11 21 8 l0 -7 l-8 -3 l-4 4 q-6 -3 -9 -9 l4 -4 l-3 -8z" fill="#fff" style={{ animation: 'lp-shake .6s ease-in-out infinite', transformOrigin: '110px 55px' }} />
        </svg>
      );
    case 'spear':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <circle cx="110" cy="55" r="40" fill="none" stroke={`${W}.35)`} strokeWidth="2" />
          <circle cx="110" cy="55" r="26" fill="none" stroke={`${W}.45)`} strokeWidth="2" />
          <circle cx="110" cy="55" r="12" fill="#e11d48" opacity=".85" style={{ animation: 'lp-pulse 1.6s ease-out infinite', transformOrigin: '110px 55px' }} />
          <circle cx="110" cy="48" r="5" fill="#fff" /><path d="M99 66 q11 -14 22 0" fill="#fff" />
          <g style={{ animation: 'lp-spin 6s linear infinite', transformOrigin: '110px 55px' }}>
            <line x1="110" y1="6" x2="110" y2="24" stroke="#fff" strokeWidth="2" /><line x1="110" y1="86" x2="110" y2="104" stroke="#fff" strokeWidth="2" />
            <line x1="61" y1="55" x2="79" y2="55" stroke="#fff" strokeWidth="2" /><line x1="141" y1="55" x2="159" y2="55" stroke="#fff" strokeWidth="2" />
          </g>
        </svg>
      );
    case 'whaling':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <g style={{ animation: 'lp-float 3s ease-in-out infinite' }}>
            <path d="M70 70 L78 36 L94 56 L110 28 L126 56 L142 36 L150 70 Z" fill="#fbbf24" />
            <rect x="70" y="70" width="80" height="10" rx="3" fill="#f59e0b" />
            <circle cx="110" cy="28" r="4" fill="#fff" /><circle cx="78" cy="36" r="3.5" fill="#fff" /><circle cx="142" cy="36" r="3.5" fill="#fff" />
          </g>
          <g style={{ animation: 'lp-pop .6s .4s both' }}><circle cx="172" cy="34" r="14" fill="#e11d48" /><text x="172" y="39" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">$</text></g>
        </svg>
      );
    case 'bec':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <rect x="54" y="10" width="112" height="92" rx="8" fill="#fff" />
          <rect x="66" y="22" width="40" height="7" rx="3" fill="#e11d48" />
          <rect x="66" y="38" width="88" height="4" rx="2" fill="#e5e7eb" />
          <text x="66" y="62" fontSize="8" fill="#64748b">Pay to account</text>
          <rect x="66" y="68" width="88" height="14" rx="4" fill="#fee2e2" />
          <text x="110" y="78" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b91c1c" style={{ animation: 'lp-blink 2.4s steps(1) infinite' }}>0042 9917 3305</text>
          <text x="110" y="78" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b91c1c" style={{ animation: 'lp-blink 2.4s 1.2s steps(1) infinite', opacity: 0 }}>7781 2204 6618</text>
          <rect x="66" y="88" width="40" height="8" rx="4" fill="#e11d48" />
        </svg>
      );
    case 'clone':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <g><rect x="48" y="18" width="70" height="78" rx="8" fill={`${W}.15)`} stroke={`${W}.4)`} /><rect x="58" y="30" width="40" height="5" rx="2" fill="#fff" opacity=".7" /><rect x="58" y="42" width="50" height="4" rx="2" fill="#fff" opacity=".4" /></g>
          <g style={{ animation: 'lp-clone 2.6s ease-in-out infinite' }}><rect x="48" y="18" width="70" height="78" rx="8" fill="#fff" /><rect x="58" y="30" width="40" height="5" rx="2" fill="#e11d48" /><rect x="58" y="42" width="50" height="4" rx="2" fill="#e5e7eb" /><rect x="58" y="52" width="30" height="8" rx="4" fill="#e11d48" /></g>
        </svg>
      );
    case 'attachments':
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <g style={{ animation: 'lp-float 2.6s ease-in-out infinite' }}>
            <path d="M78 12 h42 l22 22 v62 a6 6 0 0 1 -6 6 h-58 a6 6 0 0 1 -6 -6 v-78 a6 6 0 0 1 6 -6z" fill="#fff" />
            <path d="M120 12 v22 h22" fill="#fecdd3" />
            <text x="100" y="66" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7a1220">.PDF</text>
          </g>
          <g style={{ animation: 'lp-pop .6s .5s both' }}><circle cx="150" cy="30" r="14" fill="#e11d48" /><path d="M150 22 v9 M150 36 v.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full">
          <g style={{ animation: 'lp-float 2.8s ease-in-out infinite' }}>
            <circle cx="90" cy="46" r="20" fill={`${W}.2)`} stroke={`${W}.5)`} /><circle cx="90" cy="40" r="7" fill="#fff" /><path d="M77 58 q13 -16 26 0" fill="#fff" />
            <rect x="116" y="30" width="62" height="32" rx="10" fill="#e11d48" /><path d="M126 62 l-4 10 l14 -10z" fill="#e11d48" />
            <rect x="124" y="39" width="40" height="4" rx="2" fill="#fff" /><rect x="124" y="48" width="26" height="4" rx="2" fill="#fff" opacity=".7" />
          </g>
          <g style={{ animation: 'lp-pop .6s .5s both' }}><path d="M180 78 q8 -10 16 0 q-8 14 -16 0z" fill="#fb7185" /></g>
        </svg>
      );
  }
}

export function ThreatArt({ id }: { id: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#1a0509] via-[#3a0a12] to-[#5c0f18]">
      <div className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-rose-500/40 blur-3xl" />
      <div className="absolute -bottom-10 -left-6 h-24 w-24 rounded-full bg-primary/60 blur-3xl" />
      <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.4) 1px, transparent 1px)', backgroundSize: '14px 14px' }} />
      <div className="relative h-full w-full p-3 drop-shadow-[0_0_16px_rgba(244,63,94,.5)]"><Scene id={id} /></div>
    </div>
  );
}

/* --------------------------------- Modal ---------------------------------- */

export function ThreatModal({ threat, onClose }: { threat: Threat; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const hot = threat.danger >= 5;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-md sm:p-6"
      style={{ animation: 'lp-fade .3s ease-out' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={threat.title}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/60 bg-white shadow-[0_40px_120px_-20px_rgba(122,18,32,.65)]"
        style={{ animation: 'lp-modal-in .55s cubic-bezier(.22,1,.36,1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-md transition-all hover:rotate-90 hover:text-primary cursor-pointer">
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-[1fr_1.15fr]">
          <div className="relative min-h-[220px] p-4 md:p-5">
            <div className="h-full min-h-[220px] md:min-h-[360px]"><ThreatArt id={threat.id} /></div>
          </div>
          <div className="p-6 md:p-8 md:pl-3">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><threat.icon className="h-5 w-5" /></span>
              {threat.live && <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live simulation</span>}
            </div>
            <h3 className="mb-4 text-2xl font-semibold tracking-tight text-slate-900">{threat.title}</h3>

            <div className="mb-5 rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
              <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 text-primary"><ShieldAlert className="h-4 w-4" /> Danger level</span>
                <span className={hot ? 'text-red-600' : 'text-amber-600'}>{threat.dangerLabel}</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`h-2.5 flex-1 rounded-full ${n <= threat.danger ? (hot ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-amber-400 to-orange-500') : 'bg-slate-200'}`}
                    style={{ transformOrigin: 'left', animation: n <= threat.danger ? `lp-bar .6s ${0.3 + n * 0.1}s both` : undefined }}
                  />
                ))}
              </div>
            </div>

            <p className="mb-3 text-sm leading-relaxed text-slate-600">{threat.what}</p>
            <p className="mb-4 text-sm leading-relaxed text-slate-600"><b className="font-semibold text-slate-900">Why it works: </b>{threat.why}</p>

            <div className="mb-5 rounded-2xl bg-slate-50 p-4 text-sm italic leading-relaxed text-slate-600">
              <span className="mb-1 block text-[11px] font-bold not-italic uppercase tracking-wider text-primary">Real-world scenario</span>
              {threat.example}
            </div>

            <h4 className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary"><Eye className="h-4 w-4" /> How to spot it</h4>
            <ul className="mb-6 grid gap-2 sm:grid-cols-2">
              {threat.spot.map((s, i) => (
                <li key={s} className="flex gap-2 text-[13px] leading-snug text-slate-600" style={{ animation: `lp-slide-in .5s ${0.3 + i * 0.08}s both` }}>
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /> {s}
                </li>
              ))}
            </ul>

            <Link href="/register" className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105">
              Train your team against this <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
