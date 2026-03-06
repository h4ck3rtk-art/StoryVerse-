import { NextResponse } from 'next/server';
import { getAllStories, saveStory } from '@/lib/kv';
import { generateId, slugify } from '@/lib/utils';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const tag = searchParams.get('tag') || undefined;
    const publishedParam = searchParams.get('published');
    const published = publishedParam === null ? undefined : publishedParam !== 'false';
    const adminView = searchParams.get('admin') === 'true';

    const stories = await getAllStories({
      category,
      tag,
      published: adminView ? undefined : true,
    });

    return NextResponse.json({ stories });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch stories' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { title, excerpt, coverImage, author, category, tags, totalPages, published } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const id = generateId();
    const baseSlug = slugify(title);
    let slug = baseSlug;
    // We don't check uniqueness for simplicity; in prod you'd do a loop

    const story = {
      id,
      slug,
      title,
      excerpt: excerpt || '',
      coverImage: coverImage || '',
      author: author || 'Anonymous',
      category: category || '',
      tags: tags || [],
      totalPages: Math.min(Math.max(1, totalPages || 1), 100),
      published: published ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveStory(story);
    return NextResponse.json({ story }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to create story' }, { status: 500 });
  }
}
