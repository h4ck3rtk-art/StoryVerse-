import { NextResponse } from 'next/server';
import { deleteTag } from '@/lib/kv';

export async function DELETE(req, { params }) {
  try {
    await deleteTag(params.id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
