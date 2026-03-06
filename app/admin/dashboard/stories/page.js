'use client';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Link from 'next/link';
import { Plus, Edit3, Trash2, Eye, EyeOff, BookOpen, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '@/lib/utils';

export default function AdminStories() {
  const [stories, setStories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/stories?admin=true').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(([storiesData, catData]) => {
      setStories(storiesData.stories || []);
      const map = {};
      (catData.categories || []).forEach(c => { map[c.slug] = c; });
      setCategories(map);
      setLoading(false);
    });
  }, []);

  const togglePublish = async (story) => {
    const res = await fetch(`/api/stories/${story.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !story.published }),
    });
    if (res.ok) {
      setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: !s.published } : s));
      toast.success(story.published ? 'Story unpublished' : 'Story published!');
    }
  };

  const deleteStory = async (story) => {
    if (!confirm(`Delete "${story.title}"? This cannot be undone.`)) return;
    setDeleting(story.id);
    const res = await fetch(`/api/stories/${story.id}`, { method: 'DELETE' });
    if (res.ok) {
      setStories(prev => prev.filter(s => s.id !== story.id));
      toast.success('Story deleted');
    } else {
      toast.error('Failed to delete');
    }
    setDeleting(null);
  };

  const filtered = stories.filter(s =>
    s.title?.toLowerCase().includes(search.toLowerCase()) ||
    s.author?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <AdminSidebar />
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
              Stories
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
              {stories.length} total · {stories.filter(s => s.published).length} published
            </p>
          </div>
          <Link
            href="/admin/dashboard/stories/new"
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm"
            style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}
          >
            <Plus size={16} />
            New Story
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search stories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>

        {/* Table */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          {/* Header */}
          <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold uppercase tracking-wider"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', borderBottom: '1px solid var(--border)' }}>
            <div className="col-span-5">Title</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Pages</div>
            <div className="col-span-1">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="px-4 py-4 shimmer" style={{ height: '64px', borderBottom: '1px solid var(--border)' }} />
            ))
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center" style={{ background: 'var(--bg-card)' }}>
              <BookOpen size={32} className="mx-auto mb-3 opacity-20" style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', fontSize: '0.875rem' }}>
                {search ? 'No matching stories' : 'No stories yet.'}
              </p>
            </div>
          ) : (
            filtered.map((story, i) => {
              const cat = categories[story.category];
              return (
                <div
                  key={story.id}
                  className="grid grid-cols-12 gap-4 px-4 py-4 items-center transition-colors"
                  style={{
                    background: 'var(--bg-card)',
                    borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                  }}
                >
                  {/* Title */}
                  <div className="col-span-5">
                    <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                      {story.title}
                    </p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                      by {story.author} · {formatDate(story.createdAt)}
                    </p>
                  </div>

                  {/* Category */}
                  <div className="col-span-2">
                    {cat ? (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: cat.color + '22', color: cat.color, fontFamily: 'Outfit, sans-serif' }}>
                        {cat.name}
                      </span>
                    ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif' }}>—</span>}
                  </div>

                  {/* Pages */}
                  <div className="col-span-2">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}>
                      {story.totalPages} page{story.totalPages !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="col-span-1">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: story.published ? 'rgba(125,201,138,0.15)' : 'rgba(160,160,160,0.1)',
                        color: story.published ? '#7dc98a' : 'var(--text-muted)',
                        fontFamily: 'Outfit, sans-serif',
                      }}
                    >
                      {story.published ? 'Live' : 'Draft'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      onClick={() => togglePublish(story)}
                      title={story.published ? 'Unpublish' : 'Publish'}
                      className="w-7 h-7 flex items-center justify-center rounded-lg transition-all hover:opacity-70"
                      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
                    >
                      {story.published
                        ? <EyeOff size={12} style={{ color: 'var(--text-muted)' }} />
                        : <Eye size={12} style={{ color: '#7dc98a' }} />
                      }
                    </button>
                    <Link
                      href={`/admin/dashboard/stories/${story.id}/edit`}
                      className="w-7 h-7 flex items-center justify-center rounded-lg transition-all hover:opacity-70"
                      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
                    >
                      <Edit3 size={12} style={{ color: 'var(--accent)' }} />
                    </Link>
                    <button
                      onClick={() => deleteStory(story)}
                      disabled={deleting === story.id}
                      className="w-7 h-7 flex items-center justify-center rounded-lg transition-all hover:opacity-70 disabled:opacity-50"
                      style={{ background: 'rgba(224,123,84,0.1)', border: '1px solid rgba(224,123,84,0.2)' }}
                    >
                      <Trash2 size={12} style={{ color: '#e07b54' }} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
