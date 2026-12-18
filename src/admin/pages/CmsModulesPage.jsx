import { RelatedContent, PreviewFields } from '../components/RelatedContent';
import { MediaPicker, prepareImage } from '../components/MediaPicker';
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

const linesToArray = (text) =>
  String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const csvToArray = (text) =>
  String(text || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

/* ===========================
   A. BLOGS MANAGEMENT
=========================== */
export function BlogsAdminPage() {
  const { can } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'Website Development',
    readTime: '4 min read',
    publishedLabel: 'Studio Essay',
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
      slug: '',
      category: 'Website Development',
      readTime: '4 min read',
      publishedLabel: 'Studio Essay',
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
      relatedServiceSlug: b.relatedServiceSlug,
      relatedProjectSlugs: b.relatedProjectSlugs,

      slug: b.slug,
      category: b.category,
      readTime: b.readTime || '4 min read',
      publishedLabel: b.publishedLabel || 'Studio Essay',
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
      ...(editing === 'new' && form.slug ? { slug: form.slug } : {}),
      category: form.category,
      readTime: form.readTime,
      publishedLabel: form.publishedLabel,
      excerpt: form.excerpt,
      body: form.body,
      relatedServiceSlug: form.relatedServiceSlug,
      relatedProjectSlugs: form.relatedProjectSlugs,

      ...(can('blog.manage_seo')
        ? { seoTitle: form.seoTitle, seoDescription: form.seoDescription }
        : {}),
      ...(editing === 'new' && can('blog.publish') ? { status: form.status } : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/blogs', { method: 'POST', body: payload });
        setMsg(
          form.status === 'published'
            ? 'Blog created and published to the live website.'
            : 'Blog draft saved.',
        );
      } else {
        await apiRequest(`/api/admin/blogs/${editing}`, { method: 'PATCH', body: payload });
        setMsg('Blog updated and synced.');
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
      setMsg(`Blog ${op === 'publish' ? 'published to live site' : 'unpublished (reverted to draft)'}.`);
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
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                URL Slug {editing === 'new' ? '(optional)' : '(locked)'}
              </label>
              <input
                type="text"
                disabled={editing !== 'new'}
                placeholder="auto-generated-from-title"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm disabled:bg-[#F5F4F0]"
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em]">Label</label>
                <input
                  type="text"
                  value={form.publishedLabel}
                  onChange={(e) => setForm((f) => ({ ...f, publishedLabel: e.target.value }))}
                  className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em]">Read Time</label>
                <input
                  type="text"
                  value={form.readTime}
                  onChange={(e) => setForm((f) => ({ ...f, readTime: e.target.value }))}
                  className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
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
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">
              Body Paragraphs (separate paragraphs with a blank line)
            </label>
            <textarea
              rows={5}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-neutral-600">
              Add <code>## Heading</code> or <code>### Subheading</code> in a separate paragraph to build the article guide.
              Link to a published post with <code>[descriptive text](/insights/post-slug)</code>.
            </p>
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
          <RelatedContent form={form} setForm={setForm} groups={{'relatedServiceSlug': 'services', 'relatedProjectSlugs': 'projects'}}/>
          {editing === 'new' && can('blog.publish') && (
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="mt-1 border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option value="draft">Draft (hidden from public site)</option>
                <option value="published">Published (live immediately)</option>
              </select>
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
                <span className="text-xs text-[#595959]">{b.category} &middot; /insights/{b.slug}</span>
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
    slug: '',
    category: 'Business Websites',
    statusLabel: 'Concept Showcase',
    summary: '',
    location: 'India',
    year: '2026',
    imageBase: '/images/portfolio-business',
    imageAlt: '',
    objectivesText: '',
    servicesDeliveredText: '',
    technologiesText: '',
    seoTitle: '',
    seoDescription: '',
    status: 'draft',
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
    setMsg('');
    const payload = {
      title: form.title,
      ...(editing === 'new' && form.slug ? { slug: form.slug } : {}),
      category: form.category,
      statusLabel: form.statusLabel,
      summary: form.summary,
      location: form.location,
      year: form.year,
      imageBase: form.imageBase,
      liveUrl: form.liveUrl?.trim() || '',
      mockup: form.mockup ? { ...form.mockup, liveUrl: form.liveUrl?.trim() || '' } : undefined,
      serviceSlugs: form.serviceSlugs,

      imageAlt: form.imageAlt || form.title,
      objectives: linesToArray(form.objectivesText),
      servicesDelivered: linesToArray(form.servicesDeliveredText),
      technologies: csvToArray(form.technologiesText),
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      ...(editing === 'new' && can('projects.publish') ? { status: form.status } : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/projects', { method: 'POST', body: payload });
        setMsg(
          form.status === 'published'
            ? 'Project created and published to the live website.'
            : 'Project draft created.',
        );
      } else {
        await apiRequest(`/api/admin/projects/${editing}`, { method: 'PATCH', body: payload });
        setMsg('Project updated and synced.');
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
                setForm({
                  title: '',
                  slug: '',
                  category: 'Business Websites',
                  statusLabel: 'Concept Showcase',
                  summary: '',
                  location: 'India',
                  year: '2026',
                  imageBase: '/images/portfolio-business',
                  imageAlt: '',
                  objectivesText: '',
                  servicesDeliveredText: '',
                  technologiesText: 'React, Tailwind CSS',
                  seoTitle: '',
                  seoDescription: '',
                  status: 'draft',
                });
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
          <h2 className="font-editorial text-xl">
            {editing === 'new' ? 'Create Project' : 'Edit Project'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Project Title *</label>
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
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Badge / Status Label</label>
              <input
                type="text"
                value={form.statusLabel}
                onChange={(e) => setForm((f) => ({ ...f, statusLabel: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                Image Path / URL
              </label>
              <input
                type="text"
                value={form.imageBase}
                onChange={(e) => setForm((f) => ({ ...f, imageBase: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
              <MediaPicker onPick={item=>setForm(f=>({...f,imageBase:item.url,imageAlt:item.altText || item.title}))}/>
            </div>
            <label className="block text-xs uppercase tracking-wider">Live website URL
              <input type="url" pattern="https://.+" placeholder="https://" value={form.liveUrl || ''}
                onChange={e => setForm({...form, liveUrl: e.target.value})}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm" />
            </label>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Image Alt Text</label>
              <input
                type="text"
                value={form.imageAlt}
                onChange={(e) => setForm((f) => ({ ...f, imageAlt: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Project Summary</label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                Objectives (one per line)
              </label>
              <textarea
                rows={3}
                value={form.objectivesText}
                onChange={(e) => setForm((f) => ({ ...f, objectivesText: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                Services Delivered (one per line)
              </label>
              <textarea
                rows={3}
                value={form.servicesDeliveredText}
                onChange={(e) => setForm((f) => ({ ...f, servicesDeliveredText: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.technologiesText}
                onChange={(e) => setForm((f) => ({ ...f, technologiesText: e.target.value }))}
                className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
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

          <RelatedContent form={form} setForm={setForm} groups={{'serviceSlugs': 'services'}}/>
          <PreviewFields form={form} setForm={setForm}/>
          {editing === 'new' && can('projects.publish') && (
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em]">Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="mt-1 border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option value="draft">Draft (hidden from public site)</option>
                <option value="published">Published (live immediately)</option>
              </select>
            </div>
          )}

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
              <span className="ml-2 text-xs text-[#595959]">/work/{p.slug}</span>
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
      serviceSlugs: p.serviceSlugs,

                      slug: p.slug,
                      mockup: p.mockup,
                      liveUrl: p.mockup?.liveUrl || '',
                      category: p.category,
                      statusLabel: p.statusLabel || 'Concept Showcase',
                      summary: p.summary,
                      location: p.location,
                      year: p.year,
                      imageBase: p.imageBase || '/images/portfolio-business',
                      imageAlt: p.imageAlt || '',
                      objectivesText: (p.objectives || []).join('\n'),
                      servicesDeliveredText: (p.servicesDelivered || []).join('\n'),
                      technologiesText: (p.technologies || []).join(', '),
                      seoTitle: p.seoTitle || '',
                      seoDescription: p.seoDescription || '',
                      status: p.status,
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
          setMsg('Project deleted.');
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
  const [form, setForm] = useState({ name: '', role: '', bio: '', photo: '', photoAlt: '', isPlaceholder: false });
  const [msg, setMsg] = useState('');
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
      setMsg('Team order updated.');
    } catch (e) {
      setErr(e.message);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const payload = {
      ...(can('team.edit') || editing === 'new'
        ? { name: form.name, role: form.role, bio: form.bio, serviceSlug:form.serviceSlug, isPlaceholder: form.isPlaceholder }
        : {}),
      ...(can('team.manage_photos') ? { photo: form.photo || null, photoAlt: form.photoAlt } : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/team', { method: 'POST', body: payload });
        setMsg('Team member added.');
      } else {
        await apiRequest(`/api/admin/team/${editing}`, { method: 'PATCH', body: payload });
        setMsg('Team member updated.');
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
                setForm({ name: '', role: '', bio: '', photo: '', photoAlt: '', isPlaceholder: false });
              }}
              className="inline-flex items-center gap-2 bg-[#080808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-4 w-4" /> Add Member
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
          {(editing === 'new' || can('team.edit')) && <RelatedContent form={form} setForm={setForm} groups={{ serviceSlug:'services' }}/>}
          {can('team.edit') && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!form.isPlaceholder}
                onChange={e => setForm(f => ({ ...f, isPlaceholder: !e.target.checked }))} />
              Show this profile on the About page
            </label>
          )}
          {can('team.manage_photos') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#E5E5E5] pt-4">
              <input
                type="text"
                placeholder="Portrait URL (e.g. /images/team-01.webp)"
                value={form.photo}
                onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                className="border border-[#D4D4D4] px-3 py-2 text-sm"
              />
              <MediaPicker onPick={item=>setForm(f=>({...f,photo:item.url,photoAlt:item.altText || item.title}))}/>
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
                      serviceSlug:m.serviceSlug,
                      bio: m.bio,
                      photo: m.photo || '',
                      photoAlt: m.photoAlt || '',
                      isPlaceholder: Boolean(m.isPlaceholder),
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
                    setMsg('Team member deleted.');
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
  const [form, setForm] = useState({
    title: '',
    shortTitle: '',
    summary: '',
    intro: '',
    deliverablesText: '',
    processText: '',
    businessValue: '',
    technologiesText: '',
    seoTitle: '',
    seoDescription: '',
    status: 'published',
  });
  const [msg, setMsg] = useState('');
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
    setMsg('');
    const payload = {
      title: form.title,
      number:form.number,
      shortTitle: form.shortTitle || form.title,
      relatedProjects: form.relatedProjects,
      relatedInsights: form.relatedInsights,

      summary: form.summary,
      intro: form.intro,
      deliverables: linesToArray(form.deliverablesText),
      process: linesToArray(form.processText),
      businessValue: form.businessValue,
      technologies: csvToArray(form.technologiesText),
      ...(can('services.manage_seo')
        ? { seoTitle: form.seoTitle, seoDescription: form.seoDescription }
        : {}),
      ...(editing === 'new' && can('services.publish') ? { status: form.status } : {}),
    };
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/services', { method: 'POST', body: payload });
        setMsg('Service created.');
      } else {
        await apiRequest(`/api/admin/services/${editing}`, { method: 'PATCH', body: payload });
        setMsg('Service updated and synced.');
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
        subtitle="Maintain agency service copy, deliverables, publication state, and SEO metadata."
        action={
          can('services.create') && (
            <button
              type="button"
              onClick={() => {
                setEditing('new');
                setForm({
                  title: '',
                  shortTitle: '',
                  summary: '',
                  intro: '',
                  deliverablesText: '',
                  processText: '',
                  businessValue: '',
                  technologiesText: '',
                  seoTitle: '',
                  seoDescription: '',
                  status: 'published',
                });
              }}
              className="inline-flex items-center gap-2 bg-[#080808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              <Plus className="h-4 w-4" /> New Service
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
              placeholder="Service Title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Short Title"
              value={form.shortTitle}
              onChange={(e) => setForm((f) => ({ ...f, shortTitle: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Summary (shown on Home & cards)"
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Intro Paragraph (shown on Services page)"
            value={form.intro}
            onChange={(e) => setForm((f) => ({ ...f, intro: e.target.value }))}
            className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <textarea
              rows={3}
              placeholder="Deliverables (one per line)"
              value={form.deliverablesText}
              onChange={(e) => setForm((f) => ({ ...f, deliverablesText: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Process Steps (one per line)"
              value={form.processText}
              onChange={(e) => setForm((f) => ({ ...f, processText: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Business Value Statement"
              value={form.businessValue}
              onChange={(e) => setForm((f) => ({ ...f, businessValue: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Technologies (comma-separated)"
              value={form.technologiesText}
              onChange={(e) => setForm((f) => ({ ...f, technologiesText: e.target.value }))}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <RelatedContent form={form} setForm={setForm} groups={{'relatedProjects': 'projects', 'relatedInsights': 'blogs'}}/>
          <label className="block text-sm">Display order
            <input className="ml-2 border p-2" placeholder="01" value={form.number || ''} onChange={e=>setForm(f=>({...f,number:e.target.value}))}/>
          </label>
          {editing==='new' && can('services.publish') && <label className="block text-sm">Initial status
            <select className="ml-3 border p-2" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              <option value="draft">Draft</option><option value="published">Published</option>
            </select>
          </label>}
          {can('services.manage_seo') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#E5E5E5] pt-4">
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
                {s.number} &middot; {s.status} &middot; /services/{s.slug}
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
      relatedProjects: s.relatedProjects,
      relatedInsights: s.relatedInsights,

                      number:s.number,
                      shortTitle: s.shortTitle || s.title,
                      summary: s.summary,
                      intro: s.intro || '',
                      deliverablesText: (s.deliverables || []).join('\n'),
                      processText: (s.process || []).join('\n'),
                      businessValue: s.businessValue || '',
                      technologiesText: (s.technologies || []).join(', '),
                      seoTitle: s.seoTitle || '',
                      seoDescription: s.seoDescription || '',
                      status: s.status,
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
                    setMsg('Service visibility updated.');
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
                    setMsg('Service deleted.');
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
  const [file,setFile] = useState(null);
  const [busy,setBusy] = useState(false);
  const [editing,setEditing] = useState('');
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
      setBusy(true);
      const content = file ? await prepareImage(file) : undefined;
      await apiRequest('/api/admin/media' + (editing ? '/' + editing : ''), {
        method: editing ? 'PATCH' : 'POST', body:{...form,content}
      });
      setEditing('');
      setFile(null);
      e.target.reset();
      setForm({ title: '', url: '', altText: '', category: 'Editorial' });
      await load();
    } catch (e2) {
      setErr(e2.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        eyebrow="Module E &middot; Visual Assets"
        title="Media Management"
        subtitle="Register, curate, and maintain editorial imagery and alt descriptions."
      />

      {err && <p role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">{err}</p>}

      {(can('media.upload') || editing) && (
        <form onSubmit={handleUpload} className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          {!editing && <label className="text-sm sm:col-span-4">Choose a public photo or supply an image URL below. Photos are resized before upload.
            <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-3 block w-full border p-3" onChange={e=>{
              const image=e.target.files?.[0];
              setFile(image);
              if (image) setForm(f=>({...f,title:f.title || image.name.replace(/\.[^.]+$/,''),url:''}));
            }}/>
          </label>}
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
            required={!file}
            disabled={!!file || !!editing}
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
          <button disabled={busy} type="submit" className="bg-[#080808] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
            {busy?'Saving…':editing?'Save asset':'Add Asset'}
          </button>
          {editing && <button type="button" onClick={()=>{setEditing('');setForm({title:'',url:'',altText:'',category:'Editorial'});}}>Cancel</button>}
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
            <button type="button" className="mr-3 text-sm underline" onClick={()=>navigator.clipboard.writeText(m.url).catch(()=>setErr('Copy the path shown above.'))}>Copy path</button>
            {can('media.edit') && <button className="mr-3 text-sm underline" onClick={()=>{setEditing(m.id);setForm(m);setFile(null);window.scrollTo(0,0);}}>Edit</button>}
            {can('media.delete') && (
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete this asset? Replace it on any pages using it first.')) return;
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
      body.ogImage = seo.ogImage;
    }
    if (can('seo.manage_sitemaps')) body.sitemapConfig=seo.sitemapConfig;
    if (can('seo.manage_robots')) {
      body.robotsTxt = seo.robotsTxt;
    }
    try {
      const d = await apiRequest('/api/admin/seo', { method: 'PATCH', body });
      setSeo(d.seo);
      setMsg('SEO configuration saved and synced.');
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
        subtitle="Global metadata, Open Graph image, sitemaps, and robots.txt directives."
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Title Template</label>
            <input
              type="text"
              disabled={!can('seo.edit_metadata')}
              value={seo.titleTemplate}
              onChange={(e) => setSeo((s) => ({ ...s, titleTemplate: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Default OG Image</label>
            <input
              type="text"
              disabled={!can('seo.edit_metadata')}
              value={seo.ogImage}
              onChange={(e) => setSeo((s) => ({ ...s, ogImage: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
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
        {can('seo.manage_sitemaps') && <fieldset className="space-y-2 text-sm">
          <legend className="mb-2 font-medium">Include published pages in the sitemap</legend>
          {['Services','Projects','Insights'].map(title=>{
            const key='include'+title;
            return <label className="flex gap-2" key={key}><input type="checkbox" checked={seo.sitemapConfig?.[key] !== false}
              onChange={e=>setSeo(s=>({...s,sitemapConfig:{...s.sitemapConfig,[key]:e.target.checked}}))}/>{title}</label>;
          })}
        </fieldset>}
        {(can('seo.edit_metadata') || can('seo.manage_robots') || can('seo.manage_sitemaps')) && (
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
      body.headline = settings.headline;
      body.location = settings.location;
      body.email = settings.email;
      body.phoneDisplay = settings.phoneDisplay;
      body.whatsappNumber = settings.whatsappNumber;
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
      setMsg('Website settings saved and synced to the public website.');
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
        subtitle="Studio contact channels, branding copy, social URLs, and analytics integrations."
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
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Hero Headline</label>
            <input
              type="text"
              disabled={!can('settings.edit')}
              value={settings.headline}
              onChange={(e) => setSettings((s) => ({ ...s, headline: e.target.value }))}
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
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Location</label>
            <input
              type="text"
              disabled={!can('settings.edit')}
              value={settings.location}
              onChange={(e) => setSettings((s) => ({ ...s, location: e.target.value }))}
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
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">WhatsApp Number</label>
            <input
              type="text"
              disabled={!can('settings.edit')}
              value={settings.whatsappNumber}
              onChange={(e) => setSettings((s) => ({ ...s, whatsappNumber: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">Instagram URL</label>
            <input
              type="url"
              disabled={!can('settings.edit')}
              value={settings.instagramUrl}
              onChange={(e) => setSettings((s) => ({ ...s, instagramUrl: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.14em]">LinkedIn URL</label>
            <input
              type="url"
              disabled={!can('settings.edit')}
              value={settings.linkedinUrl}
              onChange={(e) => setSettings((s) => ({ ...s, linkedinUrl: e.target.value }))}
              className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {can('settings.manage_integrations') && (
          <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E5] pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ga-id" className="block text-xs font-medium uppercase tracking-[0.14em]">GA4 Measurement ID</label>
              <input
                type="text"
                id="ga-id"
                placeholder="G-XXXXXXXXXX"
                value={settings.gaMeasurementId}
                onChange={(e) => setSettings((s) => ({ ...s, gaMeasurementId: e.target.value }))}
                className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gsc-tag" className="block text-xs font-medium uppercase tracking-[0.14em]">Search Console verification</label>
              <input
                type="text"
                id="gsc-tag"
                placeholder="HTML tag content value only"
                value={settings.gscVerification}
                onChange={(e) => setSettings((s) => ({ ...s, gscVerification: e.target.value }))}
                className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
            <p className="break-words text-sm leading-6 text-neutral-600 sm:col-span-2">
              Use the web stream ID from <a className="underline" href="https://analytics.google.com/" target="_blank" rel="noreferrer">Google Analytics</a>.
              {' '}For a domain verified by DNS, leave the verification field empty.
              {' '}After connecting your domain, submit https://www.brandbuddies.co.in/sitemap.xml
              {' '}in <a className="underline" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Search Console</a>.
            </p>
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
