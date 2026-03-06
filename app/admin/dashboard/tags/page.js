'use client';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Plus, Trash2, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminTags() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTag, setNewTag] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/tags').then(r => r.json()).then(data => {
      setTags(data.tags || []);
      setLoading(false);
    });
  }, []);

  const createTag = async () => {
    const name = newTag.trim();
    if (!name) { toast.error('Tag name is required'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (res.ok) {
        setTags(prev => [...prev, data.tag]);
        setNewTag('');
        toast.success('Tag created!');
      }
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const deleteTag = async (id) => {
    if (!confirm('Delete this tag?')) return;
    const res = await fetch(`/api/tags/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setTags(prev => prev.filter(t => t.id !== id));
      toast.success('Deleted');
    }
  };

  const handleBulkAdd = async () => {
    const input = prompt('Enter multiple tags separated by commas:');
    if (!input) return;
    const names = input.split(',').map(s => s.trim()).filter(Boolean);
    for (const name of names) {
      await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
    }
    const data = await fetch('/api/tags').then(r => r.json());
    setTags(data.tags || []);
    toast.success(`Added ${names.length} tags`);
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <AdminSidebar />
      <main className="flex-1 p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
            Tags
          </h1>
          <button onClick={handleBulkAdd}
            className="text-xs px-3 py-1.5 rounded-lg"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}>
            Bulk Add
          </button>
        </div>

        {/* Create */}
        <div className="rounded-xl p-6 mb-8" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h2 className="font-semibold mb-4 text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
            New Tag
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Tag name (e.g. fantasy, sci-fi, thriller...)"
              value={newTag}
              onChange={e => setNewTag(e.target.value)}
              className="input-field flex-1"
              onKeyDown={e => { if (e.key === 'Enter') createTag(); }}
            />
            <button onClick={createTag} disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}>
              {saving ? <Loader size={14} className="animate-spin" /> : <Plus size={14} />}
              Add
            </button>
          </div>
        </div>

        {/* Tags cloud */}
        <div className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
            {tags.length} tag{tags.length !== 1 ? 's' : ''}
          </p>
          {loading ? (
            <div className="flex flex-wrap gap-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="shimmer h-7 rounded-full" style={{ width: `${60 + i * 15}px` }} />
              ))}
            </div>
          ) : tags.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', fontSize: '0.875rem' }}>
              No tags yet. Create some to help readers filter stories.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <div key={tag.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm group"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}>
                  <span>#{tag.name}</span>
                  <button
                    onClick={() => deleteTag(tag.id)}
                    className="w-4 h-4 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: 'rgba(224,123,84,0.2)' }}
                  >
                    <Trash2 size={9} style={{ color: '#e07b54' }} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
