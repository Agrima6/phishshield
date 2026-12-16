'use client';

import { Lock } from 'lucide-react';
import { TemplatesManager } from '@/components/templates/TemplatesManager';
import { useSession } from '@/hooks/use-session';

export default function QuishingPage() {
  const { loginTenant } = useSession();

  if (loginTenant !== 'default') {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Lock className="h-10 w-10 text-slate-300 mb-3" />
        <h2 className="text-lg font-bold text-slate-800">Super Admin only</h2>
        <p className="text-sm text-slate-500 mt-1">QR Phishing templates are managed from the Super Admin console.</p>
      </div>
    );
  }

  return <TemplatesManager mode="qr" />;
}
