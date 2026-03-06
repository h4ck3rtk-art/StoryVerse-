'use client';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Plus, Trash2, Edit3, Check, X, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { CATEGORY_COLORS } from '@/lib/utils';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [newCat, setNewCat] = useState({ name: '', description: '', color: CATEGORY_COLORS[0] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(data => {
      setCategories(data.categories || []);
      setLoading(false);
    });
  }, []);

  const createCategory = async () => {
    if (!newCat.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCat),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(prev => [...prev, data.category]);
        setNewCat({ name: '', description: '', color: CATEGORY_COLORS[0] });
        toast.success('Category created!');
      }
    } catch { toast.error('Failed to create'); }
    setSaving(false);
  };

  const saveEdit = async (cat) => {
    const res = await fetch(`/api/categories/${cat.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cat),
    });
    if (res.ok) {
      const data = await res.json();
      setCategories(prev => prev.map(c => c.id === cat.id ? data.category : c));
      setEditing(null);
      toast.success('Updated!');
    }
  };

  const deleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Deleted');
    }
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <AdminSidebar />
      <main className="flex-1 p-8 max-w-3xl">
        <h1 className="font-display text-3xl font-bold mb-8" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
          Categories
        </h1>

        {/* Create new */}
        <div className="rounded-xl p-6 mb-8" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h2 className="font-semibold mb-4 text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
            New Category
          </h2>
          <div className="flex gap-3 flex-wrap">
            <input type="text" placeholder="Category name" value={newCat.name}
              onChange={e => setNewCat(prev => ({ ...prev, name: e.target.value }))}
              className="input-field flex-1 min-w-40" />
            <input type="text" placeholder="Description (optional)" value={newCat.description}
              onChange={e => setNewCat(prev => ({ ...prev, description: e.target.value }))}
              className="input-field flex-1 min-w-40" />
            <div className="flex items-center gap-2">
              {CATEGORY_COLORS.map(color => (
                <button key={color} onClick={() => setNewCat(prev => ({ ...prev, color }))}
                  className="w-6 h-6 rounded-full transition-all"
                  style={{
                    background: color,
                    outline: newCat.color === color ? `2px solid ${color}` : 'none',
                    outlineOffset: '2px',
                    transform: newCat.color === color ? 'scale(1.2)' : 'scale(1)',
                  }} />
              ))}
            </div>
            <button onClick={createCategory} disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}>
              {saving ? <Loader size={14} className="animate-spin" /> : <Plus size={14} />}
              Add
            </button>
          </div>
        </div>

        {/* List */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4 shimmer" style={{ height: '64px', borderBottom: '1px solid var(--border)' }} />
            ))
          ) : categories.length === 0 ? (
            <div className="p-8 text-center" style={{ background: 'var(--bg-card)', color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', fontSize: '0.875rem' }}>
              No categories yet
            </div>
          ) : (
            categories.map((cat, i) => (
              <div key={cat.id}
                className="flex items-center gap-4 p-4"
                style={{ background: 'var(--bg-card)', borderBottom: i < categories.length - 1 ? '1px solid var(--border)' : 'none' }}>

                {/* Color dot */}
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: cat.color }} />

                {editing === cat.id ? (
                  // Edit mode
                  <EditRow cat={cat} onSave={saveEdit} onCancel={() => setEditing(null)} />
                ) : (
                  <>
                    <div className="flex-1">
                      <p className="font-medium text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                        {cat.name}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                        /{cat.slug}
                        {cat.description && ` · ${cat.description}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setEditing(cat.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg"
                        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                        <Edit3 size={12} style={{ color: 'var(--accent)' }} />
                      </button>
                      <button onClick={() => deleteCategory(cat.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg"
                        style={{ background: 'rgba(224,123,84,0.1)', border: '1px solid rgba(224,123,84,0.2)' }}>
                        <Trash2 size={12} style={{ color: '#e07b54' }} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function EditRow({ cat, onSave, onCancel }) {
  const [form, setForm] = useState({ ...cat });
  return (
    <div className="flex items-center gap-2 flex-1 flex-wrap">
      <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        className="input-field flex-1 min-w-32 py-1 text-sm" />
      <input type="text" value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
        placeholder="Description" className="input-field flex-1 min-w-32 py-1 text-sm" />
      <div className="flex gap-1">
        {CATEGORY_COLORS.map(color => (
          <button key={color} onClick={() => setForm(f => ({ ...f, color }))}
            className="w-5 h-5 rounded-full transition-all"
            style={{ background: color, outline: form.color === color ? `2px solid ${color}` : 'none', outlineOffset: '2px' }} />
        ))}
      </div>
      <div className="flex gap-1">
        <button onClick={() => onSave(form)}
          className="w-7 h-7 flex items-center justify-center rounded-lg"
          style={{ background: '#7dc98a22', border: '1px solid #7dc98a44' }}>
          <Check size={12} style={{ color: '#7dc98a' }} />
        </button>
        <button onClick={onCancel}
          className="w-7 h-7 flex items-center justify-center rounded-lg"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          <X size={12} style={{ color: 'var(--text-muted)' }} />
        </button>
      </div>
    </div>
  );
}
