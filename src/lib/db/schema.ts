// Drizzle ORM schema definitions
import { pgTable, uuid, varchar, text, timestamp, boolean, jsonb, index } from 'drizzle-orm/pg-core';

// Users table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  password_hash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).default('editor'),
  is_active: boolean('is_active').default(true),
  last_login: timestamp('last_login'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
}, (table) => ({
  emailIdx: index('idx_users_email').on(table.email),
  usernameIdx: index('idx_users_username').on(table.username),
}));

// Sessions table
export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  refresh_token: varchar('refresh_token', { length: 500 }).notNull().unique(),
  expires_at: timestamp('expires_at').notNull(),
  created_at: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('idx_sessions_user_id').on(table.user_id),
  refreshTokenIdx: index('idx_sessions_refresh_token').on(table.refresh_token),
}));

// Blog posts table
export const blog_posts = pgTable('blog_posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  sub_category: varchar('sub_category', { length: 50 }),
  status: varchar('status', { length: 20 }).default('draft'),
  author_id: uuid('author_id').references(() => users.id),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
}, (table) => ({
  statusIdx: index('idx_blog_posts_status').on(table.status),
  categoryIdx: index('idx_blog_posts_category').on(table.category),
  authorIdIdx: index('idx_blog_posts_author_id').on(table.author_id),
}));

// System logs table
export const system_logs = pgTable('system_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  level: varchar('level', { length: 20 }).notNull(),
  source: varchar('source', { length: 100 }).notNull(),
  message: text('message').notNull(),
  metadata: jsonb('metadata'),
  created_at: timestamp('created_at').defaultNow(),
}, (table) => ({
  levelIdx: index('idx_system_logs_level').on(table.level),
  createdAtIdx: index('idx_system_logs_created_at').on(table.created_at),
}));

// MCP servers table
export const mcp_servers = pgTable('mcp_servers', {
  id: uuid('id').defaultRandom().primaryKey(),
  server_name: varchar('server_name', { length: 100 }).notNull().unique(),
  server_type: varchar('server_type', { length: 50 }).notNull(),
  status: varchar('status', { length: 20 }).default('inactive'),
  last_heartbeat: timestamp('last_heartbeat'),
  configuration: jsonb('configuration'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
}, (table) => ({
  statusIdx: index('idx_mcp_servers_status').on(table.status),
  serverNameIdx: index('idx_mcp_servers_server_name').on(table.server_name),
}));

// Type exports for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;

export type BlogPost = typeof blog_posts.$inferSelect;
export type NewBlogPost = typeof blog_posts.$inferInsert;

export type SystemLog = typeof system_logs.$inferSelect;
export type NewSystemLog = typeof system_logs.$inferInsert;

export type MCPServer = typeof mcp_servers.$inferSelect;
export type NewMCPServer = typeof mcp_servers.$inferInsert;
