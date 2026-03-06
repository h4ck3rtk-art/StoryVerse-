'use client';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

export default function StoryReader({ story, initialPage, initialPageData }) {
  const [currentPage, setCurrentPage] = useState(initialPage || 1);
  const [pageData, setPageData] = useState(initialPageData);
  const [loading, setLoading] = useState(false);

  const totalPages = story.totalPages || 1;

  const goToPage = async (pageNum) => {
    if (pageNum < 1 || pageNum > totalPages || pageNum === currentPage) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/stories/${story.id}?page=${pageNum}`);
      const data = await res.json();
      setPageData(data.page);
      setCurrentPage(pageNum);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const blocks = pageData?.content || [];

  return (
    <div>
      {/* Page indicator */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mb-8 py-3 px-4 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            {Array.from({ length: Math.min(totalPages, 20) }).map((_, i) => (
              <button
                key={i + 1}
                onClick={() => goToPage(i + 1)}
                className="page-dot"
                style={currentPage === i + 1 ? { background: 'var(--accent)', width: '24px', borderRadius: '4px', boxShadow: '0 0 8px var(--accent)' } : {}}
              />
            ))}
            {totalPages > 20 && (
              <span className="text-xs ml-1" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                ...+{totalPages - 20} more
              </span>
            )}
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
            <BookOpen size={12} className="inline mr-1" />
            {totalPages} pages total
          </span>
        </div>
      )}

      {/* Content blocks */}
      <div className={`transition-opacity duration-300 ${loading ? 'opacity-40' : 'opacity-100'}`}>
        {blocks.length === 0 ? (
          <div className="text-center py-16" style={{ color: 'var(--text-muted)' }}>
            <BookOpen size={32} className="mx-auto mb-4 opacity-30" />
            <p style={{ fontFamily: 'Crimson Pro, serif', fontSize: '1.15rem' }}>
              This page has no content yet.
            </p>
          </div>
        ) : (
          blocks.map((block, i) => (
            <ContentBlock key={i} block={block} isFirst={i === 0} />
          ))
        )}
      </div>

      {/* Page Navigation */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-16 pt-8" style={{ borderTop: '1px solid var(--border)' }}>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1 || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 disabled:opacity-30"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              fontFamily: 'Outfit, sans-serif',
              fontSize: '0.875rem',
            }}
          >
            <ChevronLeft size={16} />
            Previous Page
          </button>

          <div className="flex gap-2">
            {/* Page number input for long stories */}
            {totalPages > 5 && (
              <div className="flex items-center gap-2">
                <span className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>Go to</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  defaultValue={currentPage}
                  key={currentPage}
                  className="w-16 text-center rounded-lg"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'Outfit, sans-serif',
                    fontSize: '0.875rem',
                    padding: '0.4rem',
                    outline: 'none',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val)) goToPage(val);
                    }
                  }}
                />
              </div>
            )}
          </div>

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 disabled:opacity-30"
            style={{
              background: currentPage < totalPages ? 'var(--accent)' : 'var(--bg-elevated)',
              border: `1px solid ${currentPage < totalPages ? 'var(--accent)' : 'var(--border)'}`,
              color: currentPage < totalPages ? 'var(--bg-primary)' : 'var(--text-primary)',
              fontFamily: 'Outfit, sans-serif',
              fontSize: '0.875rem',
            }}
          >
            Next Page
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function ContentBlock({ block, isFirst }) {
  if (block.type === 'image') {
    return (
      <div className="story-image-block">
        <img
          src={block.url}
          alt={block.caption || ''}
          className="w-full h-auto rounded-lg"
          style={{ maxHeight: '600px', objectFit: 'cover' }}
        />
        {block.caption && (
          <p className="story-image-caption">{block.caption}</p>
        )}
      </div>
    );
  }

  return (
    <div
      className="story-content"
      dangerouslySetInnerHTML={{ __html: isFirst ? block.content : block.content }}
      style={isFirst ? {} : { paddingTop: '0' }}
    />
  );
}
