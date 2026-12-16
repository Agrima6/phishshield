'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { QrCode, ScanLine, ShieldCheck, Megaphone, Eye, ArrowRight, Lock, Plus, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { PageBanner } from '@/components/dashboard/page-banner';
import { api } from '@/lib/api';
import { useSession } from '@/hooks/use-session';
import { toast } from 'sonner';
import Link from 'next/link';

const JOURNEY = [
  { t: 'Admin creates a campaign', d: 'Pick a QR scenario, template and the employees to target.' },
  { t: 'System generates a QR code', d: 'Each employee gets a unique, trackable simulation QR code.' },
  { t: 'Employee receives an email', d: 'The QR appears inside a simulated HR, IT or company message.' },
  { t: 'Employee scans the QR', d: 'The scan is recorded against that employee’s campaign.' },
  { t: 'Safe landing page opens', d: 'A simulated awareness page — no real credentials are collected.' },
  { t: 'Behaviour is recorded', d: 'Whether they scanned, proceeded, or reported the message.' },
  { t: 'Awareness training appears', d: 'The warning signs and how to spot malicious QR codes.' },
  { t: 'Admin receives analytics', d: 'Scan rate, interaction rate, reporting rate and per-employee results.' },
];

const DIFFICULTIES = ['Easy', 'Medium', 'Advanced'] as const;

// Illustrative preview QR (not tied to a real recipient).
const previewSrc = (id: string) =>
  `/api/phish/qr.png?data=${encodeURIComponent('https://workmateshield.com/q/preview-' + id)}`;

const DEFAULT_BODY = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111827;font-size:14px;line-height:1.6;">
  <p>Hi {{first_name}},</p>
  <p>To continue, please scan the QR code below with your phone to verify your identity.</p>
  <div style="text-align:center;margin:24px 0;">{{qr_code}}</div>
  <p style="color:#6b7280;font-size:12px;">If you did not expect this message, please contact IT.</p>
</div>`;

const difficultyOf = (t: any) => ((t.description || '').split(' - ')[0] || 'Medium');

// Render the email body for preview: swap the {{qr_code}} token for a sample QR image.
const renderBody = (body: string, id: string) =>
  (body || '').replace(
    /\{\{qr_code\}\}/g,
    `<img src="${previewSrc(id)}" width="170" height="170" alt="QR code" style="display:inline-block;border:1px solid #e5e7eb;border-radius:12px;padding:8px;background:#fff;" />`,
  );

type FormState = { name: string; subject: string; difficulty: string; body: string };
const EMPTY_FORM: FormState = { name: '', subject: '', difficulty: 'Medium', body: DEFAULT_BODY };

export default function QuishingPage() {
  const { loginTenant } = useSession();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<any | null>(null);

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const reload = useCallback(() => {
    setLoading(true);
    api.templates.list()
      .then((rows) => setTemplates(rows || []))
      .catch(() => { /* ignore */ })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const qrTemplates = templates.filter((t) => t.category === 'qr-code');

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEdit = (t: any) => {
    setEditing(t);
    setForm({
      name: t.name || '',
      subject: t.subject || '',
      difficulty: difficultyOf(t),
      body: t.body || DEFAULT_BODY,
    });
    setEditorOpen(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.subject.trim()) {
      toast.error('Template name and subject are required.');
      return;
    }
    if (!/\{\{qr_code\}\}/.test(form.body)) {
      toast.error('The email body must include the {{qr_code}} placeholder.');
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: 'qr-code',
      theme: 'QR Phishing',
      subject: form.subject.trim(),
      body: form.body,
      description: `${form.difficulty} - QR Phishing - All staff - Teaches: never scan unexpected QR codes.`,
      thumbnail: '🔳',
    };
    try {
      if (editing) {
        await api.templates.update(editing._id || editing.id, payload);
        toast.success('QR template updated.');
      } else {
        await api.templates.create(payload);
        toast.success('QR template created.');
      }
      setEditorOpen(false);
      reload();
    } catch (e: any) {
      toast.error(e?.message || 'Could not save the template.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!editing) return;
    if (!window.confirm(`Delete the QR template “${editing.name}”? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await api.templates.delete(editing._id || editing.id);
      toast.success('QR template deleted.');
      setEditorOpen(false);
      reload();
    } catch (e: any) {
      toast.error(e?.message || 'Could not delete the template.');
    } finally {
      setDeleting(false);
    }
  };

  if (loginTenant !== 'default') {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Lock className="h-10 w-10 text-slate-300 mb-3" />
        <h2 className="text-lg font-bold text-slate-800">Super Admin only</h2>
        <p className="text-sm text-slate-500 mt-1">QR Phishing campaigns are managed from the Super Admin console.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageBanner
        title="QR Phishing (Quishing)"
        description={
          <>
            <p>Run QR-code phishing simulations — the attack that hides a malicious link inside a QR code.</p>
            <p>Each employee gets a unique, trackable code; scanning it is recorded exactly like a click, safely.</p>
          </>
        }
        eyebrow={<p className="text-sm font-semibold text-rose-200 mb-1">Super Admin</p>}
        actions={
          <Link href="/dashboard/campaigns">
            <Button size="sm" className="bg-white text-primary hover:bg-white/90">Launch QR Campaign</Button>
          </Link>
        }
      />

      {/* Quick value row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: QrCode, title: 'Unique code per employee', desc: 'Every recipient gets their own trackable QR.' },
          { icon: ScanLine, title: 'Scan = tracked click', desc: 'A phone scan records like any other click.' },
          { icon: ShieldCheck, title: '100% safe', desc: 'Leads only to a safe awareness page. No credentials stored.' },
        ].map((f, i) => (
          <Card key={i}>
            <CardContent className="p-5 flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary to-primary-hover text-white shadow-sm shrink-0">
                <f.icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{f.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{f.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* How it works */}
      <Card>
        <CardHeader>
          <CardTitle>How a QR phishing simulation works</CardTitle>
          <CardDescription>From launch to analytics — end to end</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {JOURNEY.map((s, i) => (
              <div key={i} className="relative rounded-xl border border-slate-200 p-4 hover:border-primary/40 transition-colors">
                <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold mb-2">
                  {i + 1}
                </div>
                <h4 className="text-xs font-bold text-slate-800 leading-snug">{s.t}</h4>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* QR template library */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>QR Phishing Templates</CardTitle>
            <CardDescription>Create, edit and preview QR email scenarios — then use them in a campaign</CardDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="primary">{qrTemplates.length} templates</Badge>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> New QR Template
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => <div key={i} className="h-44 rounded-xl bg-slate-100 animate-pulse" />)}
            </div>
          ) : qrTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <QrCode className="h-10 w-10 text-slate-300 mb-3" />
              <h3 className="text-sm font-bold text-slate-800">No QR templates yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mb-4">
                Create your first QR phishing template. It embeds a trackable QR code in a simulated email.
              </p>
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4 mr-1" /> New QR Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {qrTemplates.map((t) => (
                <div key={t._id || t.id} className="rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center bg-slate-50 py-5 border-b border-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewSrc(t._id || t.id)} alt="Sample QR code" width={104} height={104} className="rounded-lg bg-white p-1.5 border border-slate-200" />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Badge variant="info" className="text-[10px]">QR Code</Badge>
                      <Badge variant="secondary" className="text-[10px]">{difficultyOf(t)}</Badge>
                    </div>
                    <h4 className="text-sm font-bold text-slate-800 leading-snug line-clamp-2">{t.name}</h4>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{t.subject}</p>
                    <div className="flex items-center gap-1 mt-3 pt-3 border-t border-slate-100">
                      <Button variant="ghost" size="sm" className="text-slate-600 px-2" onClick={() => setPreview(t)}>
                        <Eye className="h-3.5 w-3.5 mr-1" /> Preview
                      </Button>
                      <Button variant="ghost" size="sm" className="text-slate-600 px-2" onClick={() => openEdit(t)}>
                        <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                      </Button>
                      <Link href="/dashboard/campaigns" className="ml-auto">
                        <Button size="sm">Use <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Awareness note */}
      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <Megaphone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-800">Why run these?</strong> QR codes bypass most email link filters and move the
          victim to a personal phone, where there is less protection. Training employees to pause before scanning an
          unexpected QR code is now as important as teaching them not to click suspicious links.
        </p>
      </div>

      {/* Preview dialog — renders the actual email with a sample QR */}
      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="w-[96vw] max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
            <DialogDescription>Subject: {preview?.subject}</DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="space-y-3">
              <div
                className="rounded-xl border border-slate-200 bg-white p-4 overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: renderBody(preview.body || '', preview._id || preview.id) }}
              />
              <p className="text-[11px] text-slate-500 text-center">
                The QR is a sample. In a live campaign each employee gets a unique code that opens the safe awareness
                page and records the scan — no real credentials are ever collected.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => { const p = preview; setPreview(null); openEdit(p); }}>
                  <Pencil className="h-4 w-4 mr-1" /> Edit
                </Button>
                <Link href="/dashboard/campaigns" className="flex-1">
                  <Button className="w-full">Use in a campaign <ArrowRight className="h-4 w-4 ml-1" /></Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit dialog */}
      <Dialog open={editorOpen} onOpenChange={(open) => !open && setEditorOpen(false)}>
        <DialogContent className="w-[96vw] max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit QR Template' : 'New QR Template'}</DialogTitle>
            <DialogDescription>Build a simulated email that contains a trackable QR code.</DialogDescription>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-5 py-1">
            {/* Left: form */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">Template name</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Payslip is ready – scan to view" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">Email subject</label>
                <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Action needed: verify your account" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">Difficulty</label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">Email body (HTML)</label>
                <textarea
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  rows={10}
                  spellCheck={false}
                  className="w-full rounded-md border border-slate-200 bg-white p-3 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-400">Placeholders:</span>
                  {['{{qr_code}}', '{{first_name}}', '{{email}}', '{{company_name}}'].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, body: f.body + (f.body.endsWith('\n') ? '' : ' ') + v }))}
                      className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 hover:bg-primary/10 hover:text-primary"
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">The body must contain <code className="font-mono">{'{{qr_code}}'}</code> — that is where each recipient&apos;s unique QR is placed.</p>
              </div>
            </div>
            {/* Right: live preview */}
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Live preview</label>
              <div className="rounded-xl border border-slate-200 bg-slate-50 h-[420px] overflow-y-auto overflow-x-hidden">
                <div className="text-[11px] text-slate-400 bg-white border-b border-slate-200 px-4 py-2 sticky top-0 z-10">
                  <span className="font-semibold text-slate-500">Subject:</span> {form.subject || '—'}
                </div>
                <div className="p-4">
                  <div className="bg-white rounded-lg shadow-sm" style={{ width: '560px', transform: 'scale(0.78)', transformOrigin: 'top left' }}>
                    <div className="p-4" dangerouslySetInnerHTML={{ __html: renderBody(form.body, editing?._id || editing?.id || 'new') }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex items-center sm:justify-between gap-2">
            {editing ? (
              <Button variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/5" onClick={remove} loading={deleting} disabled={saving}>
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditorOpen(false)} disabled={saving || deleting}>Cancel</Button>
              <Button onClick={save} loading={saving} disabled={deleting}>{editing ? 'Save changes' : 'Create template'}</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
