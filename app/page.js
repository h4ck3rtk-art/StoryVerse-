'use client';
import { useEffect, useState, Suspense } from 'react';
import Navigation from '@/components/Navigation';
import StoryCard from '@/components/StoryCard';
import FilterBar from '@/components/FilterBar';
import { BookOpen, Sparkles, TrendingUp } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

function StoriesContent() {
  const searchParams = useSearchParams();
  const [stories, setStories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [loading, setLoading] = useState(true);

  const activeCategory = searchParams.get('category') || '';
  const activeTag = searchParams.get('tag') || '';

  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/tags').then(r => r.json()),
    ]).then(([catData, tagData]) => {
      setCategories(catData.categories || []);
      setTags(tagData.tags || []);
      const map = {};
      (catData.categories || []).forEach(c => { map[c.slug] = c; });
      setCategoryMap(map);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory) params.set('category', activeCategory);
    if (activeTag) params.set('tag', activeTag);
    fetch(`/api/stories?${params}`)
      .then(r => r.json())
      .then(data => {
        setStories(data.stories || []);
        setLoading(false);
      });
  }, [activeCategory, activeTag]);

  const featured = stories[0];
  const rest = stories.slice(1);

  return (
    <>
      <Navigation categories={categories} />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 70% 40% at 50% 20%, var(--accent-glow), transparent)',
        }} />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-medium"
            style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-accent)', color: 'var(--accent)', fontFamily: 'Outfit, sans-serif' }}>
            <Sparkles size={12} />
            Where Stories Come Alive
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight"
            style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Every Story<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Deserves
            </span>{' '}a Stage
          </h1>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)', fontFamily: 'Crimson Pro, serif' }}>
            Discover long-form stories, rich with imagery and meaning. Filter by your favourite genres and dive into worlds crafted with care.
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 pb-24">
        {/* Filter Bar */}
        <FilterBar categories={categories} tags={tags} />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden animate-pulse" style={{ background: 'var(--bg-card)', height: '360px', border: '1px solid var(--border)' }} />
            ))}
          </div>
        ) : stories.length === 0 ? (
          <div className="text-center py-24">
            <BookOpen size={48} className="mx-auto mb-4 opacity-20" style={{ color: 'var(--text-muted)' }} />
            <h3 className="font-display text-2xl mb-2" style={{ color: 'var(--text-primary)', fontFamily: 'Playfair Display, serif' }}>
              No stories found
            </h3>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem' }}>
              Try clearing the filters or check back later.
            </p>
          </div>
        ) : (
          <>
            {/* Featured story */}
            {featured && !activeCategory && !activeTag && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={14} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)', fontFamily: 'Outfit, sans-serif' }}>
                    Featured
                  </span>
                </div>
                <StoryCard story={featured} category={categoryMap[featured.category]} featured />
              </div>
            )}

            {/* Story grid */}
            {rest.length > 0 && (
              <>
                {!activeCategory && !activeTag && (
                  <div className="flex items-center gap-2 mb-6">
                    <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                      Latest Stories
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(activeCategory || activeTag ? stories : rest).map((story, i) => (
                    <div
                      key={story.id}
                      className="animate-fade-up"
                      style={{ animationDelay: `${i * 0.08}s`, animationFillMode: 'both', opacity: 0 }}
                    >
                      <StoryCard story={story} category={categoryMap[story.category]} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t text-center py-8" style={{ borderColor: 'var(--border)' }}>
        <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
          © {new Date().getFullYear()} StoryVerse. All stories reserved.
        </p>
      </footer>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }} />}>
      <StoriesContent />
    </Suspense>
  );
}
