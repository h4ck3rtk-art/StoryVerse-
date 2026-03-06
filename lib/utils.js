import { v4 as uuidv4 } from 'uuid';
import slugifyLib from 'slugify';

export function generateId() {
  return uuidv4();
}

export function slugify(text) {
  return slugifyLib(text, { lower: true, strict: true, trim: true });
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function estimateReadTime(blocks = []) {
  const text = blocks
    .filter(b => b.type === 'text')
    .map(b => b.content || '')
    .join(' ')
    .replace(/<[^>]+>/g, '');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 230));
}

export function truncateText(text, maxLen = 160) {
  const stripped = text.replace(/<[^>]+>/g, '');
  return stripped.length > maxLen ? stripped.slice(0, maxLen).trim() + '...' : stripped;
}

export const CATEGORY_COLORS = [
  '#d4a843', '#e07b54', '#6b9edb', '#7dc98a', '#c87dd4',
  '#d46b6b', '#6bccc4', '#d4b86b', '#9b7dd4', '#d46b9b',
];

export function randomColor() {
  return CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)];
}
