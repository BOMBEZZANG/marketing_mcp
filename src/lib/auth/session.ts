// Session management utilities
import { db } from '../db/client';
import { sessions, users } from '../db/schema';
import { cache } from '../redis/client';
import { eq, and, gt } from 'drizzle-orm';
import { CACHE_TTL } from '../utils/constants';
import type { JWTPayload } from './jwt';

/**
 * Create a new session in the database
 */
export async function createSession(
  userId: string,
  refreshToken: string,
  expiresAt: Date
): Promise<void> {
  await db.insert(sessions).values({
    user_id: userId,
    refresh_token: refreshToken,
    expires_at: expiresAt,
  });
}

/**
 * Get session by refresh token
 */
export async function getSessionByRefreshToken(refreshToken: string) {
  const result = await db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.refresh_token, refreshToken),
        gt(sessions.expires_at, new Date())
      )
    )
    .limit(1);

  return result[0] || null;
}

/**
 * Delete a session
 */
export async function deleteSession(refreshToken: string): Promise<void> {
  await db
    .delete(sessions)
    .where(eq(sessions.refresh_token, refreshToken));
}

/**
 * Delete all sessions for a user
 */
export async function deleteAllUserSessions(userId: string): Promise<void> {
  await db
    .delete(sessions)
    .where(eq(sessions.user_id, userId));

  // Also clear user cache
  await cache.delete(`session:${userId}`);
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const result = await db
    .delete(sessions)
    .where(gt(new Date(), sessions.expires_at));

  return result.rowCount || 0;
}

/**
 * Cache user session data
 */
export async function cacheUserSession(payload: JWTPayload): Promise<void> {
  await cache.set(
    `session:${payload.userId}`,
    {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    },
    CACHE_TTL.SESSION
  );
}

/**
 * Get cached user session
 */
export async function getCachedUserSession(userId: string): Promise<JWTPayload | null> {
  return cache.get<JWTPayload>(`session:${userId}`);
}

/**
 * Invalidate user session cache
 */
export async function invalidateUserSessionCache(userId: string): Promise<void> {
  await cache.delete(`session:${userId}`);
}

/**
 * Get active session count for a user
 */
export async function getUserActiveSessionCount(userId: string): Promise<number> {
  const result = await db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.user_id, userId),
        gt(sessions.expires_at, new Date())
      )
    );

  return result.length;
}
