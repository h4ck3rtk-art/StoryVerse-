import { NextResponse } from 'next/server';
import {
  getStoryById, saveStory, deleteStory,
  getStoryPage, saveStoryPage, deleteStoryPage,
} from '@/lib/kv';
import { slugify } from '@/lib/utils';

// GET /api/stories/[id]  — get story metadata
// GET /api/stories/[id]?page=N  — get story + specific page content
export async function GET(req, { params }) {
  try {
    const story = await getStoryById(params.id);
    if (!story) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const pageNum = searchParams.get('page');

    if (pageNum) {
      const page = await getStoryPage(params.id, parseInt(pageNum));
      return NextResponse.json({ story, page: page || { storyId: params.id, pageNumber: parseInt(pageNum), content: [] } });
    }

    return NextResponse.json({ story });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT /api/stories/[id] — update story metadata
export async function PUT(req, { params }) {
  try {
    const existing = await getStoryById(params.id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await req.json();

    // Handle page content updates separately
    if (body.pageNumber !== undefined && body.pageContent !== undefined) {
      await saveStoryPage(params.id, body.pageNumber, body.pageContent);
      return NextResponse.json({ success: true });
    }

    const { title, excerpt, coverImage, author, category, tags, totalPages, published } = body;
    const updated = {
      ...existing,
      title: title ?? existing.title,
      slug: title ? slugify(title) : existing.slug,
      excerpt: excerpt ?? existing.excerpt,
      coverImage: coverImage ?? existing.coverImage,
      author: author ?? existing.author,
      category: category ?? existing.category,
      tags: tags ?? existing.tags,
      totalPages: totalPages ? Math.min(Math.max(1, totalPages), 100) : existing.totalPages,
      published: published ?? existing.published,
      updatedAt: new Date().toISOString(),
    };

    await saveStory(updated);
    return NextResponse.json({ story: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE /api/stories/[id]
export async function DELETE(req, { params }) {
  try {
    await deleteStory(params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
