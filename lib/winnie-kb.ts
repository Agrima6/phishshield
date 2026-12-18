// Knowledge base for "Shieldy", the in-app Workmate Shield assistant.
//
// Shieldy is deliberately a local, rule-based assistant (no LLM and no keys in
// the browser): every answer below is written by hand, so it is always
// accurate for this product. Each guide is a short walkthrough; steps can carry
// a real screenshot of the platform (public/guide/*.jpg) with the button to
// click highlighted, so a non-technical person can simply follow along.

export const SUPPORT_EMAILS = ['info@wcspl.net', 'support@wcspl.net'];
export const WHATSAPP_NUMBER = '918527381783';
export const WHATSAPP_DISPLAY = '+91 85273 81783';

export interface GuideStep {
  text: string;
  img?: string;
  href?: string; // "Take me there" target inside the dashboard
  hrefLabel?: string;
}

export interface Guide {
  id: string;
  title: string;
  chip: string; // short label used on quick-reply chips
  keywords: string[]; // matched against the normalised user message
  intro: string;
  steps?: GuideStep[];
  tip?: string;
  chart?: 'funnel' | 'mine';
  follow?: string[]; // guide ids offered afterwards
}

export const GUIDES: Guide[] = [
  {
    id: 'tour',
    title: 'A quick tour of the platform',
    chip: 'Show me around',
    keywords: ['tour', 'around', 'overview', 'where is', 'where do i', 'what can i do', 'what is this', 'get started', 'start', 'begin', 'new here', 'kahan', 'kya kar', 'shuru'],
    intro: "Happy to! Everything lives in the menu on the left. Here are the four places you'll use the most:",
    steps: [
      { text: 'Campaign Manager: create and send practice phishing emails or QR codes.', img: '/guide/nav-campaigns.jpg', href: '/dashboard/campaigns', hrefLabel: 'Open Campaign Manager' },
      { text: 'Employee Directory: the people you want to test. Add them one by one or upload a list.', img: '/guide/nav-employees.jpg', href: '/dashboard/employees', hrefLabel: 'Open Employee Directory' },
      { text: 'Phishing Templates: ready-made emails and QR messages for every industry.', img: '/guide/nav-templates.jpg', href: '/dashboard/templates', hrefLabel: 'Open Templates' },
      { text: 'Reports & Analytics: see who clicked and download a report.', img: '/guide/nav-reports.jpg', href: '/dashboard/reports', hrefLabel: 'Open Reports' },
    ],
    tip: 'New? The easiest first run is: add a few people, then launch a simulation.',
    follow: ['add-employees', 'launch-email', 'dashboard-numbers'],
  },
  {
    id: 'launch-email',
    title: 'Send a practice phishing email',
    chip: 'Send a phishing email',
    keywords: ['launch', 'send', 'new campaign', 'create campaign', 'start campaign', 'new simulation', 'email phishing', 'phishing email', 'run a test', 'run simulation', 'deploy', 'bhejo', 'bhejna', 'campaign banao', 'campaign kaise'],
    intro: "It takes about two minutes. A campaign is just a practice phishing email you send to your team. Here's how:",
    steps: [
      { text: 'Open Campaign Manager from the menu and click the red "New Campaign" button.', img: '/guide/campaigns.jpg', href: '/dashboard/campaigns', hrefLabel: 'Take me there' },
      { text: 'Step 1 of 4: choose "Email Phishing", give the campaign a name (only you see it) and a sender name (what the employee sees, like "IT Helpdesk"). Click Next.', img: '/guide/campaign-wizard.jpg' },
      { text: 'Steps 2 to 4: pick who receives it, choose a template, and choose the email account to send from. Then save it.' },
      { text: 'Your campaign is now a Draft. Click the dark "Deploy" button on its row to send it.', img: '/guide/campaign-deploy.jpg' },
    ],
    tip: 'You can also schedule it for later with the clock icon next to Deploy.',
    follow: ['launch-qr', 'schedule', 'campaign-results'],
  },
  {
    id: 'launch-qr',
    title: 'Send a QR code phishing test',
    chip: 'Run a QR code test',
    keywords: ['qr', 'qr code', 'quishing', 'scan', 'scanning', 'barcode'],
    intro: 'QR tests work like email tests, except the email carries a QR code that employees can scan or tap. Nobody has to know anything technical.',
    steps: [
      { text: 'Go to Campaign Manager and click "New Campaign".', img: '/guide/campaigns.jpg', href: '/dashboard/campaigns', hrefLabel: 'Take me there' },
      { text: 'In step 1, choose "QR Phishing" instead of Email Phishing.', img: '/guide/campaign-wizard.jpg' },
      { text: 'Pick a QR template that matches your industry (healthcare, finance, logistics and more) in the Templates step.', img: '/guide/templates.jpg', href: '/dashboard/templates', hrefLabel: 'Browse templates' },
      { text: 'Save it, then click Deploy. When someone scans or taps the code they land on a friendly awareness page, and the scan is recorded.', img: '/guide/campaign-deploy.jpg' },
    ],
    tip: "The QR is also tappable, so it still works when someone reads the email on the same phone they'd scan with.",
    follow: ['templates', 'campaign-results'],
  },
  {
    id: 'add-employees',
    title: 'Add the people you want to test',
    chip: 'Add employees',
    keywords: ['employee', 'employees', 'people', 'staff', 'team', 'add user', 'add person', 'recipient', 'recipients', 'directory', 'import', 'csv', 'excel', 'upload', 'list', 'karmchari', 'log'],
    intro: 'Your Employee Directory is the list of people who receive simulations. You can add one person at a time or upload everyone at once.',
    steps: [
      { text: 'Open Employee Directory from the menu.', img: '/guide/nav-employees.jpg', href: '/dashboard/employees', hrefLabel: 'Take me there' },
      { text: 'To add one person, click "Add Employee" and fill in their name, email and department.', img: '/guide/employees.jpg' },
      { text: 'To add many people, click "Import CSV", download the template, fill it in (name, email, department) and upload it.', img: '/guide/employees-import.jpg' },
    ],
    tip: "Add the department so you can later see which team needs the most help. If you only know someone's email, that's fine too.",
    follow: ['launch-email', 'high-risk'],
  },
  {
    id: 'templates',
    title: 'Choose or create a template',
    chip: 'Browse templates',
    keywords: ['template', 'templates', 'design', 'email design', 'message', 'content', 'wording', 'theme', 'industry', 'preview', 'create template', 'new template'],
    intro: 'Templates are ready-made phishing messages, grouped by industry and theme. You can use one as it is or make your own.',
    steps: [
      { text: 'Open Phishing Templates. Use the Category filter to switch between Email and QR, and the Subcategory filter to pick an industry.', img: '/guide/templates.jpg', href: '/dashboard/templates', hrefLabel: 'Take me there' },
      { text: 'Click "Preview" to see exactly what your employees will see.' },
      { text: 'Want your own? Click "New Template", choose Email or QR, and edit it like a normal document. No coding needed.', img: '/guide/templates.jpg' },
    ],
    follow: ['launch-email', 'launch-qr'],
  },
  {
    id: 'campaign-results',
    title: 'See who clicked',
    chip: 'See who clicked',
    keywords: ['result', 'results', 'who clicked', 'clicked', 'click', 'opened', 'report on campaign', 'campaign report', 'progress', 'status of campaign', 'track', 'tracking', 'kisne click'],
    intro: 'Every campaign has its own report. Open Campaign Manager and click the little bar-chart icon on the campaign row.',
    steps: [
      { text: 'Open Campaign Manager. Each row shows how many people were sent the test, how many opened it and how many clicked.', img: '/guide/campaigns.jpg', href: '/dashboard/campaigns', hrefLabel: 'Take me there' },
      { text: 'Click the bar-chart icon on a row to see the full breakdown, person by person.' },
    ],
    tip: 'Want to see your numbers right now? Just ask me "how am I doing?".',
    chart: 'mine',
    follow: ['reports', 'high-risk'],
  },
  {
    id: 'reports',
    title: 'Download a report',
    chip: 'Download a report',
    keywords: ['report', 'reports', 'download', 'export', 'pdf', 'analytics', 'audit report', 'leadership', 'compliance', 'graph', 'chart'],
    intro: 'Reports & Analytics shows your overall picture and lets you download it for your manager or auditors.',
    steps: [
      { text: 'Open Reports & Analytics.', img: '/guide/nav-reports.jpg', href: '/dashboard/reports', hrefLabel: 'Take me there' },
      { text: 'Check the charts: your Vigilance Score, which departments click the most, and how campaigns are trending.', img: '/guide/reports.jpg' },
      { text: 'Click "PDF" for a polished report with your logo, or "CSV" for a spreadsheet.', img: '/guide/reports.jpg' },
    ],
    follow: ['dashboard-numbers', 'branding'],
  },
  {
    id: 'dashboard-numbers',
    title: 'What do the numbers mean?',
    chip: 'What do the numbers mean?',
    keywords: ['mean', 'meaning', 'vigilance', 'score', 'open rate', 'click rate', 'numbers', 'metric', 'metrics', 'dashboard', 'understand', 'explain', 'matlab'],
    intro: 'Think of a simulation as a funnel. Fewer people reaching the bottom is good news:',
    chart: 'funnel',
    steps: [
      { text: 'Sent: how many people received the practice email.' },
      { text: 'Opened: how many looked at it. (Many mail apps hide this, so treat it as a rough guide.)' },
      { text: 'Clicked: how many fell for it. This is the number that matters most.' },
      { text: 'Vigilance Score = 100 minus your average click rate. Higher means your team is harder to fool.', img: '/guide/overview.jpg', href: '/dashboard', hrefLabel: 'Open Overview' },
    ],
    follow: ['high-risk', 'reports'],
  },
  {
    id: 'high-risk',
    title: 'Who needs extra training?',
    chip: 'Who is high risk?',
    keywords: ['high risk', 'risky', 'risk', 'weak', 'training', 'train', 'learn', 'awareness', 'repeat', 'failed'],
    intro: 'Anyone who clicks a simulated link in two or more separate campaigns is marked High Risk. You will see them on the Overview page and in the Employee Directory.',
    steps: [
      { text: 'Open the Employee Directory to see everyone with their risk level.', img: '/guide/employees.jpg', href: '/dashboard/employees', hrefLabel: 'Take me there' },
      { text: 'Those who click also see a friendly awareness page that teaches them what to look for, so the mistake becomes a lesson.' },
    ],
    tip: 'Re-test high-risk people after a few weeks. Click rates usually drop with practice.',
    follow: ['launch-email', 'reports'],
  },
  {
    id: 'schedule',
    title: 'Schedule a campaign for later',
    chip: 'Schedule for later',
    keywords: ['schedule', 'scheduled', 'later', 'time', 'date', 'tomorrow', 'plan', 'timer', 'baad mein'],
    intro: "You don't need to be online when it goes out. Here is how to pick a date and time:",
    steps: [
      { text: 'Create your campaign as usual. It will be saved as a Draft.', img: '/guide/campaigns.jpg', href: '/dashboard/campaigns', hrefLabel: 'Take me there' },
      { text: 'On the Draft row, click the clock icon instead of Deploy, then choose the date and time.', img: '/guide/campaign-deploy.jpg' },
    ],
    tip: 'Changed your mind? You can cancel a scheduled send any time before it goes out.',
    follow: ['launch-email'],
  },
  {
    id: 'branding',
    title: 'Add your logo and colours',
    chip: 'Change logo & colours',
    keywords: ['logo', 'brand', 'branding', 'colour', 'color', 'theme', 'company name', 'tagline', 'settings', 'customize', 'customise', 'look'],
    intro: 'You can make the whole platform and your reports look like your company.',
    steps: [
      { text: 'Open Tenant Settings.', img: '/guide/nav-settings.jpg', href: '/dashboard/settings', hrefLabel: 'Take me there' },
      { text: 'Under Branding & Theme, upload your logo and choose your colours, then click "Save Branding Settings".', img: '/guide/settings.jpg' },
    ],
    follow: ['own-email', 'reports'],
  },
  {
    id: 'own-email',
    title: 'Send from your own email address',
    chip: 'Use my own email',
    keywords: ['smtp', 'sendgrid', 'sender', 'from address', 'own email', 'my email', 'mail configuration', 'email account', 'domain', 'gmail', 'outlook', 'spam', 'not delivered', 'deliver'],
    intro: 'By default simulations go out from the shared system address. For realistic tests (and better delivery) you can connect your own mail account.',
    steps: [
      { text: 'Open Tenant Settings and find "Custom Mail Configurations".', img: '/guide/settings-mail.jpg', href: '/dashboard/settings', hrefLabel: 'Take me there' },
      { text: 'Add your SMTP details or a SendGrid key. Your IT team can give you these.' },
      { text: 'When you create a campaign, pick this account in step 4 (Sending profile).' },
    ],
    tip: 'Only use mail accounts you are allowed to use. Never share your password in chat, including with me.',
    follow: ['launch-email'],
  },
  {
    id: 'audit',
    title: 'See who did what',
    chip: 'Activity log',
    keywords: ['audit', 'log', 'logs', 'history', 'activity', 'who did', 'changes'],
    intro: 'The Audit Activity Logs page keeps a record of important actions: campaigns created, people added, settings changed.',
    steps: [{ text: 'Open Audit Activity Logs from the menu.', img: '/guide/audit.jpg', href: '/dashboard/audit-logs', hrefLabel: 'Take me there' }],
    follow: ['tour'],
  },
  {
    id: 'what-is-phishing',
    title: 'What is phishing?',
    chip: 'What is phishing?',
    keywords: ['what is phishing', 'phishing', 'quishing', 'smishing', 'vishing', 'why', 'purpose', 'explain phishing', 'kya hai'],
    intro: 'Phishing is when a criminal pretends to be someone you trust (your bank, your boss, IT support) to trick you into clicking a link, sharing a password or sending money.',
    steps: [
      { text: 'Email phishing: a fake message with a link or attachment.' },
      { text: 'QR phishing (quishing): a QR code that leads to a fake page. Filters cannot read it, so it is growing fast.' },
      { text: 'Smishing and vishing: the same trick by text message or phone call.' },
    ],
    tip: 'Workmate Shield lets you practise these safely, so your team spots the real thing.',
    follow: ['launch-email', 'launch-qr'],
  },
];

export const GUIDE_BY_ID: Record<string, Guide> = Object.fromEntries(GUIDES.map((g) => [g.id, g]));

export const STARTER_CHIPS = ['tour', 'launch-email', 'launch-qr', 'add-employees', 'campaign-results', 'reports'];

/* ------------------------------ understanding ----------------------------- */

const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9ऀ-ॿ\s]/g, ' ').replace(/\s+/g, ' ').trim();

export type Intent =
  | { kind: 'greeting' }
  | { kind: 'thanks' }
  | { kind: 'bye' }
  | { kind: 'identity' }
  | { kind: 'howareyou' }
  | { kind: 'human' }
  | { kind: 'mine' }
  | { kind: 'guide'; guide: Guide }
  | { kind: 'maybe'; guides: Guide[] }
  | { kind: 'unknown' };

export function understand(raw: string): Intent {
  const q = normalise(raw);
  if (!q) return { kind: 'unknown' };

  if (/^(hi+|hello+|hey+|hii+|yo|namaste|namaskar|good (morning|afternoon|evening)|hola)\b/.test(q) && q.split(' ').length <= 4) return { kind: 'greeting' };
  if (/\b(thanks|thank you|thx|shukriya|dhanyavad|dhanyawad|great|awesome|perfect|nice)\b/.test(q) && q.split(' ').length <= 6) return { kind: 'thanks' };
  if (/^(bye|goodbye|see you|ok bye|cya|alvida)\b/.test(q)) return { kind: 'bye' };
  if (/\b(who are you|your name|what are you|tum kaun|aap kaun|kaun ho)\b/.test(q)) return { kind: 'identity' };
  if (/\bhow are you\b|\bkaise ho\b|\bkya haal\b/.test(q)) return { kind: 'howareyou' };
  if (/\b(human|agent|person|support|talk to someone|real person|contact|call me|insaan)\b/.test(q) && !/\bsupport(ed)?\b.*\b(csv|qr|email)\b/.test(q)) return { kind: 'human' };
  if (/\b(how am i doing|my results|my numbers|my click rate|my stats|my campaigns|how are we doing|our results|show my|mere results|mera result)\b/.test(q)) return { kind: 'mine' };

  const words = new Set(q.split(' '));
  const scored = GUIDES.map((g) => {
    let score = 0;
    for (const kw of g.keywords) {
      const k = normalise(kw);
      if (!k) continue;
      if (k.includes(' ')) {
        if (q.includes(k)) score += 5;
      } else if (words.has(k)) {
        score += 3;
      } else if (k.length >= 5 && [...words].some((w) => w.length >= 4 && (w.startsWith(k) || k.startsWith(w)))) {
        score += 1.5;
      }
    }
    for (const w of normalise(g.title).split(' ')) if (w.length > 3 && words.has(w)) score += 1;
    return { g, score };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (best && best.score >= 3) return { kind: 'guide', guide: best.g };
  const maybe = scored.filter((s) => s.score > 0).slice(0, 3).map((s) => s.g);
  if (maybe.length) return { kind: 'maybe', guides: maybe };
  return { kind: 'unknown' };
}
