// Logout API route
import { NextRequest, NextResponse } from 'next/server';
import { deleteSession, invalidateUserSessionCache } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    // Get user ID from headers (set by middleware)
    const userId = request.headers.get('x-user-id');

    // Get refresh token from cookies
    const refreshToken = request.cookies.get('refresh_token')?.value;

    if (refreshToken) {
      // Delete session from database
      await deleteSession(refreshToken);
    }

    if (userId) {
      // Invalidate cached session
      await invalidateUserSessionCache(userId);
    }

    // Create response
    const response = NextResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 }
    );

    // Clear cookies
    response.cookies.delete('access_token');
    response.cookies.delete('refresh_token');

    return response;
  } catch (error) {
    console.error('Logout error:', error);

    // Even if there's an error, clear cookies
    const response = NextResponse.json(
      { message: 'Logged out' },
      { status: 200 }
    );

    response.cookies.delete('access_token');
    response.cookies.delete('refresh_token');

    return response;
  }
}
