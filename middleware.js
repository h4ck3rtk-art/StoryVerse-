import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'storyverse-dev-secret-change-in-prod'
);

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Protect /admin/dashboard/* routes
  if (pathname.startsWith('/admin/dashboard')) {
    const token = req.cookies.get('sv_admin_token')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
    try {
      const { payload } = await jwtVerify(token, SECRET);
      if (payload.role !== 'admin') throw new Error();
    } catch {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
  }

  // Protect admin API routes
  if (pathname.startsWith('/api/admin') || 
      (pathname.startsWith('/api/') && req.method !== 'GET')) {
    const token = req.cookies.get('sv_admin_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    try {
      const { payload } = await jwtVerify(token, SECRET);
      if (payload.role !== 'admin') throw new Error();
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard/:path*', '/api/stories/:path*', '/api/categories/:path*', '/api/tags/:path*', '/api/upload/:path*'],
};
