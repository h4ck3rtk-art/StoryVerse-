'use client';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen, FolderOpen, Tag, LayoutDashboard,
  LogOut, Plus, ChevronRight
} from 'lucide-react';

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/dashboard/stories', label: 'Stories', icon: BookOpen },
    { href: '/admin/dashboard/categories', label: 'Categories', icon: FolderOpen },
    { href: '/admin/dashboard/tags', label: 'Tags', icon: Tag },
  ];

  return (
    <aside
      className="w-56 min-h-screen flex-shrink-0 flex flex-col"
      style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}
    >
      {/* Logo */}
      <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent)' }}>
            <BookOpen size={14} color="var(--bg-primary)" />
          </div>
          <span className="font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)', fontSize: '1rem' }}>
            StoryVerse
          </span>
        </Link>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif', paddingLeft: '2.5rem' }}>
          Admin Panel
        </p>
      </div>

      {/* Quick action */}
      <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link
          href="/admin/dashboard/stories/new"
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium transition-all"
          style={{
            background: 'var(--accent)',
            color: 'var(--bg-primary)',
            fontFamily: 'Outfit, sans-serif',
          }}
        >
          <Plus size={14} />
          New Story
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/admin/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className="admin-sidebar-link"
              style={isActive ? {
                background: 'var(--accent-glow)',
                color: 'var(--accent)',
                border: '1px solid var(--border-accent)',
              } : {}}
            >
              <Icon size={15} />
              {label}
              {isActive && <ChevronRight size={12} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={logout}
          className="admin-sidebar-link w-full"
          style={{ color: '#e07b54' }}
        >
          <LogOut size={15} />
          Log Out
        </button>
        <Link
          href="/"
          target="_blank"
          className="admin-sidebar-link mt-1 text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          <ChevronRight size={12} />
          View Site
        </Link>
      </div>
    </aside>
  );
}
