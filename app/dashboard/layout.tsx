'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ChatbotWidget } from '@/components/chatbot-widget';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Send, 
  Users, 
  FileCode, 
  BarChart3, 
  FileText, 
  Settings, 
  HelpCircle, 
  ChevronRight, 
  Bell, 
  ShieldAlert, 
  LogOut, 
  User, 
  Menu, 
  Search, 
  Key, 
  Zap, 
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Globe,
  ShieldCheck,
  Newspaper,
  QrCode
} from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { api, API_BASE } from '@/lib/api';

// Tailwind v4's utilities (bg-primary, text-primary, ...) read --color-primary
// at runtime, so overriding it on the root element re-themes the whole app
// without a rebuild.
function darkenHex(hex: string, amount = 0.15): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const num = parseInt(clean, 16);
  const channel = (shift: number) =>
    Math.max(0, Math.floor(((num >> shift) & 0xff) * (1 - amount)))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, username, role, tenant, tenantName, loginTenant, logout, changeTenant, loading } = useSession();
  
  // States
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [sessionTimeoutActive, setSessionTimeoutActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [logoUrl, setLogoUrl] = useState('/workmate-shield-logo.png');
  // The live tenant name from the backend (reflects renames immediately on any
  // load), falling back to the session value until it's fetched.
  const [tenantDisplayName, setTenantDisplayName] = useState('');
  // Avoids a flash of the default Workmate Shield logo before the tenant's
  // own branding (fetched async below) has a chance to load in.
  const [brandingReady, setBrandingReady] = useState(false);

  // Notifications state - sourced live from the audit activity log.
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string; ts: number; category: string }[]>([]);
  const [lastSeenNotif, setLastSeenNotif] = useState<number>(() => {
    try { return Number(localStorage.getItem('phish_notif_seen') || 0); } catch { return 0; }
  });

  const [adminTenants, setAdminTenants] = useState<{ id: string; name: string }[]>([]);

  // Live activity feed for the bell: campaign sends, employees added,
  // templates changed, SMTP updates, etc., read from the audit log and
  // refreshed on an interval so new events show without a page reload.
  const relTime = (iso: string) => {
    const d = new Date(iso || 0).getTime();
    if (!d) return '';
    const s = Math.floor((Date.now() - d) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
    const days = Math.floor(s / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [logs, regs] = await Promise.all([
          api.auditLogs.list().catch(() => [] as any[]),
          loginTenant === 'default' ? api.adminRegistrations.list().catch(() => [] as any[]) : Promise.resolve([] as any[]),
        ]);
        if (!active) return;
        const auditItems = (logs || []).map((l: any) => {
          const ts = new Date(l.timestamp || 0).getTime() || 0;
          return { id: String(l._id || l.id || ts), text: l.message || 'Activity', time: relTime(l.timestamp), ts, category: l.category || '' };
        });
        // Super admin: surface companies that finished onboarding and need review.
        const regItems = (regs || [])
          .filter((r: any) => r.status === 'SUBMITTED')
          .map((r: any) => {
            const ts = new Date(r.submitted_at || r.created_at || 0).getTime() || 0;
            return { id: `reg-${r.id}`, text: `${r.company_name} completed onboarding and is awaiting approval`, time: relTime(r.submitted_at || r.created_at), ts, category: 'REGISTRATION' };
          });
        const merged = [...regItems, ...auditItems].sort((a, b) => b.ts - a.ts).slice(0, 25);
        setNotifications(merged);
      } catch { /* audit log may be forbidden for some roles - ignore */ }
    };
    load();
    const t = setInterval(load, 60000);
    return () => { active = false; clearInterval(t); };
  }, [loginTenant]);

  useEffect(() => {
    if (loginTenant === 'default') {
      api.admin.tenants.list()
        .then(data => {
          setAdminTenants(data.map((t: any) => ({ id: t.id, name: t.name })));
        })
        .catch(() => {
          setAdminTenants([
            { id: 'default', name: 'Default Tenant' },
            { id: 'provana', name: 'Provana Corp' },
            { id: 'hero', name: 'Hero Logistics' }
          ]);
        });
    }
  }, [loginTenant]);

  // Auth Guard. logout() already navigates to /auth/login itself, but
  // setIsLoggedIn(false) also triggers this effect, firing a second
  // competing router.push - route both to the same flagged URL so whichever
  // one wins the race still tells the login page to skip auto-restore.
  useEffect(() => {
    if (!loading && !isLoggedIn) {
      console.log('[dashboard] auth guard firing, isLoggedIn is false, redirecting');
      router.push('/auth/login?loggedout=1');
    }
  }, [isLoggedIn, loading, router]);

  // Verify the stored session is still valid against the backend, rather than
  // trusting localStorage alone — a stale/fake token would otherwise render
  // this dashboard shell while every data call underneath silently 401s.
  useEffect(() => {
    if (loading || !isLoggedIn) return;
    api.auth.me().catch((err: any) => {
      // Only an actual 401/403 means the session itself is invalid. A
      // network failure (backend unreachable/restarting) throws without a
      // status - logging the user out for that would kick them out of a
      // perfectly valid session just because of a transient connectivity blip.
      if (err?.status === 401 || err?.status === 403) {
        logout();
      }
    });
  }, [isLoggedIn, loading]);

  // Apply the tenant's branding accent color across the dashboard.
  useEffect(() => {
    if (loading || !isLoggedIn) return;
    api.settings.get()
      .then((settings) => {
        const color = settings.branding?.primaryColor;
        if (color) {
          document.documentElement.style.setProperty('--color-primary', color);
          document.documentElement.style.setProperty('--color-primary-hover', darkenHex(color));
        }
        const customLogo = settings.branding?.logoUrl;
        if (customLogo) {
          setLogoUrl(customLogo.startsWith('/') ? `${API_BASE}${customLogo}` : customLogo);
        }
        if (settings.name) {
          setTenantDisplayName(settings.name);
          try { localStorage.setItem('phish_tenant_name', settings.name); } catch { /* ignore */ }
        }
      })
      .catch(() => {
        // Tenant settings unreachable, keep the default theme and logo.
      })
      .finally(() => setBrandingReady(true));
  }, [isLoggedIn, loading]);

  // Command palette listener (⌘K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dropdowns close when clicking outside their own container. Uses refs +
  // mousedown (not a bubble-phase document click with stopPropagation, which
  // is fragile with React's delegated events and could stop the dropdown from
  // opening at all).
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(t)) setNotificationsOpen(false);
      if (profileRef.current && !profileRef.current.contains(t)) setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  if (loading || !isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="h-8 w-8 text-primary animate-spin" />
          <span className="text-sm font-medium text-slate-600">Loading console...</span>
        </div>
      </div>
    );
  }

  // Sidebar Links
  const baseMenuItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Campaign Manager', href: '/dashboard/campaigns', icon: Send },
    { name: 'Employee Directory', href: '/dashboard/employees', icon: Users },
    { name: 'Email Phishing Templates', href: '/dashboard/templates', icon: FileCode },
    { name: 'Reports & Analytics', href: '/dashboard/reports', icon: BarChart3 },
    { name: 'Audit Activity Logs', href: '/dashboard/audit-logs', icon: FileText },
    { name: 'Blog', href: '/blog', icon: Newspaper },
  ];

  const menuItems = [...baseMenuItems];
  if (loginTenant === 'default') {
    menuItems.push({ name: 'QR Phishing Templates', href: '/dashboard/quishing', icon: QrCode });
    menuItems.push({ name: 'Super Admin Console', href: '/dashboard/super-admin', icon: ShieldCheck });
  }

  const settingItems = [
    { name: 'Tenant Settings', href: '/dashboard/settings', icon: Settings },
    { name: 'Roles & Permissions', href: '/dashboard/settings/roles', icon: Key },
    { name: 'Profile Settings', href: '/dashboard/settings/profile', icon: User },
    { name: 'Help Center', href: '/dashboard/help', icon: HelpCircle },
  ];

  const unreadCount = notifications.filter(n => n.ts > lastSeenNotif).length;
  const displayTenant = tenantDisplayName || tenantName;
  const markAllNotificationsRead = () => {
    const newest = notifications[0]?.ts || Date.now();
    setLastSeenNotif(newest);
    try { localStorage.setItem('phish_notif_seen', String(newest)); } catch { /* ignore */ }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 antialiased font-sans">
      
      {/* Session Expiring Banner */}
      {sessionTimeoutActive && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 flex items-center justify-between text-xs font-semibold shadow-xs">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-600 animate-pulse" />
            <span>Security Alert: Your administrative session will expire in 2 minutes due to inactivity.</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                setSessionTimeoutActive(false);
                toast.success('Session extended successfully. Security token refreshed.');
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1 rounded-sm cursor-pointer"
            >
              Renew Session
            </button>
            <button 
              onClick={() => setSessionTimeoutActive(false)}
              className="text-amber-700 hover:text-amber-950 font-medium px-2 py-1"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 z-50 shrink-0 fixed md:static inset-y-0 left-0 ${
          sidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:translate-x-0 md:w-20 overflow-hidden'
        } ${sessionTimeoutActive ? 'pt-12' : 'pt-0'}`}
      >
        <div>
          {/* Logo header */}
          <div className="h-20 flex items-center px-5 border-b border-slate-100 justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              {brandingReady ? (
                <Image src={logoUrl} alt={displayTenant || 'Company logo'} width={64} height={64} className="h-16 w-16 rounded-lg shadow-xs shrink-0 object-contain bg-white" unoptimized={logoUrl !== '/workmate-shield-logo.png'} />
              ) : (
                <div className="h-16 w-16 rounded-lg shrink-0 bg-slate-100 animate-pulse" />
              )}
              {sidebarOpen && (
                !brandingReady ? (
                  <div className="h-3 w-24 rounded bg-slate-100 animate-pulse" />
                ) : logoUrl === '/workmate-shield-logo.png' ? (
                  <span className="font-bold text-xs tracking-wider text-slate-900 truncate">
                    WORKMATE <span className="text-primary">SHIELD</span>
                  </span>
                ) : (
                  <span className="font-bold text-xs tracking-wider text-slate-900 truncate">
                    {displayTenant}
                  </span>
                )
              )}
            </div>
            {sidebarOpen && (
              <Badge variant="success" className="text-[10px] scale-90">
                Active
              </Badge>
            )}
          </div>

          {/* Tenant Switcher dropdown (Linear style) */}
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold">
                <div className="flex items-center gap-2 truncate">
                  <Globe className="h-3.5 w-3.5 text-slate-500" />
                  <span className="truncate">{displayTenant || 'Default Tenant'}</span>
                </div>
                {sidebarOpen && loginTenant === 'default' && adminTenants.length > 0 && (
                  <select 
                    value={tenant} 
                    onChange={(e) => {
                      const selected = adminTenants.find(t => t.id === e.target.value);
                      changeTenant(e.target.value, selected?.name || '');
                      toast.info(`Switched to tenant workspace: ${selected?.name || e.target.value}`);
                      setTimeout(() => {
                        window.location.reload();
                      }, 500);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  >
                    {adminTenants.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                    isActive 
                      ? 'bg-primary/10 text-primary font-semibold' 
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.name}</span>}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Bottom items */}
        <div>
          <div className="p-4 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-3">
              {sidebarOpen ? 'Administration' : 'Admin'}
            </span>
            <nav className="space-y-1">
              {settingItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                      isActive 
                        ? 'bg-primary/10 text-primary font-semibold' 
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {sidebarOpen && <span className="truncate">{item.name}</span>}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* User profile footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shrink-0 border border-slate-300">
                {username.substring(0, 2).toUpperCase()}
              </div>
              {sidebarOpen && (
                <div className="flex flex-col truncate">
                  <span className="text-xs font-semibold text-slate-700 truncate">{username}</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">{role}</span>
                </div>
              )}
            </div>
            {sidebarOpen && (
              <button 
                onClick={logout} 
                className="text-slate-400 hover:text-destructive p-1 rounded-sm transition-colors cursor-pointer"
                title="Sign out of portal"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
          {sidebarOpen && (
            <div className="px-4 py-2 text-center border-t border-slate-100 bg-slate-50">
              <span className="text-[9px] text-slate-400 font-medium">Powered by Workmate Shield</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Panel Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 relative z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Mock Command Search triggers command palette */}
            <button 
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-400 text-xs cursor-pointer select-none"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search dashboard actions...</span>
              <kbd className="bg-white border border-slate-300 px-1 rounded-sm text-[10px] font-mono">⌘K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Secure status indicator */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-[10px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              Secure Link Active
            </div>

            {/* Notification trigger */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => { setNotificationsOpen((v) => !v); setProfileMenuOpen(false); }}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 relative cursor-pointer"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-destructive text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown popover */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-lg shadow-lg z-50 p-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="font-semibold text-xs text-slate-800">Alert Notifications</span>
                    <button
                      onClick={() => { markAllNotificationsRead(); toast.success('All notifications marked as read.'); }}
                      className="text-[10px] text-primary hover:underline font-medium"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-6">No recent activity yet.</p>
                    ) : notifications.map((notif) => {
                      const unread = notif.ts > lastSeenNotif;
                      return (
                        <div
                          key={notif.id}
                          className={`p-2 rounded-lg text-xs ${unread ? 'bg-amber-50/60' : 'bg-slate-50'}`}
                        >
                          <div className="flex items-start gap-2">
                            {unread && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                            <div className="min-w-0">
                              <p className="text-slate-700 leading-snug">{notif.text}</p>
                              <span className="text-[10px] text-slate-400 mt-0.5 block">
                                {notif.time}{notif.category ? ` · ${notif.category}` : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Admin actions dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => { setProfileMenuOpen((v) => !v); setNotificationsOpen(false); }}
                className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-bold text-xs text-slate-700">
                  {username.substring(0,2).toUpperCase()}
                </div>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-1 text-xs">
                  <div className="px-3 py-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                        {(displayTenant || username).substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{displayTenant || 'Organization'}</div>
                        <div className="text-[10px] text-slate-500 truncate">{username}</div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[9px] font-bold uppercase tracking-wide text-slate-600">{role}</span>
                      {loginTenant === 'default' && (
                        <span className="px-1.5 py-0.5 rounded bg-primary/10 text-[9px] font-bold uppercase tracking-wide text-primary">Super Admin</span>
                      )}
                    </div>
                  </div>
                  <a href="/dashboard/settings/profile" className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-50">
                    <User className="h-3.5 w-3.5" /> My Profile
                  </a>
                  <a href="/dashboard/settings" className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-50">
                    <Settings className="h-3.5 w-3.5" /> Tenant Settings
                  </a>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-destructive hover:bg-slate-50 text-left border-t border-slate-100"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className={`flex-1 p-6 overflow-y-auto ${sessionTimeoutActive ? 'mt-12' : 'mt-0'}`}>
          {children}
        </main>
      </div>

      {/* Command Palette Modal (⌘K) */}
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center pt-24 px-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-xl shadow-xl overflow-hidden">
            <div className="p-3 border-b border-slate-100 flex items-center gap-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search command actions (e.g. error, test, simulation)..." 
                className="w-full text-sm outline-hidden text-slate-800"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button 
                onClick={() => setCommandPaletteOpen(false)}
                className="text-xs text-slate-400 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-sm"
              >
                ESC
              </button>
            </div>

            <div className="p-2 max-h-80 overflow-y-auto text-xs">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                Simulated Sandbox Errors & Banner Triggers
              </div>

              <button 
                onClick={() => {
                  setCommandPaletteOpen(false);
                  setSessionTimeoutActive(true);
                  toast.warning('Session timeout warning banner displayed.');
                }}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-600"
              >
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                Trigger Session Expiration Banner (Security warning UX)
              </button>

              <button 
                onClick={() => {
                  setCommandPaletteOpen(false);
                  router.push('/unauthorized');
                }}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-600"
              >
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Trigger mock 404 / 500 error screen state
              </button>

              <button 
                onClick={() => {
                  setCommandPaletteOpen(false);
                  toast.error('API Rate Limit Exceeded: Please wait 60 seconds before resending bulk emails.', {
                    duration: 5000,
                  });
                }}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-600"
              >
                <Zap className="h-4 w-4 text-orange-500" />
                Trigger simulated API rate limit toast
              </button>

              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 mt-2">
                Quick Navigation Shortcuts
              </div>

              <button 
                onClick={() => { setCommandPaletteOpen(false); router.push('/dashboard/campaigns'); }}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-600"
              >
                <Send className="h-4 w-4 text-slate-400" />
                Go to Campaign Manager
              </button>

              <button 
                onClick={() => { setCommandPaletteOpen(false); router.push('/dashboard/employees'); }}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-600"
              >
                <Users className="h-4 w-4 text-slate-400" />
                Go to Employee Directory
              </button>
            </div>
          </div>
        </div>
      )}

      <ChatbotWidget />

    </div>
  );
}
