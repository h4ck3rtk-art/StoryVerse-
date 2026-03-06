import { NextResponse } from 'next/server';
import { getAllTags, saveTag, deleteTag } from '@/lib/kv';
import { generateId, slugify } from '@/lib/utils';

export async function GET() {
  try {
    const tags = await getAllTags();
    return NextResponse.json({ tags });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
    const tag = { id: generateId(), name, slug: slugify(name), createdAt: new Date().toISOString() };
    await saveTag(tag);
    return NextResponse.json({ tag }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
