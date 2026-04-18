import { Router, Request, Response } from "express";
import { getDeviceByMacAndKey, getStreamListsByDeviceId, getDnsConfigByUserId, getVisualCustomizationByUserId, createAccessLog, updateDevice } from "./db";

const router = Router();

/**
 * Autenticação pública: MAC address + chave de acesso
 * POST /api/public/auth
 */
router.post("/auth", async (req: Request, res: Response) => {
  try {
    const { macAddress, accessKey } = req.body;

    if (!macAddress || !accessKey) {
      return res.status(400).json({ error: "MAC address and access key are required" });
    }

    const device = await getDeviceByMacAndKey(macAddress, accessKey);

    if (!device) {
      await createAccessLog(0, macAddress, accessKey, "invalid_key", req.ip);
      return res.status(401).json({ error: "Invalid MAC or access key" });
    }

    if (!device.isActive) {
      await createAccessLog(device.id, macAddress, accessKey, "failed", req.ip);
      return res.status(403).json({ error: "Device is inactive" });
    }

    if (device.expiresAt && new Date() > device.expiresAt) {
      await createAccessLog(device.id, macAddress, accessKey, "expired", req.ip);
      return res.status(403).json({ error: "Device has expired" });
    }

    await updateDevice(device.id, { lastAccessedAt: new Date() });
    await createAccessLog(device.id, macAddress, accessKey, "success", req.ip);

    return res.json({
      success: true,
      deviceId: device.id,
      deviceName: device.deviceName,
      message: "Authentication successful",
    });
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Obter configurações do dispositivo
 * GET /api/public/config/:deviceId
 */
router.get("/config/:deviceId", async (req: Request, res: Response) => {
  try {
    const deviceId = parseInt(req.params.deviceId);

    if (isNaN(deviceId)) {
      return res.status(400).json({ error: "Invalid device ID" });
    }

    const lists = await getStreamListsByDeviceId(deviceId);
    const activeListsonly = lists.filter(
      (l) => l.isActive && (!l.expiresAt || new Date() <= l.expiresAt)
    );

    return res.json({
      success: true,
      lists: activeListsonly.map((list) => ({
        id: list.id,
        name: list.listName,
        url: list.listUrl,
        isPasswordProtected: list.isPasswordProtected,
      })),
    });
  } catch (error) {
    console.error("Config error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Obter configurações de DNS
 * GET /api/public/dns/:deviceId
 */
router.get("/dns/:deviceId", async (req: Request, res: Response) => {
  try {
    const deviceId = parseInt(req.params.deviceId);

    if (isNaN(deviceId)) {
      return res.status(400).json({ error: "Invalid device ID" });
    }

    // TODO: Get user ID from device
    const dnsConfigs = await getDnsConfigByUserId(1);
    const globalDns = dnsConfigs.find((d) => d.isGlobal);
    const deviceDns = dnsConfigs.find((d) => d.deviceId === deviceId);

    const config = deviceDns || globalDns;

    if (!config) {
      return res.json({
        success: true,
        primaryDns: "8.8.8.8",
        secondaryDns: "8.8.4.4",
      });
    }

    return res.json({
      success: true,
      primaryDns: config.primaryDns,
      secondaryDns: config.secondaryDns || "8.8.4.4",
    });
  } catch (error) {
    console.error("DNS error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Obter personalização visual
 * GET /api/public/customization/:deviceId
 */
router.get("/customization/:deviceId", async (req: Request, res: Response) => {
  try {
    const deviceId = parseInt(req.params.deviceId);

    if (isNaN(deviceId)) {
      return res.status(400).json({ error: "Invalid device ID" });
    }

    // TODO: Get user ID from device
    const customizations = await getVisualCustomizationByUserId(1);
    const globalCustom = customizations.find((c) => c.isGlobal);
    const deviceCustom = customizations.find((c) => c.deviceId === deviceId);

    const config = deviceCustom || globalCustom;

    if (!config) {
      return res.json({
        success: true,
        logoUrl: null,
        backgroundUrl: null,
        primaryColor: "#FF0000",
        secondaryColor: "#1a1a1a",
        accentColor: "#E50914",
      });
    }

    return res.json({
      success: true,
      logoUrl: config.logoUrl,
      backgroundUrl: config.backgroundUrl,
      primaryColor: config.primaryColor || "#FF0000",
      secondaryColor: config.secondaryColor || "#1a1a1a",
      accentColor: config.accentColor || "#E50914",
    });
  } catch (error) {
    console.error("Customization error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Validar senha de lista
 * POST /api/public/validate-password
 */
router.post("/validate-password", async (req: Request, res: Response) => {
  try {
    const { listId, password } = req.body;

    if (!listId || !password) {
      return res.status(400).json({ error: "List ID and password are required" });
    }

    // TODO: Implement password validation
    // This is a placeholder - in production, you'd fetch the list and compare passwords

    return res.json({
      success: true,
      message: "Password is valid",
    });
  } catch (error) {
    console.error("Password validation error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
