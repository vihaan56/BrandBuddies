import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  FileText,
  FolderKanban,
  Image,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { PERMISSION_GROUPS, ROLE_LABELS } from '../../../shared/rbac.js';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';

export default function AdminOverviewPage() {
  const { user, can, isSuperAdmin } = useAuth();
  const [counts, setCounts] = useState(null);
  const [storage, setStorage] = useState(null);

  useEffect(() => {
    apiRequest('/api/admin/summary')
      .then((data) => {
        setCounts(data.counts || {});
        setStorage(data.storage || null);
      })
      .catch(() => setCounts({}));
  }, []);

  const cards = [
    {label:'Enquiries & clients',count:counts?.enquiries,to:'/admin/crm',icon:Users,show:can('studio.crm')},
    {label:'Pages & branding',count:'Edit',to:'/admin/pages',icon:FileText,show:can('settings.edit')},
    {label:'Service packages',count:'Review',to:'/admin/packages',icon:Briefcase,show:can('settings.edit')},
    {label:'Reviews & results',count:'Edit',to:'/admin/proof',icon:UserCheck,show:can('settings.edit')},
    {label:'Traffic & enquiries',count:'Analytics',to:'/admin/analytics',icon:ArrowRight,show:can('studio.analytics')},
    {
      label: 'Users & Employees',
      count: counts?.users,
      to: '/admin/users',
      icon: Users,
      show: isSuperAdmin || can('users.view'),
    },
    {
      label: 'Blog Articles',
      count: counts?.blogs,
      to: '/admin/blogs',
      icon: FileText,
      show: can('blog.view'),
    },
    {
      label: 'Portfolio Projects',
      count: counts?.projects,
      to: '/admin/projects',
      icon: FolderKanban,
      show: can('projects.view'),
    },
    {
      label: 'Team Profiles',
      count: counts?.team,
      to: '/admin/team',
      icon: UserCheck,
      show: can('team.view'),
    },
    {
      label: 'Agency Services',
      count: counts?.services,
      to: '/admin/services',
      icon: Briefcase,
      show: can('services.view'),
    },
    {
      label: 'Media Assets',
      count: counts?.media,
      to: '/admin/media',
      icon: Image,
      show: can('media.view'),
    },
  ].filter((c) => c.show);

  const effectiveSet = new Set(user?.effectivePermissions || []);

  return (
    <div className="space-y-8">
      <header className="border-b border-[#E5E5E5] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]">
            Dashboard Overview
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl tracking-tight">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-[#595959]">
            Role: <strong className="text-[#080808]">{ROLE_LABELS[user?.role] || user?.role}</strong>{' '}
            {isSuperAdmin && <>&middot; MFA:{' '}
            <strong className="text-[#080808]">{user?.mfaEnabled ? 'Enabled' : 'Not Configured'}</strong></>}
            {storage && (
              <>
                {' '}
                &middot; Database:{' '}
                <strong className="text-[#080808]">
                  {storage.dialect === 'postgres' ? 'PostgreSQL (Production)' : 'SQLite (Local)'}
                </strong>
              </>
            )}
          </p>
        </div>
        {isSuperAdmin && !user?.mfaEnabled && (
          <Link
            to="/admin/account"
            className="inline-flex items-center gap-2 border border-[#080808] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#080808] hover:text-[#FFFFFF]"
          >
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            <span>Enable 2FA / MFA</span>
          </Link>
        )}
      </header>

      {/* Permitted Modules */}
      <section aria-label="Accessible Modules">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#595959]">
          Your Authorized Modules
        </h2>
        {cards.length === 0 ? (
          <div className="mt-4 border border-[#E5E5E5] bg-[#FFFFFF] p-6 text-sm text-[#595959]">
            You currently have no module view permissions assigned. Contact the Super Admin if you
            need access to studio modules.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.to}
                  to={c.to}
                  className="group border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors hover:border-[#080808]"
                >
                  <div className="flex items-center justify-between">
                    <Icon aria-hidden="true" className="h-5 w-5 text-[#595959] group-hover:text-[#080808]" />
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 text-[#595959] transition-transform group-hover:translate-x-1"
                    />
                  </div>
                  <p className="mt-5 font-editorial text-3xl text-[#080808]">
                    {c.count ?? '—'}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#595959]">
                    {c.label}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Effective Permissions Matrix */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-4">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#080808]">
              Active Permissions ({effectiveSet.size})
            </h2>
            <p className="mt-1 text-xs text-[#595959]">
              Every API call and database mutation enforces these permissions server-side on each request.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PERMISSION_GROUPS.map((group) => {
            const active = group.permissions.filter((p) => effectiveSet.has(p.key));
            return (
              <div key={group.id} className="border border-[#F0F0F0] bg-[#FAF9F7] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#080808]">
                  {group.code}. {group.label} ({active.length}/{group.permissions.length})
                </p>
                {active.length === 0 ? (
                  <p className="mt-2 text-xs text-[#777777]">No access</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {active.map((p) => (
                      <li key={p.key} className="text-xs text-[#080808]">
                        &bull; {p.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
