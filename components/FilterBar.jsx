'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';

export default function FilterBar({ categories = [], tags = [] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category') || '';
  const activeTag = searchParams.get('tag') || '';
  const [showTags, setShowTags] = useState(false);

  const updateFilter = (type, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(type, value);
    } else {
      params.delete(type);
    }
    // Reset the other filter when switching
    if (type === 'category') params.delete('tag');
    if (type === 'tag') params.delete('category');
    router.push(`/?${params.toString()}`);
  };

  const clearAll = () => router.push('/');

  const hasFilter = activeCategory || activeTag;

  return (
    <div className="mb-10">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button
          onClick={() => clearAll()}
          className="tag-badge flex items-center gap-1"
          style={!hasFilter ? { background: 'var(--accent-glow)', borderColor: 'var(--border-accent)', color: 'var(--accent)' } : {}}
        >
          All Stories
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => updateFilter('category', cat.slug === activeCategory ? '' : cat.slug)}
            className="px-3 py-1 rounded-full text-xs font-medium transition-all duration-200"
            style={{
              background: activeCategory === cat.slug ? cat.color + '22' : 'var(--bg-elevated)',
              color: activeCategory === cat.slug ? cat.color : 'var(--text-secondary)',
              border: `1px solid ${activeCategory === cat.slug ? cat.color + '44' : 'var(--border)'}`,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            {cat.name}
          </button>
        ))}
        {tags.length > 0 && (
          <button
            onClick={() => setShowTags(!showTags)}
            className="tag-badge flex items-center gap-1"
            style={showTags ? { background: 'var(--accent-glow)', borderColor: 'var(--border-accent)', color: 'var(--accent)' } : {}}
          >
            <SlidersHorizontal size={12} />
            Tags
          </button>
        )}
        {hasFilter && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-xs px-2 py-1 rounded-full transition-all"
            style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Tags */}
      {showTags && (
        <div className="flex flex-wrap gap-2 animate-fade-up">
          {tags.map(tag => (
            <button
              key={tag.id}
              onClick={() => updateFilter('tag', tag.slug === activeTag ? '' : tag.slug)}
              className="tag-badge"
              style={activeTag === tag.slug ? { background: 'var(--accent-glow)', borderColor: 'var(--border-accent)', color: 'var(--accent)' } : {}}
            >
              #{tag.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
