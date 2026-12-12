import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';

function ModuleHeader({ eyebrow, title, subtitle, action }) {
  return (
    <header className="border-b border-[#E5E5E5] pb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-editorial text-3xl tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#595959]">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

/* ===========================
   A. BLOGS MANAGEMENT
=========================== */
export function BlogsAdminPage() {
  const { can } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Website Development',
    excerpt: '',
    body: '',
    seoTitle: '',
    seoDescription: '',
    status: 'draft',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [delTarget, setDelTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await apiRequest('/api/admin/blogs');
      setBlogs(d.blogs || []);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startNew = () => {
    setEditing('new');
    setForm({
      title: '',
      category: 'Website Development',
      excerpt: '',
      body: '',
      seoTitle: '',
      seoDescription: '',
      status: 'draft',
    });
    setErr('');
    setMsg('');
  };

  const startEdit = (b) => {
    setEditing(b.id);
    setForm({
      title: b.title,
      category: b.category,
      excerpt: b.excerpt,
      body: Array.isArray(b.body) ? b.body.join('\n\n') : '',
      seoTitle: b.seoTitle || '',
      seoDescription: b.seoDescription || '',
      status: b.status,
    });
    setErr('');
    setMsg('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const payload = {
      title: form.title,
      category: form.category,
      excerpt: form.excerpt,
      body: form.body,
      ...(can('blog.manage_seo')
        ? { seoTitle: form.seoTitle, seoDescription: form.seoDescription }
        : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/blogs', { method: 'POST', body: payload });
        setMsg('Blog draft created.');
      } else {
        await apiRequest(`/api/admin/blogs/${editing}`, { method: 'PATCH', body: payload });
        setMsg('Blog updated.');
      }
      setEditing(null);
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const togglePublish = async (b) => {
    setErr('');
    try {
      const op = b.status === 'published' ? 'unpublish' : 'publish';
      await apiRequest(`/api/admin/blogs/${b.id}/${op}`, { method: 'POST', body: {} });
      setMsg(`Blog ${op === 'publish' ? 'published' : 'unpublished'}.`);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const confirmDelete = async () => {
    if (!delTarget) return;
    try {
      await apiRequest(`/api/admin/blogs/${delTarget.id}`, { method: 'DELETE', body: {} });
      setDelTarget(null);
      setMsg('Blog deleted.');
      await load();
    } catch (e) {
      setErr(e.message);
      setDelTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module A &middot; Editorial"
        title="Blog & Insights Management"
        subtitle="Create, edit, optimize SEO, publish, or remove studio essays."
        action={
          can('blog.create') && (
            <button
              type="button"
              onClick={startNew}
              className="inline-flex items-center gap-2 bg-[#080808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-4 w-4" /> New Blog Post
            </button>
          )
        }
      />

      {msg && <p role="status" className="border border-[#080808] bg-[#FFFFFF] p-3 text-xs">{msg}</p>}
      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      {editing && (
        <form onSubmit={handleSave} className="border border-[#080808] bg-[#FFFFFF] p-6 space-y-4">
          <h2 className="font-editorial text-xl">
            {editing === 'new' ? 'Create Blog Post' : 'Edit Blog Post'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Excerpt</label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Body Paragraphs</label>
            <textarea
              rows={5}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          {can('blog.manage_seo') && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E5] pt-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em]">SEO Title</label>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
                  className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em]">SEO Description</label>
                <input
                  type="text"
                  value={form.seoDescription}
                  onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
                  className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <button type="submit" className="bg-[#080808] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="border border-[#D4D4D4] px-4 py-2 text-xs uppercase">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {blogs.map((b) => (
          <div key={b.id} className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="border border-[#080808] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                  {b.status}
                </span>
                <span className="text-xs text-[#595959]">{b.category}</span>
              </div>
              <h2 className="mt-2 font-editorial text-xl">{b.title}</h2>
              <p className="mt-1 text-xs text-[#595959] line-clamp-2">{b.excerpt}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {can('blog.edit') && (
                <button
                  type="button"
                  onClick={() => startEdit(b)}
                  className="border border-[#080808] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em]"
                >
                  Edit
                </button>
              )}
              {((b.status === 'draft' && can('blog.publish')) ||
                (b.status === 'published' && can('blog.unpublish'))) && (
                <button
                  type="button"
                  onClick={() => togglePublish(b)}
                  className="border border-[#D4D4D4] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] hover:border-[#080808]"
                >
                  {b.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              )}
              {can('blog.delete') && (
                <button
                  type="button"
                  onClick={() => setDelTarget(b)}
                  className="border border-[#B91C1C] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#B91C1C]"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(delTarget)}
        title="Delete Blog Post?"
        message={`Permanently delete "${delTarget?.title}"?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDelTarget(null)}
      />
    </div>
  );
}

/* ===========================
   B. PROJECTS MANAGEMENT
=========================== */
export function ProjectsAdminPage() {
  const { can } = useAuth();
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Business Websites',
    summary: '',
    location: 'India',
    year: '2026',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [delTarget, setDelTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await apiRequest('/api/admin/projects');
      setProjects(d.projects || []);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/projects', { method: 'POST', body: form });
        setMsg('Project draft created.');
      } else {
        await apiRequest(`/api/admin/projects/${editing}`, { method: 'PATCH', body: form });
        setMsg('Project updated.');
      }
      setEditing(null);
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const togglePublish = async (p) => {
    try {
      const op = p.status === 'published' ? 'unpublish' : 'publish';
      await apiRequest(`/api/admin/projects/${p.id}/${op}`, { method: 'POST', body: {} });
      setMsg(`Project ${op}ed.`);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module B &middot; Portfolio"
        title="Project Management"
        subtitle="Manage client and concept case studies."
        action={
          can('projects.create') && (
            <button
              type="button"
              onClick={() => {
                setEditing('new');
                setForm({ title: '', category: 'Business Websites', summary: '', location: 'India', year: '2026' });
              }}
              className="inline-flex items-center gap-2 bg-[#080808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-4 w-4" /> New Project
            </button>
          )
        }
      />

      {msg && <p role="status" className="border border-[#080808] bg-[#FFFFFF] p-3 text-xs">{msg}</p>}
      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      {editing && (
        <form onSubmit={save} className="border border-[#080808] bg-[#FFFFFF] p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Project Title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Project Summary"
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <div className="flex gap-3">
            <button type="submit" className="bg-[#080808] px-5 py-2 text-xs font-medium uppercase text-[#FFFFFF]">
              Save Project
            </button>
            <button type="button" onClick={() => setEditing(null)} className="border border-[#D4D4D4] px-4 py-2 text-xs uppercase">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="border border-[#080808] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                {p.status}
              </span>
              <h2 className="mt-2 font-editorial text-xl">{p.title}</h2>
              <p className="mt-1 text-xs text-[#595959]">{p.category} &middot; {p.summary}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {can('projects.edit') && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(p.id);
                    setForm({
                      title: p.title,
                      category: p.category,
                      summary: p.summary,
                      location: p.location,
                      year: p.year,
                    });
                  }}
                  className="border border-[#080808] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em]"
                >
                  Edit
                </button>
              )}
              {((p.status === 'draft' && can('projects.publish')) ||
                (p.status === 'published' && can('projects.unpublish'))) && (
                <button
                  type="button"
                  onClick={() => togglePublish(p)}
                  className="border border-[#D4D4D4] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em]"
                >
                  {p.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              )}
              {can('projects.delete') && (
                <button
                  type="button"
                  onClick={() => setDelTarget(p)}
                  className="border border-[#B91C1C] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#B91C1C]"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(delTarget)}
        title="Delete Project?"
        message={`Permanently remove "${delTarget?.title}"?`}
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          await apiRequest(`/api/admin/projects/${delTarget.id}`, { method: 'DELETE', body: {} });
          setDelTarget(null);
          await load();
        }}
        onCancel={() => setDelTarget(null)}
      />
    </div>
  );
}

/* ===========================
   C. TEAM MANAGEMENT
=========================== */
export function TeamAdminPage() {
  const { can } = useAuth();
  const [team, setTeam] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', role: '', bio: '', photo: '', photoAlt: '' });
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const d = await apiRequest('/api/admin/team');
      setTeam(d.team || []);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const moveMember = async (idx, dir) => {
    const next = [...team];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    try {
      const res = await apiRequest('/api/admin/team/reorder', {
        method: 'POST',
        body: { orderedIds: next.map((m) => m.id) },
      });
      setTeam(res.team || []);
    } catch (e) {
      setErr(e.message);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    const payload = {
      ...(can('team.edit') || editing === 'new'
        ? { name: form.name, role: form.role, bio: form.bio }
        : {}),
      ...(can('team.manage_photos') ? { photo: form.photo || null, photoAlt: form.photoAlt } : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/team', { method: 'POST', body: payload });
      } else {
        await apiRequest(`/api/admin/team/${editing}`, { method: 'PATCH', body: payload });
      }
      setEditing(null);
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module C &middot; Studio People"
        title="Team Management"
        subtitle="Manage team profiles, portrait imagery, and display ordering."
        action={
          can('team.create') && (
            <button
              type="button"
              onClick={() => {
                setEditing('new');
                setForm({ name: '', role: '', bio: '', photo: '', photoAlt: '' });
              }}
              className="inline-flex items-center gap-2 bg-[#080808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-4 w-4" /> Add Member
            </button>
          )
        }
      />

      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      {editing && (
        <form onSubmit={save} className="border border-[#080808] bg-[#FFFFFF] p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              disabled={editing !== 'new' && !can('team.edit')}
              placeholder="Member Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <input
              type="text"
              disabled={editing !== 'new' && !can('team.edit')}
              placeholder="Role / Title"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            disabled={editing !== 'new' && !can('team.edit')}
            placeholder="Biography"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          {can('team.manage_photos') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#E5E5E5] pt-4">
              <input
                type="text"
                placeholder="Portrait URL (e.g. /images/team-01.webp)"
                value={form.photo}
                onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                className="border border-[#D4D4D4] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Portrait Alt Text"
                value={form.photoAlt}
                onChange={(e) => setForm((f) => ({ ...f, photoAlt: e.target.value }))}
                className="border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          )}
          <div className="flex gap-3">
            <button type="submit" className="bg-[#080808] px-5 py-2 text-xs uppercase text-[#FFFFFF]">
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="border border-[#D4D4D4] px-4 py-2 text-xs uppercase">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {team.map((m, idx) => (
          <div key={m.id} className="border border-[#E5E5E5] bg-[#FFFFFF] p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#595959]">
                #{m.index} &middot; {m.role}
              </p>
              <h2 className="mt-1 font-editorial text-xl">{m.name}</h2>
              <p className="mt-1 text-xs text-[#595959]">{m.bio}</p>
            </div>
            <div className="flex items-center gap-2">
              {can('team.change_order') && (
                <>
                  <button
                    type="button"
                    aria-label={`Move ${m.name} up`}
                    onClick={() => moveMember(idx, -1)}
                    className="border border-[#D4D4D4] p-2 hover:border-[#080808]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${m.name} down`}
                    onClick={() => moveMember(idx, 1)}
                    className="border border-[#D4D4D4] p-2 hover:border-[#080808]"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              {(can('team.edit') || can('team.manage_photos')) && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(m.id);
                    setForm({
                      name: m.name,
                      role: m.role,
                      bio: m.bio,
                      photo: m.photo || '',
                      photoAlt: m.photoAlt || '',
                    });
                  }}
                  className="border border-[#080808] px-3 py-1.5 text-[11px] uppercase"
                >
                  Edit
                </button>
              )}
              {can('team.delete') && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/team/${m.id}`, { method: 'DELETE', body: {} });
                    await load();
                  }}
                  className="border border-[#B91C1C] p-2 text-[#B91C1C]"
                  aria-label={`Delete ${m.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===========================
   D. SERVICES MANAGEMENT
=========================== */
export function ServicesAdminPage() {
  const { can } = useAuth();
  const [services, setServices] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', summary: '', seoTitle: '', seoDescription: '' });
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const d = await apiRequest('/api/admin/services');
      setServices(d.services || []);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    const payload = {
      title: form.title,
      summary: form.summary,
      ...(can('services.manage_seo')
        ? { seoTitle: form.seoTitle, seoDescription: form.seoDescription }
        : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/services', { method: 'POST', body: payload });
      } else {
        await apiRequest(`/api/admin/services/${editing}`, { method: 'PATCH', body: payload });
      }
      setEditing(null);
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module D &middot; Offerings"
        title="Services Management"
        subtitle="Maintain agency service copy, publication state, and SEO metadata."
        action={
          can('services.create') && (
            <button
              type="button"
              onClick={() => {
                setEditing('new');
                setForm({ title: '', summary: '', seoTitle: '', seoDescription: '' });
              }}
              className="inline-flex items-center gap-2 bg-[#080808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-4 w-4" /> New Service
            </button>
          )
        }
      />

      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      {editing && (
        <form onSubmit={save} className="border border-[#080808] bg-[#FFFFFF] p-6 space-y-4">
          <input
            type="text"
            required
            placeholder="Service Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Summary"
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          {can('services.manage_seo') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="SEO Title"
                value={form.seoTitle}
                onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
                className="border border-[#D4D4D4] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="SEO Description"
                value={form.seoDescription}
                onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
                className="border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          )}
          <div className="flex gap-3">
            <button type="submit" className="bg-[#080808] px-5 py-2 text-xs uppercase text-[#FFFFFF]">
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="border border-[#D4D4D4] px-4 py-2 text-xs uppercase">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {services.map((s) => (
          <div key={s.id} className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#595959]">
                {s.number} &middot; {s.status}
              </span>
              <h2 className="mt-1 font-editorial text-xl">{s.title}</h2>
              <p className="mt-1 text-xs text-[#595959]">{s.summary}</p>
            </div>
            <div className="flex gap-2">
              {can('services.edit') && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(s.id);
                    setForm({
                      title: s.title,
                      summary: s.summary,
                      seoTitle: s.seoTitle || '',
                      seoDescription: s.seoDescription || '',
                    });
                  }}
                  className="border border-[#080808] px-3 py-1.5 text-[11px] uppercase"
                >
                  Edit
                </button>
              )}
              {can('services.publish') && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/services/${s.id}`, {
                      method: 'PATCH',
                      body: { status: s.status === 'published' ? 'draft' : 'published' },
                    });
                    await load();
                  }}
                  className="border border-[#D4D4D4] px-3 py-1.5 text-[11px] uppercase"
                >
                  {s.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              )}
              {can('services.delete') && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/services/${s.id}`, { method: 'DELETE', body: {} });
                    await load();
                  }}
                  className="border border-[#B91C1C] px-3 py-1.5 text-[11px] uppercase text-[#B91C1C]"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===========================
   E. MEDIA MANAGEMENT
=========================== */
export function MediaAdminPage() {
  const { can } = useAuth();
  const [media, setMedia] = useState([]);
  const [form, setForm] = useState({ title: '', url: '', altText: '', category: 'Editorial' });
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const d = await apiRequest('/api/admin/media');
      setMedia(d.media || []);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await apiRequest('/api/admin/media', { method: 'POST', body: form });
      setForm({ title: '', url: '', altText: '', category: 'Editorial' });
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module E &middot; Visual Assets"
        title="Media Management"
        subtitle="Register, curate, and maintain editorial imagery and alt descriptions."
      />

      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      {can('media.upload') && (
        <form onSubmit={handleUpload} className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Asset Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Image Path / URL"
            value={form.url}
            onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            className="border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Accessible Alt Text"
            value={form.altText}
            onChange={(e) => setForm((f) => ({ ...f, altText: e.target.value }))}
            className="border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <button type="submit" className="bg-[#080808] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
            Add Asset
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((m) => (
          <div key={m.id} className="border border-[#E5E5E5] bg-[#FFFFFF] p-4 space-y-2">
            <div className="aspect-[16/10] bg-[#F5F4F0] overflow-hidden">
              <img src={m.url} alt={m.altText || m.title} className="h-full w-full object-cover" />
            </div>
            <p className="font-medium text-sm">{m.title}</p>
            <p className="text-xs text-[#595959] truncate">{m.url}</p>
            {can('media.delete') && (
              <button
                type="button"
                onClick={async () => {
                  await apiRequest(`/api/admin/media/${m.id}`, { method: 'DELETE', body: {} });
                  await load();
                }}
                className="border border-[#B91C1C] px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#B91C1C]"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===========================
   F. SEO MANAGEMENT
=========================== */
export function SeoAdminPage() {
  const { can } = useAuth();
  const [seo, setSeo] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/seo')
      .then((d) => setSeo(d.seo))
      .catch((e) => setErr(e.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const body = {};
    if (can('seo.edit_metadata')) {
      body.defaultTitle = seo.defaultTitle;
      body.defaultDescription = seo.defaultDescription;
      body.titleTemplate = seo.titleTemplate;
    }
    if (can('seo.manage_robots')) {
      body.robotsTxt = seo.robotsTxt;
    }
    try {
      const d = await apiRequest('/api/admin/seo', { method: 'PATCH', body });
      setSeo(d.seo);
      setMsg('SEO configuration saved.');
    } catch (e2) {
      setErr(e2.message);
    }
  };

  if (!seo) return <p className="text-xs text-[#595959]">{err || 'Loading SEO settings...'}</p>;

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module F &middot; Search Architecture"
        title="SEO Management"
        subtitle="Global metadata, sitemaps, redirects, and robots.txt directives."
      />
      {msg && <p role="status" className="border border-[#080808] bg-[#FFFFFF] p-3 text-xs">{msg}</p>}
      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      <form onSubmit={save} className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 space-y-5 max-w-2xl">
        <div>
          <label className="block text-xs font-medium uppercase tracking-[0.14em]">Default Title</label>
          <input
            type="text"
            disabled={!can('seo.edit_metadata')}
            value={seo.defaultTitle}
            onChange={(e) => setSeo((s) => ({ ...s, defaultTitle: e.target.value }))}
            className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-[0.14em]">Default Description</label>
          <textarea
            rows={3}
            disabled={!can('seo.edit_metadata')}
            value={seo.defaultDescription}
            onChange={(e) => setSeo((s) => ({ ...s, defaultDescription: e.target.value }))}
            className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-[0.14em]">robots.txt Directives</label>
          <textarea
            rows={5}
            disabled={!can('seo.manage_robots')}
            value={seo.robotsTxt}
            onChange={(e) => setSeo((s) => ({ ...s, robotsTxt: e.target.value }))}
            className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 font-mono text-xs"
          />
        </div>
        {(can('seo.edit_metadata') || can('seo.manage_robots')) && (
          <button type="submit" className="bg-[#080808] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-[#FFFFFF]">
            Save SEO Settings
          </button>
        )}
      </form>
    </div>
  );
}

/* ===========================
   G. WEBSITE SETTINGS
=========================== */
export function SettingsAdminPage() {
  const { can } = useAuth();
  const [settings, setSettings] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/settings')
      .then((d) => setSettings(d.settings))
      .catch((e) => setErr(e.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const body = {};
    if (can('settings.edit')) {
      body.brandName = settings.brandName;
      body.tagline = settings.tagline;
      body.email = settings.email;
      body.phoneDisplay = settings.phoneDisplay;
      body.instagramUrl = settings.instagramUrl;
      body.linkedinUrl = settings.linkedinUrl;
    }
    if (can('settings.manage_integrations')) {
      body.gaMeasurementId = settings.gaMeasurementId;
      body.gscVerification = settings.gscVerification;
    }
    try {
      const d = await apiRequest('/api/admin/settings', { method: 'PATCH', body });
      setSettings(d.settings);
      setMsg('Website settings saved.');
    } catch (e2) {
      setErr(e2.message);
    }
  };

  if (!settings) return <p className="text-xs text-[#595959]">{err || 'Loading settings...'}</p>;

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module G &middot; Configuration"
        title="Website Settings"
        subtitle="Studio contact channels, branding copy, and analytics integrations."
      />
      {msg && <p role="status" className="border border-[#080808] bg-[#FFFFFF] p-3 text-xs">{msg}</p>}
      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      <form onSubmit={save} className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 space-y-5 max-w-2xl">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Brand Name</label>
            <input
              type="text"
              disabled={!can('settings.edit')}
              value={settings.brandName}
              onChange={(e) => setSettings((s) => ({ ...s, brandName: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Tagline</label>
            <input
              type="text"
              disabled={!can('settings.edit')}
              value={settings.tagline}
              onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Studio Email</label>
            <input
              type="email"
              disabled={!can('settings.edit')}
              value={settings.email}
              onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Phone Display</label>
            <input
              type="text"
              disabled={!can('settings.edit')}
              value={settings.phoneDisplay}
              onChange={(e) => setSettings((s) => ({ ...s, phoneDisplay: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {can('settings.manage_integrations') && (
          <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E5] pt-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">GA4 Measurement ID</label>
              <input
                type="text"
                value={settings.gaMeasurementId}
                onChange={(e) => setSettings((s) => ({ ...s, gaMeasurementId: e.target.value }))}
                className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">GSC Verification</label>
              <input
                type="text"
                value={settings.gscVerification}
                onChange={(e) => setSettings((s) => ({ ...s, gscVerification: e.target.value }))}
                className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {(can('settings.edit') || can('settings.manage_integrations')) && (
          <button type="submit" className="bg-[#080808] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-[#FFFFFF]">
            Save Website Settings
          </button>
        )}
      </form>
    </div>
  );
}
