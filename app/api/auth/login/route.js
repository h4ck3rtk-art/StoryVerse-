import { NextResponse } from 'next/server';
import { getAdminPassword, createAdminToken, setAdminCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    const { password } = await req.json();
    const adminPassword = getAdminPassword();

    if (!password || password !== adminPassword) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    const token = await createAdminToken();
    const response = NextResponse.json({ success: true });
    return setAdminCookie(response, token);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
