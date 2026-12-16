'use client';

import React, { useState, useEffect } from 'react';
import { QrCode, ScanLine, ShieldCheck, Megaphone, Eye, ArrowRight, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PageBanner } from '@/components/dashboard/page-banner';
import { api } from '@/lib/api';
import { useSession } from '@/hooks/use-session';
import Link from 'next/link';

const JOURNEY = [
  { t: 'Admin creates a campaign', d: 'Pick a QR scenario, template and the employees to target.' },
  { t: 'System generates a QR code', d: 'Each employee gets a unique, trackable simulation QR code.' },
  { t: 'Employee receives an email', d: 'The QR appears inside a simulated HR, IT or company message.' },
  { t: 'Employee scans the QR', d: 'The scan is recorded against that employee’s campaign.' },
  { t: 'Safe landing page opens', d: 'A simulated verification page — no real credentials are collected.' },
  { t: 'Behaviour is recorded', d: 'Whether they scanned, proceeded, or reported the message.' },
  { t: 'Awareness training appears', d: 'The warning signs and how to spot malicious QR codes.' },
  { t: 'Admin receives analytics', d: 'Scan rate, interaction rate, reporting rate and per-employee results.' },
];

// Illustrative preview QR (not tied to a real recipient).
const previewSrc = (id: string) =>
  `/api/phish/qr.png?data=${encodeURIComponent('https://workmateshield.com/auth/verify/preview-' + id)}`;

export default function QuishingPage() {
  const { loginTenant } = useSession();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<any | null>(null);

  useEffect(() => {
    api.templates.list()
      .then((rows) => setTemplates(rows || []))
      .catch(() => { /* ignore */ })
      .finally(() => setLoading(false));
  }, []);

  const qrTemplates = templates.filter((t) => t.category === 'qr-code');
  const difficultyOf = (t: any) => (t.description || '').split(' - ')[0] || 'Medium';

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
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>QR Phishing Templates</CardTitle>
            <CardDescription>Ready-made QR email scenarios — preview, then use in a campaign</CardDescription>
          </div>
          <Badge variant="primary">{qrTemplates.length} templates</Badge>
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
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                QR phishing templates will appear here once loaded. They embed a trackable QR code in a simulated email.
              </p>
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
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                      <Button variant="ghost" size="sm" className="text-slate-600" onClick={() => setPreview(t)}>
                        <Eye className="h-3.5 w-3.5 mr-1" /> Preview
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

      {/* Preview dialog */}
      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
            <DialogDescription>{preview?.subject}</DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="flex flex-col items-center gap-4 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewSrc(preview._id || preview.id)} alt="Sample QR code" width={168} height={168} className="rounded-xl bg-white p-2 border border-slate-200" />
              <p className="text-xs text-slate-500 text-center max-w-sm">
                In a live campaign this code is unique per employee and encodes their tracked link. Scanning it opens the
                safe awareness landing page and records the result — no real credentials are ever collected.
              </p>
              <Link href="/dashboard/campaigns" className="w-full">
                <Button className="w-full">Use this in a campaign <ArrowRight className="h-4 w-4 ml-1" /></Button>
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
