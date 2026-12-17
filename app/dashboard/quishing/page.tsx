'use client';

// Email and QR templates now live on one unified Phishing Templates page.
// This route is kept only so old links/bookmarks land in the right place.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function QuishingRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/dashboard/templates'); }, [router]);
  return null;
}
