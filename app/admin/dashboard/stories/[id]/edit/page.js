'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import PageEditor from '@/components/admin/PageEditor';
import { ArrowLeft, Save, Loader, ExternalLink, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditStory() {
  const { id } = useParams();
  const router = useRouter();
  const [story, setStory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [pageContents, setPageContents] = useState({});
  const [activePage, setActivePage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [form, setForm] = useState({});

  useEffect(() => {
    Promise.all([
      fetch(`/api/stories/${id}`).then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/tags').then(r => r.json()),
    ]).then(([storyData, catData, tagData]) => {
      if (storyData.story) {
        setStory(storyData.story);
        setForm(storyData.story);
      }
      setCategories(catData.categories || []);
      setAllTags(tagData.tags || []);
      setLoading(false);
    });
  }, [id]);

  // Load page content when switching pages
  useEffect(() => {
    if (!story || pageContents[activePage] !== undefined) return;
    fetch(`/api/stories/${id}?page=${activePage}`)
      .then(r => r.json())
      .then(data => {
        setPageContents(prev => ({ ...prev, [activePage]: data.page?.content || [] }));
      });
  }, [activePage, story, id]);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const addTag = (tag) => {
    const t = tag.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !form.tags?.includes(t)) set('tags', [...(form.tags || []), t]);
    setNewTag('');
  };

  const handleCoverUpload = async (file) => {
    if (!file) return;
    setUploadingCover(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) set('coverImage', data.url);
    } catch { toast.error('Upload failed'); }
    setUploadingCover(false);
  };

  const handleSaveMeta = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/stories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const data = await res.json();
        setStory(data.story);
        toast.success('Story details updated!');
      } else toast.error('Failed to update');
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

  if (loading) return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <AdminSidebar />
      <main className="flex-1 p-8 flex items-center justify-center">
        <Loader size={24} className="animate-spin" style={{ color: 'var(--accent)' }} />
      </main>
    </div>
  );

  const totalPages = form.totalPages || 1;

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <AdminSidebar />
      <main className="flex-1 p-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()}
              className="w-9 h-9 flex items-center justify-center rounded-lg"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <ArrowLeft size={16} style={{ color: 'var(--text-secondary)' }} />
            </button>
            <div>
              <h1 className="font-display text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
                Edit Story
              </h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                {story?.title}
              </p>
            </div>
          </div>
          {story?.slug && (
            <a href={`/story/${story.slug}`} target="_blank" rel="noopener"
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-70"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}>
              <ExternalLink size={12} />
              Preview
            </a>
          )}
        </div>

        {/* Metadata card */}
        <div className="rounded-xl p-6 mb-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h2 className="font-semibold mb-5" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>Story Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Title *</label>
              <input type="text" value={form.title || ''} onChange={e => set('title', e.target.value)}
                className="input-field" style={{ fontSize: '1.1rem' }} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Excerpt</label>
              <textarea value={form.excerpt || ''} onChange={e => set('excerpt', e.target.value)}
                rows={2} className="input-field resize-none" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Author</label>
              <input type="text" value={form.author || ''} onChange={e => set('author', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Category</label>
              <select value={form.category || ''} onChange={e => set('category', e.target.value)} className="input-field">
                <option value="">— Select Category —</option>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Total Pages</label>
              <input type="number" min={1} max={100} value={form.totalPages || 1}
                onChange={e => set('totalPages', Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
                className="input-field" />
            </div>
            <div className="flex items-center gap-3 pt-5">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={!!form.published} onChange={e => set('published', e.target.checked)} className="sr-only" />
                <div className="relative w-10 h-5 rounded-full transition-colors"
                  style={{ background: form.published ? 'var(--accent)' : 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div className="absolute top-0.5 w-4 h-4 rounded-full transition-transform shadow"
                    style={{ background: '#fff', left: form.published ? 'calc(100% - 1.1rem)' : '2px' }} />
                </div>
              </label>
              <span className="text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}>
                {form.published ? 'Published' : 'Draft'}
              </span>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Cover Image</label>
              <div className="flex gap-3">
                <input type="text" value={form.coverImage || ''} onChange={e => set('coverImage', e.target.value)}
                  placeholder="https://..." className="input-field flex-1" />
                <label className="flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-sm"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif', whiteSpace: 'nowrap' }}>
                  <input type="file" className="hidden" accept="image/*" onChange={e => handleCoverUpload(e.target.files?.[0])} />
                  {uploadingCover ? <Loader size={14} className="animate-spin" /> : <Upload size={14} />}
                  Upload
                </label>
              </div>
              {form.coverImage && <img src={form.coverImage} alt="Cover" className="mt-3 h-32 w-full object-cover rounded-lg" />}
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Tags</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(form.tags || []).map(t => (
                  <span key={t} className="tag-badge flex items-center gap-1"
                    style={{ background: 'var(--accent-glow)', borderColor: 'var(--border-accent)', color: 'var(--accent)' }}>
                    #{t} <button onClick={() => set('tags', form.tags.filter(x => x !== t))}><X size={10} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={newTag} onChange={e => setNewTag(e.target.value)}
                  placeholder="Type a tag and press Enter" className="input-field flex-1"
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(newTag); } }} />
                {allTags.length > 0 && (
                  <select className="input-field w-40" onChange={e => { if (e.target.value) { addTag(e.target.value); e.target.value = ''; } }}>
                    <option value="">+ Existing</option>
                    {allTags.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                  </select>
                )}
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button onClick={handleSaveMeta} disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-sm"
              style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}>
              {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? 'Saving...' : 'Save Details'}
            </button>
          </div>
        </div>

        {/* Page editor */}
        <div className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
              Page Content
            </h2>
            <div className="flex flex-wrap gap-1 max-w-md justify-end">
              {Array.from({ length: Math.min(totalPages, 50) }).map((_, i) => (
                <button key={i + 1} onClick={() => setActivePage(i + 1)}
                  className="w-8 h-8 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: activePage === i + 1 ? 'var(--accent)' : 'var(--bg-elevated)',
                    color: activePage === i + 1 ? 'var(--bg-primary)' : 'var(--text-muted)',
                    border: `1px solid ${activePage === i + 1 ? 'var(--accent)' : 'var(--border)'}`,
                    fontFamily: 'Outfit, sans-serif',
                  }}>
                  {i + 1}
                </button>
              ))}
              {totalPages > 50 && (
                <div className="flex items-center gap-1">
                  <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Go to:</span>
                  <input type="number" min={1} max={totalPages} defaultValue={activePage} className="input-field w-16 text-center py-1"
                    onKeyDown={e => { if (e.key === 'Enter') setActivePage(Math.min(totalPages, Math.max(1, parseInt(e.target.value) || 1))); }} />
                </div>
              )}
            </div>
          </div>

          <PageEditor
            key={`${id}-${activePage}`}
            storyId={id}
            pageNumber={activePage}
            initialContent={pageContents[activePage] || []}
          />
        </div>
      </main>
    </div>
  );
}
