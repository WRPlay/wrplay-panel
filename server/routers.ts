import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import {
  getDevicesByUserId,
  createDevice,
  updateDevice,
  deleteDevice,
  getDeviceByMacAndKey,
  getStreamListsByDeviceId,
  createStreamList,
  updateStreamList,
  deleteStreamList,
  getDnsConfigByUserId,
  createDnsConfig,
  updateDnsConfig,
  getVisualCustomizationByUserId,
  createVisualCustomization,
  updateVisualCustomization,
  createAccessLog,
} from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new Error("Unauthorized: Admin access required");
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Device management
  device: router({
    list: adminProcedure.query(async ({ ctx }) => {
      return getDevicesByUserId(ctx.user.id);
    }),

    create: adminProcedure.input(
      z.object({
        macAddress: z.string().regex(/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/, "Invalid MAC address format"),
        deviceName: z.string().min(1, "Device name is required"),
      })
    ).mutation(async ({ input, ctx }) => {
      const accessKey = nanoid(32);
      await createDevice(ctx.user.id, input.macAddress.toUpperCase(), input.deviceName, accessKey);
      return { success: true, accessKey };
    }),

    update: adminProcedure.input(
      z.object({
        deviceId: z.number(),
        deviceName: z.string().optional(),
        isActive: z.boolean().optional(),
        expiresAt: z.date().optional(),
      })
    ).mutation(async ({ input, ctx }) => {
      const device = await getDevicesByUserId(ctx.user.id);
      if (!device.find((d) => d.id === input.deviceId)) {
        throw new Error("Device not found");
      }
      await updateDevice(input.deviceId, {
        deviceName: input.deviceName,
        isActive: input.isActive,
        expiresAt: input.expiresAt,
      });
      return { success: true };
    }),

    delete: adminProcedure.input(z.object({ deviceId: z.number() })).mutation(async ({ input, ctx }) => {
      const device = await getDevicesByUserId(ctx.user.id);
      if (!device.find((d) => d.id === input.deviceId)) {
        throw new Error("Device not found");
      }
      await deleteDevice(input.deviceId);
      return { success: true };
    }),
  }),

  // Stream list management
  streamList: router({
    listByDevice: adminProcedure.input(z.object({ deviceId: z.number() })).query(async ({ input, ctx }) => {
      const device = await getDevicesByUserId(ctx.user.id);
      if (!device.find((d) => d.id === input.deviceId)) {
        throw new Error("Device not found");
      }
      return getStreamListsByDeviceId(input.deviceId);
    }),

    create: adminProcedure.input(
      z.object({
        deviceId: z.number(),
        listName: z.string().min(1, "List name is required"),
        listUrl: z.string().url("Invalid URL"),
        password: z.string().optional(),
      })
    ).mutation(async ({ input, ctx }) => {
      const device = await getDevicesByUserId(ctx.user.id);
      if (!device.find((d) => d.id === input.deviceId)) {
        throw new Error("Device not found");
      }
      await createStreamList(input.deviceId, input.listName, input.listUrl, input.password);
      return { success: true };
    }),

    update: adminProcedure.input(
      z.object({
        listId: z.number(),
        listName: z.string().optional(),
        listUrl: z.string().url().optional(),
        password: z.string().optional(),
        isActive: z.boolean().optional(),
        expiresAt: z.date().optional(),
      })
    ).mutation(async ({ input, ctx }) => {
      // Verify ownership
      const devices = await getDevicesByUserId(ctx.user.id);
      const deviceIds = devices.map((d) => d.id);
      
      let isOwner = false;
      for (const deviceId of deviceIds) {
        const lists = await getStreamListsByDeviceId(deviceId);
        if (lists.find((l) => l.id === input.listId)) {
          isOwner = true;
          break;
        }
      }
      
      if (!isOwner) {
        throw new Error("List not found");
      }

      await updateStreamList(input.listId, {
        listName: input.listName,
        listUrl: input.listUrl,
        password: input.password,
        isPasswordProtected: input.password ? true : undefined,
        isActive: input.isActive,
        expiresAt: input.expiresAt,
      });
      return { success: true };
    }),

    delete: adminProcedure.input(z.object({ listId: z.number() })).mutation(async ({ input, ctx }) => {
      // Verify ownership
      const devices = await getDevicesByUserId(ctx.user.id);
      const deviceIds = devices.map((d) => d.id);
      
      let isOwner = false;
      for (const deviceId of deviceIds) {
        const lists = await getStreamListsByDeviceId(deviceId);
        if (lists.find((l) => l.id === input.listId)) {
          isOwner = true;
          break;
        }
      }
      
      if (!isOwner) {
        throw new Error("List not found");
      }

      await deleteStreamList(input.listId);
      return { success: true };
    }),
  }),

  // DNS management
  dns: router({
    list: adminProcedure.query(async ({ ctx }) => {
      return getDnsConfigByUserId(ctx.user.id);
    }),

    create: adminProcedure.input(
      z.object({
        primaryDns: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/, "Invalid primary DNS"),
        secondaryDns: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/, "Invalid secondary DNS").optional(),
        deviceId: z.number().optional(),
        isGlobal: z.boolean().default(false),
      })
    ).mutation(async ({ input, ctx }) => {
      if (input.deviceId) {
        const device = await getDevicesByUserId(ctx.user.id);
        if (!device.find((d) => d.id === input.deviceId)) {
          throw new Error("Device not found");
        }
      }
      await createDnsConfig(ctx.user.id, input.primaryDns, input.secondaryDns, input.deviceId, input.isGlobal);
      return { success: true };
    }),

    update: adminProcedure.input(
      z.object({
        configId: z.number(),
        primaryDns: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/).optional(),
        secondaryDns: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/).optional(),
      })
    ).mutation(async ({ input, ctx }) => {
      const configs = await getDnsConfigByUserId(ctx.user.id);
      if (!configs.find((c) => c.id === input.configId)) {
        throw new Error("DNS config not found");
      }
      await updateDnsConfig(input.configId, {
        primaryDns: input.primaryDns,
        secondaryDns: input.secondaryDns,
      });
      return { success: true };
    }),
  }),

  // Visual customization
  customization: router({
    list: adminProcedure.query(async ({ ctx }) => {
      return getVisualCustomizationByUserId(ctx.user.id);
    }),

    create: adminProcedure.input(
      z.object({
        logoUrl: z.string().url().optional(),
        backgroundUrl: z.string().url().optional(),
        primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        deviceId: z.number().optional(),
        isGlobal: z.boolean().default(false),
      })
    ).mutation(async ({ input, ctx }) => {
      if (input.deviceId) {
        const device = await getDevicesByUserId(ctx.user.id);
        if (!device.find((d) => d.id === input.deviceId)) {
          throw new Error("Device not found");
        }
      }
      await createVisualCustomization(ctx.user.id, {
        logoUrl: input.logoUrl,
        backgroundUrl: input.backgroundUrl,
        primaryColor: input.primaryColor,
        secondaryColor: input.secondaryColor,
        accentColor: input.accentColor,
        deviceId: input.deviceId,
        isGlobal: input.isGlobal,
      });
      return { success: true };
    }),

    update: adminProcedure.input(
      z.object({
        customizationId: z.number(),
        logoUrl: z.string().url().optional(),
        backgroundUrl: z.string().url().optional(),
        primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      })
    ).mutation(async ({ input, ctx }) => {
      const customizations = await getVisualCustomizationByUserId(ctx.user.id);
      if (!customizations.find((c) => c.id === input.customizationId)) {
        throw new Error("Customization not found");
      }
      await updateVisualCustomization(input.customizationId, {
        logoUrl: input.logoUrl,
        backgroundUrl: input.backgroundUrl,
        primaryColor: input.primaryColor,
        secondaryColor: input.secondaryColor,
        accentColor: input.accentColor,
      });
      return { success: true };
    }),
  }),

  // Public portal API (for the WR Play app)
  portal: router({
    authenticate: publicProcedure.input(
      z.object({
        macAddress: z.string(),
        accessKey: z.string(),
      })
    ).mutation(async ({ input, ctx }) => {
      const device = await getDeviceByMacAndKey(input.macAddress, input.accessKey);
      
      if (!device) {
        await createAccessLog(0, input.macAddress, input.accessKey, "invalid_key", ctx.req.ip);
        throw new Error("Invalid MAC or access key");
      }

      if (!device.isActive) {
        await createAccessLog(device.id, input.macAddress, input.accessKey, "failed", ctx.req.ip);
        throw new Error("Device is inactive");
      }

      if (device.expiresAt && new Date() > device.expiresAt) {
        await createAccessLog(device.id, input.macAddress, input.accessKey, "expired", ctx.req.ip);
        throw new Error("Device has expired");
      }

      await updateDevice(device.id, { lastAccessedAt: new Date() });
      await createAccessLog(device.id, input.macAddress, input.accessKey, "success", ctx.req.ip);

      return { success: true, deviceId: device.id };
    }),

    getConfig: publicProcedure.input(z.object({ deviceId: z.number() })).query(async ({ input }) => {
      const lists = await getStreamListsByDeviceId(input.deviceId);
      const dnsConfigs = await getDnsConfigByUserId(1); // TODO: Get actual user ID from device
      const customizations = await getVisualCustomizationByUserId(1); // TODO: Get actual user ID from device

      return {
        lists: lists.filter((l) => l.isActive && (!l.expiresAt || new Date() <= l.expiresAt)),
        dns: dnsConfigs,
        customizations: customizations,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
