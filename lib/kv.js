// lib/kv.js — Vercel KV wrapper with in-memory fallback for dev
let kvClient = null;

// In-memory fallback store for local dev (no KV env vars)
const memStore = {};

async function getKV() {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    if (!kvClient) {
      const { kv } = await import('@vercel/kv');
      kvClient = kv;
    }
    return kvClient;
  }
  // Return mock KV using in-memory store
  return {
    async get(key) {
      const v = memStore[key];
      return v ? JSON.parse(v) : null;
    },
    async set(key, value) {
      memStore[key] = JSON.stringify(value);
      return 'OK';
    },
    async del(key) {
      delete memStore[key];
      return 1;
    },
    async keys(pattern) {
      const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
      return Object.keys(memStore).filter(k => regex.test(k));
    },
  };
}

// ── Stories ──────────────────────────────────────────────
export async function getAllStories({ category, tag, published } = {}) {
  const kv = await getKV();
  const keys = await kv.keys('story:*');
  const stories = [];
  for (const key of keys) {
    if (key.includes(':page:')) continue;
    const s = await kv.get(key);
    if (!s) continue;
    if (published !== undefined && s.published !== published) continue;
    if (category && s.category !== category) continue;
    if (tag && (!s.tags || !s.tags.includes(tag))) continue;
    stories.push(s);
  }
  return stories.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getStoryById(id) {
  const kv = await getKV();
  return kv.get(`story:${id}`);
}

export async function getStoryBySlug(slug) {
  const kv = await getKV();
  const id = await kv.get(`slug:story:${slug}`);
  if (!id) return null;
  return kv.get(`story:${id}`);
}

export async function saveStory(story) {
  const kv = await getKV();
  await kv.set(`story:${story.id}`, story);
  await kv.set(`slug:story:${story.slug}`, story.id);
  return story;
}

export async function deleteStory(id) {
  const kv = await getKV();
  const story = await kv.get(`story:${id}`);
  if (story) {
    await kv.del(`slug:story:${story.slug}`);
    // Delete all pages
    for (let i = 1; i <= 100; i++) {
      await kv.del(`story:${id}:page:${i}`);
    }
  }
  return kv.del(`story:${id}`);
}

// ── Story Pages ──────────────────────────────────────────
export async function getStoryPage(storyId, pageNumber) {
  const kv = await getKV();
  return kv.get(`story:${storyId}:page:${pageNumber}`);
}

export async function saveStoryPage(storyId, pageNumber, content) {
  const kv = await getKV();
  return kv.set(`story:${storyId}:page:${pageNumber}`, {
    storyId,
    pageNumber,
    content, // array of blocks: {type: 'text'|'image', content, url, caption}
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteStoryPage(storyId, pageNumber) {
  const kv = await getKV();
  return kv.del(`story:${storyId}:page:${pageNumber}`);
}

// ── Categories ───────────────────────────────────────────
export async function getAllCategories() {
  const kv = await getKV();
  const keys = await kv.keys('category:*');
  const cats = [];
  for (const key of keys) {
    if (key.startsWith('category:slug:')) continue;
    const c = await kv.get(key);
    if (c) cats.push(c);
  }
  return cats.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCategoryBySlug(slug) {
  const kv = await getKV();
  const id = await kv.get(`category:slug:${slug}`);
  if (!id) return null;
  return kv.get(`category:${id}`);
}

export async function saveCategory(cat) {
  const kv = await getKV();
  await kv.set(`category:${cat.id}`, cat);
  await kv.set(`category:slug:${cat.slug}`, cat.id);
  return cat;
}

export async function deleteCategory(id) {
  const kv = await getKV();
  const cat = await kv.get(`category:${id}`);
  if (cat) await kv.del(`category:slug:${cat.slug}`);
  return kv.del(`category:${id}`);
}

// ── Tags ─────────────────────────────────────────────────
export async function getAllTags() {
  const kv = await getKV();
  const keys = await kv.keys('tag:*');
  const tags = [];
  for (const key of keys) {
    if (key.startsWith('tag:slug:')) continue;
    const t = await kv.get(key);
    if (t) tags.push(t);
  }
  return tags.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getTagBySlug(slug) {
  const kv = await getKV();
  const id = await kv.get(`tag:slug:${slug}`);
  if (!id) return null;
  return kv.get(`tag:${id}`);
}

export async function saveTag(tag) {
  const kv = await getKV();
  await kv.set(`tag:${tag.id}`, tag);
  await kv.set(`tag:slug:${tag.slug}`, tag.id);
  return tag;
}

export async function deleteTag(id) {
  const kv = await getKV();
  const tag = await kv.get(`tag:${id}`);
  if (tag) await kv.del(`tag:slug:${tag.slug}`);
  return kv.del(`tag:${id}`);
}
