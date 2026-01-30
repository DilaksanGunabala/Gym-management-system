/**
 * Next.js Middleware for authentication
 */
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value

  // Protected routes
  const protectedPaths = ['/admin', '/branch-manager', '/trainer', '/member']
  const isProtectedPath = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  )

  if (isProtectedPath && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/branch-manager/:path*',
    '/trainer/:path*',
    '/member/:path*',
  ],
}
