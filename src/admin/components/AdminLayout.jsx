import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  FileText,
  FolderKanban,
  Globe,
  Image,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  Briefcase,
  X,
  UserCheck,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { ROLE_LABELS } from '../../../shared/rbac.js';
import { useAuth } from '../AuthContext';

export default function AdminLayout() {
  const { user, can, canAny, logout, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, show: true, end: true },
    { to: '/admin/pages', label: 'Pages & branding', icon: Globe, show: can('settings.edit') },
    { to: '/admin/packages', label: 'Packages', icon: Briefcase, show: can('settings.edit') },
    { to: '/admin/proof', label: 'Reviews & results', icon: UserCheck, show: can('settings.edit') },
    { to: '/admin/crm', label: 'Enquiries & clients', icon: Users, show: can('studio.crm') },
    { to: '/admin/analytics', label: 'Analytics', icon: LayoutDashboard, show: can('studio.analytics') },
    {
      to: '/admin/users',
      label: 'Users & Permissions',
      icon: Users,
      show: isSuperAdmin || can('users.view'),
    },
    { to: '/admin/blogs', label: 'Blogs & Insights', icon: FileText, show: can('blog.view') },
    { to: '/admin/projects', label: 'Projects', icon: FolderKanban, show: can('projects.view') },
    { to: '/admin/team', label: 'Team', icon: UserCheck, show: can('team.view') },
    { to: '/admin/services', label: 'Services', icon: Briefcase, show: can('services.view') },
    { to: '/admin/media', label: 'Media Library', icon: Image, show: can('media.view') },
    { to: '/admin/seo', label: 'SEO Management', icon: Globe, show: can('seo.view') },
    { to: '/admin/settings', label: 'Website Settings', icon: Settings, show: can('settings.view') },
    {
      to: '/admin/security',
      label: 'Security & Audit',
      icon: ShieldCheck,
      show: isSuperAdmin || canAny(['security.view_logs', 'security.manage_sessions']),
    },
    { to: '/admin/account', label: isSuperAdmin ? 'Account & MFA' : 'Account Settings', icon: Lock, show: true },
  ].filter((item) => item.show);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex h-full flex-col justify-between bg-[#080808] text-[#FFFFFF]">
      <div>
        <div className="flex items-center justify-between border-b border-[#FFFFFF]/15 px-5 py-5">
          <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3">
            <BrandLogo variant="light" className="h-6 w-auto" decorative />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFFFFF]">
                Brand Buddies
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#FFFFFF]/55">
                Admin Control
              </p>
            </div>
          </Link>
          {mobileMenuOpen && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close admin sidebar"
              className="p-1.5 text-[#FFFFFF]/70 hover:text-[#FFFFFF] lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav aria-label="Admin Modules" className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-xs font-medium tracking-[0.06em] transition-colors ${
                    isActive
                      ? 'bg-[#FFFFFF] text-[#080808]'
                      : 'text-[#FFFFFF]/75 hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]'
                  }`
                }
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#FFFFFF]/15 p-4 space-y-3">
        <div className="bg-[#FFFFFF]/5 p-3">
          <p className="text-xs font-medium text-[#FFFFFF] truncate">{user?.name}</p>
          <p className="text-[11px] text-[#FFFFFF]/65 truncate">{user?.email}</p>
          <span className="mt-2 inline-block border border-[#FFFFFF]/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]">
            {ROLE_LABELS[user?.role] || user?.role}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-between border border-[#FFFFFF]/20 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#FFFFFF]/80 hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
          >
            <span>Public Site</span>
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-between border border-[#FFFFFF]/20 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#FFFFFF]/80 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#080808]"
          >
            <span>Sign Out</span>
            <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#080808] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#080808] px-4 py-3 text-[#FFFFFF] lg:hidden">
        <Link to="/admin" className="flex items-center gap-2.5">
          <BrandLogo variant="light" className="h-6 w-auto" decorative />
          <span className="text-xs font-semibold uppercase tracking-[0.16em]">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle admin navigation"
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#FFFFFF]/25"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] h-full overflow-y-auto">
            <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
          </div>
          <button
            type="button"
            aria-label="Close overlay"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-[#080808]/60"
          />
        </div>
      )}

      {/* Main Content */}
      <main id="admin-main" className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-[1220px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
