'use client';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import PageEditor from '@/components/admin/PageEditor';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, X, Upload, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewStory() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [createdStory, setCreatedStory] = useState(null);
  const [activePage, setActivePage] = useState(1);
  const [newTag, setNewTag] = useState('');

  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    coverImage: '',
    author: '',
    category: '',
    tags: [],
    totalPages: 1,
    published: false,
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/tags').then(r => r.json()),
    ]).then(([catData, tagData]) => {
      setCategories(catData.categories || []);
      setAllTags(tagData.tags || []);
    });
  }, []);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const addTag = (tag) => {
    const t = tag.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !form.tags.includes(t)) {
      set('tags', [...form.tags, t]);
    }
    setNewTag('');
  };

  const removeTag = (t) => set('tags', form.tags.filter(x => x !== t));

  const handleCoverUpload = async (file) => {
    if (!file) return;
    setUploadingCover(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) set('coverImage', data.url);
    } catch { toast.error('Cover upload failed'); }
    setUploadingCover(false);
  };

  const handleCreateStory = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setCreatedStory(data.story);
        toast.success('Story created! Now add content to each page.');
      } else {
        toast.error(data.error || 'Failed to create story');
      }
    } catch { toast.error('Error creating story'); }
    setSaving(false);
  };

  const handleUpdateMeta = async () => {
    if (!createdStory) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/stories/${createdStory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) toast.success('Story updated!');
    } catch { toast.error('Error updating'); }
    setSaving(false);
  };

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
                New Story
              </h1>
            </div>
          </div>
          {createdStory && (
            <button
              onClick={() => router.push('/admin/dashboard/stories')}
              className="px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: '#7dc98a22', color: '#7dc98a', border: '1px solid #7dc98a44', fontFamily: 'Outfit, sans-serif' }}
            >
              ✓ Done — View All Stories
            </button>
          )}
        </div>

        {/* Story Metadata */}
        <div className="rounded-xl p-6 mb-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h2 className="font-semibold mb-5" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
            Story Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                Title *
              </label>
              <input type="text" value={form.title} onChange={e => set('title', e.target.value)}
                placeholder="Your story title" className="input-field" style={{ fontSize: '1.1rem' }} />
            </div>

            {/* Excerpt */}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                Excerpt / Tagline
              </label>
              <textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)}
                placeholder="A short description shown on story cards..." rows={2}
                className="input-field resize-none" />
            </div>

            {/* Author */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Author</label>
              <input type="text" value={form.author} onChange={e => set('author', e.target.value)}
                placeholder="Author name" className="input-field" />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className="input-field">
                <option value="">— Select Category —</option>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>

            {/* Total pages */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                Total Pages (1–100)
              </label>
              <input type="number" min={1} max={100} value={form.totalPages}
                onChange={e => set('totalPages', Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
                className="input-field" />
            </div>

            {/* Published */}
            <div className="flex items-center gap-3 pt-5">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={form.published} onChange={e => set('published', e.target.checked)} className="sr-only" />
                <div className="relative w-10 h-5 rounded-full transition-colors"
                  style={{ background: form.published ? 'var(--accent)' : 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <div className="absolute top-0.5 w-4 h-4 rounded-full transition-transform shadow"
                    style={{ background: '#fff', left: form.published ? 'calc(100% - 1.1rem)' : '2px' }} />
                </div>
              </label>
              <span className="text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}>
                {form.published ? 'Published (visible to readers)' : 'Draft (hidden from readers)'}
              </span>
            </div>

            {/* Cover image */}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                Cover Image
              </label>
              <div className="flex gap-3">
                <input type="text" value={form.coverImage} onChange={e => set('coverImage', e.target.value)}
                  placeholder="https://... or upload below" className="input-field flex-1" />
                <label className="flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-sm transition-all hover:opacity-80"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif', whiteSpace: 'nowrap' }}>
                  <input type="file" className="hidden" accept="image/*" onChange={e => handleCoverUpload(e.target.files?.[0])} />
                  {uploadingCover ? <Loader size={14} className="animate-spin" /> : <Upload size={14} />}
                  Upload
                </label>
              </div>
              {form.coverImage && (
                <img src={form.coverImage} alt="Cover preview" className="mt-3 h-32 w-full object-cover rounded-lg" />
              )}
            </div>

            {/* Tags */}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Tags</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.tags.map(t => (
                  <span key={t} className="tag-badge flex items-center gap-1"
                    style={{ background: 'var(--accent-glow)', borderColor: 'var(--border-accent)', color: 'var(--accent)' }}>
                    #{t}
                    <button onClick={() => removeTag(t)}><X size={10} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text" value={newTag} onChange={e => setNewTag(e.target.value)}
                  placeholder="Type a tag and press Enter"
                  className="input-field flex-1"
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(newTag); } }}
                />
                {allTags.length > 0 && (
                  <select className="input-field w-40" onChange={e => { if (e.target.value) { addTag(e.target.value); e.target.value = ''; } }}>
                    <option value="">+ Existing</option>
                    {allTags.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Create / Update button */}
          <div className="mt-6 flex justify-end">
            {!createdStory ? (
              <button onClick={handleCreateStory} disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-50"
                style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
                {saving ? 'Creating...' : 'Create Story'}
              </button>
            ) : (
              <button onClick={handleUpdateMeta} disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-50"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
                Update Details
              </button>
            )}
          </div>
        </div>

        {/* Page Content Editor */}
        {createdStory && (
          <div className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Page Content
              </h2>
              {/* Page tabs */}
              <div className="flex items-center gap-1 flex-wrap">
                {Array.from({ length: form.totalPages }).map((_, i) => (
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
              </div>
            </div>

            <div className="text-xs mb-4 p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
              <strong style={{ color: 'var(--accent)' }}>Editing Page {activePage}</strong>
              {' '}— Add text blocks and image blocks. Text blocks support HTML tags like{' '}
              <code style={{ background: 'var(--bg-card)', padding: '0 0.3em', borderRadius: '3px' }}>&lt;h2&gt;</code>,{' '}
              <code style={{ background: 'var(--bg-card)', padding: '0 0.3em', borderRadius: '3px' }}>&lt;blockquote&gt;</code>,{' '}
              <code style={{ background: 'var(--bg-card)', padding: '0 0.3em', borderRadius: '3px' }}>&lt;b&gt;</code>,{' '}
              <code style={{ background: 'var(--bg-card)', padding: '0 0.3em', borderRadius: '3px' }}>&lt;i&gt;</code>
            </div>

            <PageEditor
              key={activePage}
              storyId={createdStory.id}
              pageNumber={activePage}
              initialContent={[]}
            />
          </div>
        )}
      </main>
    </div>
  );
}
