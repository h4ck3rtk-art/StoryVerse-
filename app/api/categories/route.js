import { NextResponse } from 'next/server';
import { getAllCategories, saveCategory } from '@/lib/kv';
import { generateId, slugify, randomColor } from '@/lib/utils';

export async function GET() {
  try {
    const categories = await getAllCategories();
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { name, description, color } = await req.json();
    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    const cat = {
      id: generateId(),
      name,
      slug: slugify(name),
      description: description || '',
      color: color || randomColor(),
      createdAt: new Date().toISOString(),
    };
    await saveCategory(cat);
    return NextResponse.json({ category: cat }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
