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
          return (
            <div className="py-2">
              <style>{`
                @keyframes ws-shimmer { 0% { transform: translateX(-130%);} 100% { transform: translateX(430%);} }
                @keyframes ws-pop { 0% { transform: scale(0.4); opacity: 0;} 60% { transform: scale(1.1);} 100% { transform: scale(1); opacity: 1;} }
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

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                {indeterminate ? (
                  <div className="h-full w-1/3 rounded-full bg-primary/70" style={{ animation: 'ws-shimmer 1.2s ease-in-out infinite' }} />
                ) : (
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${done ? 'bg-emerald-500' : error ? 'bg-amber-500' : 'bg-primary'}`}
                    style={{ width: `${done ? 100 : pct}%` }}
                  />
                )}
              </div>

              {done && (
                <div className="mt-5 flex items-center gap-2.5 rounded-lg bg-emerald-50 px-3 py-2.5 ring-1 ring-emerald-100">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" style={{ animation: 'ws-pop 0.4s ease-out' }} />
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">
                      {total ? `Sent to all ${total} recipient${total === 1 ? '' : 's'}` : 'All done'}
                    </p>
                    {sp.failed > 0 && (
                      <p className="text-xs text-amber-600">{sp.failed} could not be delivered — use &ldquo;Resend failed&rdquo;.</p>
                    )}
                  </div>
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
