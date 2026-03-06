'use client';
import Link from 'next/link';
import Image from 'next/image';
import { formatDate, truncateText } from '@/lib/utils';
import { Clock, BookOpen } from 'lucide-react';

export default function StoryCard({ story, category, featured = false }) {
  const coverBg = story.coverImage
    ? undefined
    : `linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-secondary) 100%)`;

  return (
    <Link href={`/story/${story.slug}`} className="block group">
      <article
        className="card-glow rounded-xl overflow-hidden transition-all duration-300 group-hover:-translate-y-1"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        {/* Cover Image */}
        <div
          className="relative overflow-hidden"
          style={{ height: featured ? '280px' : '200px', background: coverBg }}
        >
          {story.coverImage && (
            <img
              src={story.coverImage}
              alt={story.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          {!story.coverImage && (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen size={48} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
            </div>
          )}

          {/* Category badge */}
          {category && (
            <span
              className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{
                background: category.color + '22',
                color: category.color,
                border: `1px solid ${category.color}44`,
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              {category.name}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Tags */}
          {story.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {story.tags.slice(0, 3).map(tag => (
                <span key={tag} className="tag-badge">#{tag}</span>
              ))}
            </div>
          )}

          {/* Title */}
          <h2
            className="font-display font-semibold mb-2 transition-colors group-hover:text-accent leading-snug"
            style={{
              fontSize: featured ? '1.5rem' : '1.15rem',
              color: 'var(--text-primary)',
              fontFamily: 'Playfair Display, serif',
            }}
          >
            {story.title}
          </h2>

          {/* Excerpt */}
          {story.excerpt && (
            <p className="text-sm mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Crimson Pro, serif', fontSize: '1rem' }}>
              {truncateText(story.excerpt, featured ? 200 : 120)}
            </p>
          )}

          {/* Meta */}
          <div className="flex items-center justify-between mt-auto">
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}
              >
                {story.author?.[0]?.toUpperCase() || 'A'}
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                {story.author || 'Anonymous'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
              {story.totalPages > 1 && (
                <span className="flex items-center gap-1">
                  <BookOpen size={11} />
                  {story.totalPages} pages
                </span>
              )}
              <span>{formatDate(story.createdAt)}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
