'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import {
  Calendar, ChevronLeft, ChevronRight, FileText, Mail, MapPin, MousePointerClick,
  Palette, Pencil, Phone, Send, User, Users, Mails, Eye, Inbox,
} from 'lucide-react';

const formatDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const isHexColor = (c?: string) => !!c && /^#[0-9a-fA-F]{6}$/.test(c);

/** Brand colour for accents; falls back to the app's maroon if the stored value isn't a plain #rrggbb. */
const brandColor = (c?: string) => (isHexColor(c) ? (c as string) : '#7a1220');

/** White or near-black, whichever reads better on the given brand colour (WCAG relative luminance). */
const readableOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? '#0f172a' : '#ffffff';
};

const initials = (name?: string) =>
  (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

const RISK_VARIANT: Record<string, 'danger' | 'warning' | 'success'> = { high: 'danger', medium: 'warning', low: 'success' };

const num = (v: any) => (typeof v === 'number' ? v : Number(v) || 0);
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Humanise an enum-ish department/status value: SALES_MARKETING -> Sales Marketing. */
const titleCase = (s?: string) =>
  (s || '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export interface CompanySummary {
  id: string;
  company_name: string;
  primary_color: string;
  status: string;
  created_at: string;
  campaign_count: number;
  last_campaign_at: string | null;
}

interface Props {
  company: CompanySummary | null;
  /** Full record from GET /api/admin/tenants/<id>: contact, registration, employees, campaigns. */
  detail: any;
  loading: boolean;
  onClose: () => void;
  onEdit: () => void;
}

const CAMPAIGN_STATUS_VARIANT: Record<string, 'success' | 'secondary' | 'danger' | 'warning'> = {
  active: 'success', completed: 'success', draft: 'secondary', archived: 'danger', scheduled: 'warning',
};

/** One tile in a result summary row. */
function Stat({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub?: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 p-3.5">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">{icon}{label}</div>
      <div className="mt-1.5 text-2xl font-bold leading-none" style={{ color: tone || '#0f172a' }}>{value}</div>
      {sub && <div className="mt-1 text-[11px] text-slate-400">{sub}</div>}
    </div>
  );
}

/**
 * Super-admin company view with a drill-down:
 *   Company overview (campaigns the company ran)
 *     → open a campaign → result summary + the employees it reached and how they responded.
 */
export function CompanyDetailDialog({ company, detail, loading, onClose, onEdit }: Props) {
  const [employeeFilter, setEmployeeFilter] = useState('');
  // When set, we're drilled into one campaign's results.
  const [selected, setSelected] = useState<any | null>(null);
  const [campData, setCampData] = useState<{ campaign: any; recipients: any[] } | null>(null);
  const [campLoading, setCampLoading] = useState(false);

  // Reset the drill-down whenever a different company is opened/closed.
  useEffect(() => { setSelected(null); setCampData(null); setEmployeeFilter(''); }, [company?.id]);

  const close = () => { setEmployeeFilter(''); setSelected(null); setCampData(null); onClose(); };

  const openCampaign = async (camp: any) => {
    setSelected(camp);
    setCampData(null);
    setEmployeeFilter('');
    if (!company?.id) return;
    setCampLoading(true);
    try {
      const data = await api.admin.tenants.campaignRecipients(company.id, camp.id || camp._id);
      setCampData(data);
    } catch {
      setCampData({ campaign: camp, recipients: [] });
    } finally {
      setCampLoading(false);
    }
  };

  const color = brandColor(detail?.primary_color || company?.primary_color);
  const employees: any[] = detail?.employees || [];
  const campaigns: any[] = detail?.campaigns || [];
  const status = detail?.status || company?.status;

  return (
    <Dialog open={!!company} onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent className="max-w-2xl max-h-[88vh] p-0 gap-0 overflow-hidden flex flex-col">
        <div className="h-1.5 shrink-0" style={{ backgroundColor: color }} />

        {/* Header: company identity + breadcrumb when drilled into a campaign */}
        <div className="shrink-0 px-6 pt-5 pb-4 pr-12 border-b border-slate-100" style={{ backgroundColor: `${color}12` }}>
          <div className="flex items-center gap-3">
            {detail?.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={detail.logo_url} alt="" className="h-12 w-12 rounded-xl object-cover border border-white shadow-sm bg-white" />
            ) : (
              <div className="h-12 w-12 rounded-xl flex items-center justify-center text-base font-bold shadow-sm"
                style={{ backgroundColor: color, color: readableOn(color) }}>
                {initials(company?.company_name)}
              </div>
            )}
            <div className="min-w-0">
              <DialogTitle className="text-lg font-bold text-slate-900 leading-tight truncate">{company?.company_name}</DialogTitle>
              <DialogDescription asChild>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-slate-500">
                  {status && <Badge variant={status === 'active' ? 'success' : 'secondary'} className="text-[10px]">{status}</Badge>}
                  <span>Onboarded {formatDate(detail?.created_at || company?.created_at) || 'N/A'}</span>
                  {selected && (
                    <span className="flex items-center gap-1 text-slate-400">
                      <ChevronRight className="h-3 w-3" /> Campaign results
                    </span>
                  )}
                </div>
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 py-12 justify-center">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading...
            </div>
          ) : !detail ? (
            <p className="text-xs text-slate-400 py-8 text-center">Couldn&apos;t load details.</p>
          ) : selected ? (
            /* ---------- LEVEL 2: one campaign's result + employees ---------- */
            <CampaignResult
              campaign={campData?.campaign || selected}
              recipients={campData?.recipients || []}
              loading={campLoading}
              filter={employeeFilter}
              setFilter={setEmployeeFilter}
              onBack={() => { setSelected(null); setCampData(null); setEmployeeFilter(''); }}
            />
          ) : (
            /* ---------- LEVEL 1: company overview + campaigns ---------- */
            <>
              <div className="grid grid-cols-3 gap-3">
                <Stat icon={<Users className="h-3.5 w-3.5 shrink-0" />} label="Employees" value={employees.length}
                  sub={detail?.registration?.employee_count ? `of ${detail.registration.employee_count} declared` : 'added so far'} />
                <Stat icon={<Send className="h-3.5 w-3.5 shrink-0" />} label="Campaigns run" value={company?.campaign_count ?? 0} sub="lifetime, kept if deleted" />
                <Stat icon={<Calendar className="h-3.5 w-3.5 shrink-0" />} label="Last campaign"
                  value={<span className="text-base py-1 inline-block">{company?.last_campaign_at ? formatDate(company.last_campaign_at) : 'Never'}</span>} sub="first email sent" />
              </div>

              {/* Campaigns — the primary content when a company is opened */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Campaigns ({campaigns.length})</span>
                  <span className="text-[10px] text-slate-400">Open a campaign to see results &amp; employees</span>
                </div>
                {campaigns.length === 0 ? (
                  <p className="text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl py-6 text-center">No campaigns created yet.</p>
                ) : (
                  <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                    {campaigns.map((c: any) => {
                      const sent = num(c.total_sent), opened = Math.max(num(c.total_opened), num(c.total_clicked)), clicked = num(c.total_clicked);
                      return (
                        <button key={c.id || c._id} onClick={() => openCampaign(c)}
                          className="w-full text-left flex items-center gap-3 px-3.5 py-3 hover:bg-slate-50 transition-colors">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-800 truncate">{c.name || 'Untitled campaign'}</span>
                              <Badge variant={CAMPAIGN_STATUS_VARIANT[c.status] || 'secondary'} className="text-[10px] capitalize shrink-0">{c.status || 'draft'}</Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                              <span className="flex items-center gap-1"><Mails className="h-3 w-3" />{sent} sent</span>
                              <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{opened} opened</span>
                              <span className="flex items-center gap-1"><MousePointerClick className="h-3 w-3" />{clicked} clicked</span>
                              <span className="text-slate-300">·</span>
                              <span>{formatDate(c.created_at)}</span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Contact / business, kept but secondary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-3">Contact</span>
                  <div className="space-y-2.5 text-xs text-slate-700">
                    <div className="flex items-start gap-2.5">
                      <User className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900">{detail.contact_name || '-'}</div>
                        {detail.designation && <div className="text-slate-400">{detail.designation}</div>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <a href={`mailto:${detail.admin_email}`} className="truncate hover:underline" title={detail.admin_email}>{detail.admin_email}</a>
                    </div>
                    {detail.contact_mobile && (
                      <div className="flex items-center gap-2.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <a href={`tel:${detail.contact_mobile}`} className="hover:underline">{detail.contact_mobile}</a>
                      </div>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-3">Business</span>
                  <div className="space-y-2.5 text-xs text-slate-700">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className={detail.registration?.address ? '' : 'text-slate-400'}>{detail.registration?.address || 'Address not provided'}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className={detail.registration?.gst_number ? 'font-mono' : 'text-slate-400'}>{detail.registration?.gst_number || 'GST not provided'}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Palette className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="inline-block h-4 w-4 rounded-full border border-slate-200" style={{ backgroundColor: color }} />
                      <span className="font-mono text-slate-500">{color}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full employee roster — secondary, collapsed below campaigns */}
              <details className="group">
                <summary className="cursor-pointer list-none flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50">
                  <span>All employees ({employees.length})</span>
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" />
                </summary>
                {employees.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No employees added yet.</p>
                ) : (
                  <div className="mt-2 rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-60 overflow-y-auto">
                    {employees.map((e: any) => (
                      <div key={e.id} className="flex items-center gap-3 px-3 py-2.5">
                        <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-500 text-[11px] font-semibold flex items-center justify-center shrink-0">{initials(e.name)}</div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-800 truncate">{e.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{e.email}</div>
                        </div>
                        {e.department && <span className="hidden sm:block text-[11px] text-slate-500 shrink-0">{titleCase(e.department)}</span>}
                        {e.risk_rating && <Badge variant={RISK_VARIANT[e.risk_rating] || 'secondary'} className="text-[10px] capitalize shrink-0">{e.risk_rating}</Badge>}
                      </div>
                    ))}
                  </div>
                )}
              </details>
            </>
          )}
        </div>

        <div className="shrink-0 flex items-center justify-between gap-2 px-6 py-3 border-t border-slate-100 bg-slate-50/70">
          {selected ? (
            <Button variant="outline" size="sm" onClick={() => { setSelected(null); setCampData(null); setEmployeeFilter(''); }}>
              <ChevronLeft className="h-3.5 w-3.5 mr-1.5" /> All campaigns
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={!company}
              onClick={() => { const t = company; if (t) { setEmployeeFilter(''); onEdit(); } }}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit company
            </Button>
          )}
          <Button size="sm" onClick={close}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Level 2 — one campaign: broad result summary first, employees & their responses below. */
function CampaignResult({ campaign, recipients, loading, filter, setFilter, onBack }: {
  campaign: any; recipients: any[]; loading: boolean; filter: string; setFilter: (v: string) => void; onBack: () => void;
}) {
  const sent = num(campaign?.total_sent);
  const clicked = num(campaign?.total_clicked);
  const opened = Math.max(num(campaign?.total_opened), clicked);
  const submitted = Math.max(
    num(campaign?.total_submitted),
    recipients.filter((r) => !!r.submitted_at || num(r.submit_count) > 0).length,
  );
  const notOpened = Math.max(sent - opened, 0);

  const q = filter.trim().toLowerCase();
  const rows = recipients.filter((r) => !q || [r.name, r.email, r.department].some((v) => (v || '').toLowerCase().includes(q)));

  return (
    <>
      <button onClick={onBack} className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800">
        <ChevronLeft className="h-3.5 w-3.5" /> All campaigns
      </button>

      <div>
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className="text-base font-bold text-slate-900">{campaign?.name || 'Campaign'}</h3>
          <Badge variant={CAMPAIGN_STATUS_VARIANT[campaign?.status] || 'secondary'} className="text-[10px] capitalize">{campaign?.status || 'draft'}</Badge>
        </div>
        {campaign?.subject && <p className="text-xs text-slate-400">{campaign.subject}</p>}
      </div>

      {/* Broad result summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <Stat icon={<Mails className="h-3.5 w-3.5 shrink-0" />} label="Sent" value={sent} />
        <Stat icon={<Eye className="h-3.5 w-3.5 shrink-0" />} label="Opened" value={opened} sub={`${pct(opened, sent)}% open rate`} tone="#d97706" />
        <Stat icon={<MousePointerClick className="h-3.5 w-3.5 shrink-0" />} label="Clicked" value={clicked} sub={`${pct(clicked, sent)}% click rate`} tone="#dc2626" />
        <Stat icon={<Phone className="h-3.5 w-3.5 shrink-0" />} label="Entered number" value={submitted} sub={`${pct(submitted, sent)}% of sent`} tone="#b91c1c" />
        <Stat icon={<Inbox className="h-3.5 w-3.5 shrink-0" />} label="Not opened" value={notOpened} sub={`${pct(notOpened, sent)}% of sent`} tone="#64748b" />
      </div>

      {/* Employees reached & how they responded */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">Employees ({recipients.length})</span>
          {recipients.length > 6 && (
            <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search name, email, department" className="h-7 w-full sm:w-56 text-xs" />
          )}
        </div>
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-8 justify-center">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading results...
          </div>
        ) : recipients.length === 0 ? (
          <p className="text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl py-6 text-center">No recipients on this campaign.</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No employees match &ldquo;{filter}&rdquo;.</p>
        ) : (
          <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {rows.map((r: any) => {
              const didSubmit = !!r.submitted_at || num(r.submit_count) > 0;
              const didClick = didSubmit || !!r.clicked_at || num(r.click_count) > 0;
              const didOpen = didClick || !!r.opened_at || num(r.open_count) > 0;
              return (
                <div key={r.id || r.email} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-500 text-[11px] font-semibold flex items-center justify-center shrink-0">{initials(r.name)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-800 truncate">{r.name || r.email}</div>
                    <div className="text-[11px] text-slate-400 truncate">{r.email}</div>
                  </div>
                  {r.department && <span className="hidden sm:block text-[11px] text-slate-500 shrink-0">{titleCase(r.department)}</span>}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant={didOpen ? 'warning' : 'secondary'} className="text-[10px] gap-1"><Eye className="h-3 w-3" />{didOpen ? 'Opened' : 'No open'}</Badge>
                    <Badge variant={didClick ? 'danger' : 'secondary'} className="text-[10px] gap-1"><MousePointerClick className="h-3 w-3" />{didClick ? 'Clicked' : 'No click'}</Badge>
                    {didSubmit && <Badge variant="danger" className="text-[10px] gap-1"><Phone className="h-3 w-3" />Entered number</Badge>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
