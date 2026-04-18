import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, devices, streamLists, dnsConfigs, visualCustomizations, accessLogs } from "../drizzle/schema";
import type { InsertDevice, InsertStreamList, InsertDnsConfig, InsertVisualCustomization } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Device helpers
export async function getDeviceByMacAndKey(macAddress: string, accessKey: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(devices)
    .where(eq(devices.macAddress, macAddress) && eq(devices.accessKey, accessKey))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getDevicesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(devices).where(eq(devices.userId, userId));
}

export async function createDevice(userId: number, macAddress: string, deviceName: string, accessKey: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(devices).values({
    userId,
    macAddress,
    deviceName,
    accessKey,
  });
  return result;
}

export async function updateDevice(deviceId: number, data: Partial<InsertDevice>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(devices).set(data).where(eq(devices.id, deviceId));
}

export async function deleteDevice(deviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(devices).where(eq(devices.id, deviceId));
}

// Stream List helpers
export async function getStreamListsByDeviceId(deviceId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(streamLists).where(eq(streamLists.deviceId, deviceId));
}

export async function createStreamList(deviceId: number, listName: string, listUrl: string, password?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(streamLists).values({
    deviceId,
    listName,
    listUrl,
    password,
    isPasswordProtected: !!password,
  });
}

export async function updateStreamList(listId: number, data: Partial<InsertStreamList>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(streamLists).set(data).where(eq(streamLists.id, listId));
}

export async function deleteStreamList(listId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(streamLists).where(eq(streamLists.id, listId));
}

// DNS Config helpers
export async function getDnsConfigByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(dnsConfigs).where(eq(dnsConfigs.userId, userId));
}

export async function createDnsConfig(userId: number, primaryDns: string, secondaryDns?: string, deviceId?: number, isGlobal: boolean = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(dnsConfigs).values({
    userId,
    primaryDns,
    secondaryDns,
    deviceId,
    isGlobal,
  });
}

export async function updateDnsConfig(configId: number, data: Partial<InsertDnsConfig>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(dnsConfigs).set(data).where(eq(dnsConfigs.id, configId));
}

// Visual Customization helpers
export async function getVisualCustomizationByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(visualCustomizations).where(eq(visualCustomizations.userId, userId));
}

export async function createVisualCustomization(userId: number, data: Partial<InsertVisualCustomization>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(visualCustomizations).values({
    userId,
    ...data,
  });
}

export async function updateVisualCustomization(customizationId: number, data: Partial<InsertVisualCustomization>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(visualCustomizations).set(data).where(eq(visualCustomizations.id, customizationId));
}

// Access Log helper
export async function createAccessLog(deviceId: number, macAddress: string, accessKey: string, status: "success" | "failed" | "expired" | "invalid_key", ipAddress?: string, userAgent?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(accessLogs).values({
    deviceId,
    macAddress,
    accessKey,
    status,
    ipAddress,
    userAgent,
  });
}
