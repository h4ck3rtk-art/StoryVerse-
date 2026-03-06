import { NextResponse } from 'next/server';
import { getAllCategories, saveCategory, deleteCategory } from '@/lib/kv';
import { slugify } from '@/lib/utils';

async function getCatById(id) {
  const all = await getAllCategories();
  return all.find(c => c.id === id) || null;
}

export async function PUT(req, { params }) {
  try {
    const existing = await getCatById(params.id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const body = await req.json();
    const updated = {
      ...existing,
      name: body.name ?? existing.name,
      slug: body.name ? slugify(body.name) : existing.slug,
      description: body.description ?? existing.description,
      color: body.color ?? existing.color,
    };
    await saveCategory(updated);
    return NextResponse.json({ category: updated });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await deleteCategory(params.id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
