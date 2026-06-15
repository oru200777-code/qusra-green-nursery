import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function ensureSettings() {
  const existing = await db.select().from(settingsTable).limit(1);
  if (existing.length === 0) {
    const [created] = await db.insert(settingsTable).values({}).returning();
    return created;
  }
  return existing[0];
}

// Get settings
router.get("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    const { adminPassword: _pw, ...safe } = settings;
    res.json(safe);
  } catch (err) {
    req.log.error({ err }, "Error getting settings");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update settings
router.patch("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    const {
      nurseryName, showPrices, adminPassword,
      phone, whatsapp, email, workingHours,
      address, googleMapsUrl, instagram, facebook,
    } = req.body;

    const updates: Record<string, unknown> = {};
    if (nurseryName !== undefined) updates.nurseryName = nurseryName;
    if (showPrices !== undefined) updates.showPrices = Boolean(showPrices);
    if (adminPassword !== undefined) updates.adminPassword = adminPassword;
    if (phone !== undefined) updates.phone = phone;
    if (whatsapp !== undefined) updates.whatsapp = whatsapp;
    if (email !== undefined) updates.email = email;
    if (workingHours !== undefined) updates.workingHours = workingHours;
    if (address !== undefined) updates.address = address;
    if (googleMapsUrl !== undefined) updates.googleMapsUrl = googleMapsUrl;
    if (instagram !== undefined) updates.instagram = instagram;
    if (facebook !== undefined) updates.facebook = facebook;

    const [updated] = await db
      .update(settingsTable)
      .set(updates)
      .where(eq(settingsTable.id, settings.id))
      .returning();

    const { adminPassword: _pw, ...safe } = updated;
    res.json(safe);
  } catch (err) {
    req.log.error({ err }, "Error updating settings");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Verify admin password — mounted at /api/admin so path is just /verify
router.post("/verify", async (req, res) => {
  try {
    const { password } = req.body;
    const settings = await ensureSettings();
    const success = settings.adminPassword === (password ?? "");
    res.json({ success });
  } catch (err) {
    req.log.error({ err }, "Error verifying admin");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
