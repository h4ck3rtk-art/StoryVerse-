'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navigation from '@/components/Navigation';
import StoryCard from '@/components/StoryCard';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function TagPage() {
  const { slug } = useParams();
  const [stories, setStories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/stories?tag=${slug}`).then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(([stData, catData]) => {
      setStories(stData.stories || []);
      const cats = catData.categories || [];
      setCategories(cats);
      const map = {};
      cats.forEach(c => { map[c.slug] = c; });
      setCategoryMap(map);
      setLoading(false);
    });
  }, [slug]);

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Navigation categories={categories} />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-24">
        <Link href="/" className="inline-flex items-center gap-2 text-sm mb-8 transition-opacity hover:opacity-70"
          style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
          <ArrowLeft size={14} /> All Stories
        </Link>
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" style={{ color: 'var(--accent)' }}>#</span>
            <h1 className="font-display text-4xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
              {slug}
            </h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
            {stories.length} stor{stories.length !== 1 ? 'ies' : 'y'} tagged with #{slug}
          </p>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(4)].map((_, i) => <div key={i} className="shimmer h-80 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map(story => (
              <StoryCard key={story.id} story={story} category={categoryMap[story.category]} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
