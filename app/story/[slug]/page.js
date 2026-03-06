'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navigation from '@/components/Navigation';
import StoryReader from '@/components/StoryReader';
import ReadingProgress from '@/components/ReadingProgress';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Tag, Calendar, User, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function StoryPage() {
  const { slug } = useParams();
  const [story, setStory] = useState(null);
  const [firstPage, setFirstPage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/stories?admin=false`).then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(async ([storiesData, catData]) => {
      const found = (storiesData.stories || []).find(s => s.slug === slug);
      if (!found) { setLoading(false); return; }
      setStory(found);
      setCategories(catData.categories || []);
      const cat = (catData.categories || []).find(c => c.slug === found.category);
      setCategory(cat || null);

      // Fetch first page
      const pageRes = await fetch(`/api/stories/${found.id}?page=1`);
      const pageData = await pageRes.json();
      setFirstPage(pageData.page);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
        <div className="max-w-3xl mx-auto px-6 pt-32">
          <div className="shimmer h-12 w-3/4 rounded mb-4" />
          <div className="shimmer h-6 w-1/2 rounded mb-8" />
          <div className="shimmer h-4 rounded mb-2" />
          <div className="shimmer h-4 rounded mb-2" />
          <div className="shimmer h-4 w-3/4 rounded" />
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }} className="flex items-center justify-center">
        <div className="text-center">
          <BookOpen size={48} className="mx-auto mb-4 opacity-20" style={{ color: 'var(--text-muted)' }} />
          <h2 className="font-display text-2xl" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
            Story not found
          </h2>
          <Link href="/" className="mt-4 inline-block text-sm" style={{ color: 'var(--accent)', fontFamily: 'Outfit, sans-serif' }}>
            ← Back to stories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <ReadingProgress />
      <Navigation categories={categories} />

      {/* Hero / Cover */}
      <div className="relative" style={{ paddingTop: '80px' }}>
        {story.coverImage && (
          <div className="relative h-64 md:h-96 overflow-hidden">
            <img src={story.coverImage} alt={story.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 30%, var(--bg-primary))' }} />
          </div>
        )}
      </div>

      <main className="max-w-3xl mx-auto px-6 pb-24" style={{ marginTop: story.coverImage ? '-60px' : '60px', position: 'relative', zIndex: 1 }}>
        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm mb-8 transition-opacity hover:opacity-70"
          style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}
        >
          <ArrowLeft size={14} />
          All Stories
        </Link>

        {/* Category */}
        {category && (
          <Link href={`/category/${category.slug}`}>
            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-4"
              style={{
                background: category.color + '22',
                color: category.color,
                border: `1px solid ${category.color}44`,
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              {category.name}
            </span>
          </Link>
        )}

        {/* Title */}
        <h1 className="font-display font-bold mb-4" style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          color: 'var(--text-primary)',
        }}>
          {story.title}
        </h1>

        {/* Excerpt */}
        {story.excerpt && (
          <p className="text-xl mb-6 leading-relaxed italic" style={{ color: 'var(--text-secondary)', fontFamily: 'Crimson Pro, serif' }}>
            {story.excerpt}
          </p>
        )}

        {/* Meta bar */}
        <div className="flex flex-wrap items-center gap-4 mb-8 pb-8" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
              style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}>
              {story.author?.[0]?.toUpperCase() || 'A'}
            </div>
            <span style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif', fontSize: '0.875rem' }}>
              {story.author || 'Anonymous'}
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
            <Calendar size={13} />
            {formatDate(story.createdAt)}
          </span>
          {story.totalPages > 1 && (
            <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
              <BookOpen size={13} />
              {story.totalPages} pages
            </span>
          )}
        </div>

        {/* Tags */}
        {story.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {story.tags.map(tag => (
              <Link key={tag} href={`/tag/${tag}`} className="tag-badge">
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Story reader */}
        <StoryReader story={story} initialPage={1} initialPageData={firstPage} />
      </main>
    </div>
  );
}
