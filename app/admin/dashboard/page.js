'use client';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Link from 'next/link';
import { BookOpen, FolderOpen, Tag, Eye, Plus, Edit3 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ stories: 0, categories: 0, tags: 0, published: 0 });
  const [recentStories, setRecentStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/stories?admin=true').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/tags').then(r => r.json()),
    ]).then(([storiesData, catData, tagData]) => {
      const stories = storiesData.stories || [];
      setStats({
        stories: stories.length,
        categories: (catData.categories || []).length,
        tags: (tagData.tags || []).length,
        published: stories.filter(s => s.published).length,
      });
      setRecentStories(stories.slice(0, 5));
      setLoading(false);
    });
  }, []);

  const statCards = [
    { label: 'Total Stories', value: stats.stories, icon: BookOpen, color: '#d4a843' },
    { label: 'Published', value: stats.published, icon: Eye, color: '#7dc98a' },
    { label: 'Categories', value: stats.categories, icon: FolderOpen, color: '#6b9edb' },
    { label: 'Tags', value: stats.tags, icon: Tag, color: '#c87dd4' },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
            Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
            Welcome back. Here's your story overview.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                  {label}
                </span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: color + '22' }}>
                  <Icon size={14} style={{ color }} />
                </div>
              </div>
              <p className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
                {loading ? '—' : value}
              </p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {[
            { href: '/admin/dashboard/stories/new', label: 'New Story', icon: Plus, desc: 'Write and publish a new story' },
            { href: '/admin/dashboard/categories', label: 'Manage Categories', icon: FolderOpen, desc: 'Create and organize categories' },
            { href: '/admin/dashboard/tags', label: 'Manage Tags', icon: Tag, desc: 'Add tags for better filtering' },
          ].map(({ href, label, icon: Icon, desc }) => (
            <Link key={href} href={href}
              className="flex items-center gap-4 p-5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 card-glow"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-accent)' }}>
                <Icon size={18} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>{label}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>{desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent stories */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
              Recent Stories
            </h2>
            <Link href="/admin/dashboard/stories" className="text-xs" style={{ color: 'var(--accent)', fontFamily: 'Outfit, sans-serif' }}>
              View all →
            </Link>
          </div>
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="p-4 shimmer" style={{ borderBottom: '1px solid var(--border)', height: '60px' }} />
              ))
            ) : recentStories.length === 0 ? (
              <div className="p-8 text-center" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', fontSize: '0.875rem' }}>
                No stories yet. <Link href="/admin/dashboard/stories/new" style={{ color: 'var(--accent)' }}>Create one →</Link>
              </div>
            ) : (
              recentStories.map((story, i) => (
                <div
                  key={story.id}
                  className="flex items-center justify-between p-4 transition-colors hover:bg-elevated"
                  style={{
                    background: 'var(--bg-card)',
                    borderBottom: i < recentStories.length - 1 ? '1px solid var(--border)' : 'none',
                  }}
                >
                  <div>
                    <p className="font-medium text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                      {story.title}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                      {story.totalPages} pages · {story.published ? '✓ Published' : '⊘ Draft'}
                    </p>
                  </div>
                  <Link
                    href={`/admin/dashboard/stories/${story.id}/edit`}
                    className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:opacity-70"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
                  >
                    <Edit3 size={13} style={{ color: 'var(--text-secondary)' }} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
