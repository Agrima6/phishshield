'use client';

import React from 'react';
import { Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export type SendState = 'queued' | 'validating' | 'sending' | 'done' | 'error';
export type SendProgress = { name: string; state: SendState; sent: number; failed: number; total: number };

/**
 * Animated progress modal shown while a campaign is sending to many recipients,
 * so the user can watch it fill instead of refreshing. Ends on a green tick
 * ("sent to all") or an amber warning. Purely presentational — the caller owns
 * the polling and state.
 */
export function SendProgressDialog({
  progress,
  onClose,
  onHide,
}: {
  progress: SendProgress | null;
  onClose: () => void;       // terminal state dismissed ("Done" / close)
  onHide: () => void;        // hidden mid-send (job keeps running)
}) {
  const sp = progress;
  return (
    <Dialog
      open={!!sp}
      onOpenChange={(open) => {
        if (open) return;
        const terminal = sp?.state === 'done' || sp?.state === 'error';
        terminal ? onClose() : onHide();
      }}
    >
      <DialogContent className="max-w-md">
        {sp && (() => {
          const done = sp.state === 'done';
          const error = sp.state === 'error';
          const processed = sp.sent + sp.failed;
          const total = sp.total || 0;
          const pct = total ? Math.min(100, Math.round((processed / total) * 100)) : 0;
          const indeterminate = !done && !error && processed === 0;
          const planeLeft = indeterminate ? 6 : Math.min(96, Math.max(2, pct));
          return (
            <div className="py-2">
              <style>{`
                @keyframes ws-shimmer { 0% { transform: translateX(-120%);} 100% { transform: translateX(320%);} }
                @keyframes ws-fly { 0%,100% { transform: translateY(-50%) rotate(-8deg);} 50% { transform: translateY(-62%) rotate(-2deg);} }
                @keyframes ws-pop { 0% { transform: scale(0.3); opacity: 0;} 60% { transform: scale(1.12);} 100% { transform: scale(1); opacity: 1;} }
                @keyframes ws-ring { 0% { transform: scale(0.6); opacity: 0.55;} 100% { transform: scale(1.9); opacity: 0;} }
              `}</style>

              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {done ? (
                    <><CheckCircle2 className="h-5 w-5 text-emerald-500" /> Simulation sent</>
                  ) : error ? (
                    <><AlertTriangle className="h-5 w-5 text-amber-500" /> Sending stopped</>
                  ) : (
                    <><Send className="h-5 w-5 text-primary animate-pulse" /> Sending simulation</>
                  )}
                </DialogTitle>
                <DialogDescription className="truncate">&ldquo;{sp.name}&rdquo;</DialogDescription>
              </DialogHeader>

              <div className="mt-5 flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold tabular-nums text-slate-900">
                    {done ? total : processed}
                    <span className="text-base font-semibold text-slate-400"> / {total || '…'}</span>
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">
                    {done ? 'emails delivered' : error ? 'sent before stopping' : sp.state === 'validating' || indeterminate ? 'Preparing recipients…' : 'emails sent'}
                  </div>
                </div>
                <div className={`text-sm font-bold tabular-nums ${done ? 'text-emerald-600' : error ? 'text-amber-600' : 'text-primary'}`}>
                  {done ? '100%' : `${pct}%`}
                </div>
              </div>

              <div className="relative mt-3 mb-1 h-3 w-full">
                <div className="absolute inset-0 rounded-full bg-slate-100 overflow-hidden">
                  {indeterminate ? (
                    <div className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-primary/70 to-transparent"
                      style={{ animation: 'ws-shimmer 1.1s ease-in-out infinite' }} />
                  ) : (
                    <div
                      className={`relative h-full rounded-full transition-all duration-500 ease-out ${done ? 'bg-emerald-500' : error ? 'bg-amber-500' : 'bg-primary'}`}
                      style={{ width: `${done ? 100 : pct}%` }}
                    >
                      {!done && !error && (
                        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-r from-transparent to-white/40"
                          style={{ animation: 'ws-shimmer 1.4s linear infinite' }} />
                      )}
                    </div>
                  )}
                </div>
                {!done && (
                  <div className="absolute top-1/2 -translate-y-1/2 -ml-3 transition-all duration-500 ease-out" style={{ left: `${planeLeft}%` }}>
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ring-1 ring-slate-200"
                      style={{ animation: 'ws-fly 1.6s ease-in-out infinite' }}>
                      <Send className={`h-3.5 w-3.5 ${error ? 'text-amber-500' : 'text-primary'}`} style={{ transform: 'rotate(-12deg)' }} />
                    </div>
                  </div>
                )}
              </div>

              {done && (
                <div className="mt-6 flex flex-col items-center text-center">
                  <div className="relative mb-3">
                    <span className="absolute inset-0 rounded-full bg-emerald-400" style={{ animation: 'ws-ring 1.1s ease-out forwards' }} />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200" style={{ animation: 'ws-pop 0.45s ease-out' }}>
                      <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {total ? `Sent to all ${total} recipient${total === 1 ? '' : 's'} 🎉` : 'All done 🎉'}
                  </p>
                  {sp.failed > 0 && (
                    <p className="text-xs text-amber-600 mt-1">{sp.failed} could not be delivered — use &ldquo;Resend failed&rdquo;.</p>
                  )}
                </div>
              )}
              {error && (
                <p className="mt-4 text-xs text-amber-600 text-center">
                  The send stopped early. {sp.sent > 0 ? `${sp.sent} already went out. ` : ''}You can retry from the campaign row.
                </p>
              )}

              <DialogFooter className="mt-6">
                {done || error ? (
                  <Button size="sm" onClick={onClose}>Done</Button>
                ) : (
                  <Button size="sm" variant="ghost" onClick={onHide}>Hide — keep sending in background</Button>
                )}
              </DialogFooter>
            </div>
          );
        })()}
      </DialogContent>
    </Dialog>
  );
}
