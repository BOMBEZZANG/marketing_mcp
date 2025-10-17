// Refresh access token using refresh token
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import {
  generateAccessToken,
  generateRefreshToken,
  getRefreshTokenExpiration,
} from '@/lib/auth/jwt';
import {
  getSessionByRefreshToken,
  deleteSession,
  createSession,
  cacheUserSession,
} from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    // Get refresh token from cookies
    const oldRefreshToken = request.cookies.get('refresh_token')?.value;

    if (!oldRefreshToken) {
      return NextResponse.json(
        { error: 'Refresh token not provided' },
        { status: 401 }
      );
    }

    // Validate refresh token
    const session = await getSessionByRefreshToken(oldRefreshToken);

    if (!session) {
      return NextResponse.json(
        { error: 'Invalid or expired refresh token' },
        { status: 401 }
      );
    }

    // Get user data
    const userResult = await db
      .select()
      .from(users)
      .where(eq(users.id, session.user_id))
      .limit(1);

    const user = userResult[0];

    if (!user || !user.is_active) {
      return NextResponse.json(
        { error: 'User not found or inactive' },
        { status: 404 }
      );
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const newRefreshToken = generateRefreshToken();
    const refreshTokenExpiration = getRefreshTokenExpiration();

    // Delete old session and create new one
    await deleteSession(oldRefreshToken);
    await createSession(user.id, newRefreshToken, refreshTokenExpiration);

    // Update cached session
    await cacheUserSession({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Create response
    const response = NextResponse.json({
      message: 'Token refreshed successfully',
    });

    // Set new cookies
    response.cookies.set('access_token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 900, // 15 minutes
      path: '/',
    });

    response.cookies.set('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 604800, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
