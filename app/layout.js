'use client';
import './globals.css';
import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';

export default function RootLayout({ children }) {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'dark';
    setTheme(saved);
    document.documentElement.classList.toggle('light', saved === 'light');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.classList.toggle('light', next === 'light');
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>StoryVerse — Where Stories Live</title>
        <meta name="description" content="A premium story publishing platform" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="grain theme-transition" suppressHydrationWarning>
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                fontFamily: 'Outfit, sans-serif',
                fontSize: '0.875rem',
              },
            }}
          />
        </ThemeContext.Provider>
      </body>
    </html>
  );
}

// Theme context
import { createContext, useContext } from 'react';
export const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);
