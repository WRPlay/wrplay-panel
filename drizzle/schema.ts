import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, longtext, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Dispositivos registrados no sistema
 * Cada dispositivo tem um MAC address único e uma chave de acesso gerada automaticamente
 */
export const devices = mysqlTable("devices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Owner do dispositivo
  macAddress: varchar("macAddress", { length: 17 }).notNull().unique(), // Formato: AA:BB:CC:DD:EE:FF
  deviceName: varchar("deviceName", { length: 255 }).notNull(),
  accessKey: varchar("accessKey", { length: 64 }).notNull().unique(), // Chave única gerada automaticamente
  isActive: boolean("isActive").default(true).notNull(),
  expiresAt: timestamp("expiresAt"), // Data de vencimento do dispositivo
  lastAccessedAt: timestamp("lastAccessedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Device = typeof devices.$inferSelect;
export type InsertDevice = typeof devices.$inferInsert;

/**
 * Listas de streaming M3U8/HLS/TS/MPEGTS
 * Cada lista é associada a um dispositivo e pode ter proteção por senha
 */
export const streamLists = mysqlTable("streamLists", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("deviceId").notNull(), // Dispositivo associado
  listName: varchar("listName", { length: 255 }).notNull(),
  listUrl: text("listUrl").notNull(), // URL da lista M3U8/HLS/TS/MPEGTS
  password: varchar("password", { length: 255 }), // Senha opcional para proteção
  isPasswordProtected: boolean("isPasswordProtected").default(false).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  expiresAt: timestamp("expiresAt"), // Data de vencimento da lista
  lastUpdatedAt: timestamp("lastUpdatedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StreamList = typeof streamLists.$inferSelect;
export type InsertStreamList = typeof streamLists.$inferInsert;

/**
 * Configurações de DNS
 * Permite troca de DNS em massa ou por dispositivo
 */
export const dnsConfigs = mysqlTable("dnsConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Owner
  deviceId: int("deviceId"), // Se null, aplica a todos os dispositivos do usuário
  primaryDns: varchar("primaryDns", { length: 15 }).notNull(), // Ex: 8.8.8.8
  secondaryDns: varchar("secondaryDns", { length: 15 }), // Ex: 8.8.4.4
  isGlobal: boolean("isGlobal").default(false).notNull(), // true = em massa, false = por dispositivo
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DnsConfig = typeof dnsConfigs.$inferSelect;
export type InsertDnsConfig = typeof dnsConfigs.$inferInsert;

/**
 * Personalizações visuais do app
 * Logo, fundo e outras configurações de tema
 */
export const visualCustomizations = mysqlTable("visualCustomizations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Owner
  deviceId: int("deviceId"), // Se null, aplica a todos os dispositivos do usuário
  logoUrl: text("logoUrl"), // URL da logo armazenada
  backgroundUrl: text("backgroundUrl"), // URL do fundo armazenado
  primaryColor: varchar("primaryColor", { length: 7 }).default("#FF0000"), // Cor primária em hex
  secondaryColor: varchar("secondaryColor", { length: 7 }).default("#1a1a1a"), // Cor secundária em hex
  accentColor: varchar("accentColor", { length: 7 }).default("#E50914"), // Cor de destaque em hex
  isGlobal: boolean("isGlobal").default(false).notNull(), // true = em massa, false = por dispositivo
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VisualCustomization = typeof visualCustomizations.$inferSelect;
export type InsertVisualCustomization = typeof visualCustomizations.$inferInsert;

/**
 * Histórico de acessos dos dispositivos
 * Para auditoria e monitoramento
 */
export const accessLogs = mysqlTable("accessLogs", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("deviceId").notNull(),
  macAddress: varchar("macAddress", { length: 17 }).notNull(),
  accessKey: varchar("accessKey", { length: 64 }).notNull(),
  status: mysqlEnum("status", ["success", "failed", "expired", "invalid_key"]).notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 ou IPv6
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AccessLog = typeof accessLogs.$inferSelect;
export type InsertAccessLog = typeof accessLogs.$inferInsert;

/**
 * Configurações globais do sistema
 * Armazena dados como DNS global, personalizações globais, etc.
 */
export const systemSettings = mysqlTable("systemSettings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Owner
  settingKey: varchar("settingKey", { length: 255 }).notNull(),
  settingValue: longtext("settingValue").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;
