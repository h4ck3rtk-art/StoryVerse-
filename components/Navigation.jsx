'use client';
import { useState, useEffect, useContext } from 'react';
import Link from 'next/link';
import { ThemeContext } from '@/app/layout';
import { Sun, Moon, Menu, X, BookOpen } from 'lucide-react';

export default function Navigation({ categories = [] }) {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? 'var(--bg-primary)' : 'transparent',
        borderBottom: scrolled ? '1px solid var(--border)' : 'none',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)', boxShadow: '0 0 16px var(--accent-glow)' }}>
            <BookOpen size={16} color="var(--bg-primary)" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Story<span style={{ color: 'var(--accent)' }}>Verse</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {categories.slice(0, 5).map(cat => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="animated-underline font-ui text-sm font-medium transition-colors"
              style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem' }}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
            aria-label="Toggle theme"
          >
            {theme === 'dark'
              ? <Sun size={16} style={{ color: 'var(--accent)' }} />
              : <Moon size={16} style={{ color: 'var(--text-secondary)' }} />
            }
          </button>
          <button
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={16} style={{ color: 'var(--text-primary)' }} /> : <Menu size={16} style={{ color: 'var(--text-primary)' }} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="md:hidden px-6 pb-6 pt-2 flex flex-col gap-3 animate-fade-up"
          style={{ background: 'var(--bg-primary)', borderTop: '1px solid var(--border)' }}
        >
          {categories.map(cat => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="py-2 font-medium"
              style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}
              onClick={() => setMenuOpen(false)}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
