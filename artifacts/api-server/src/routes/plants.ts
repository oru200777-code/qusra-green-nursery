import { Router } from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import { db } from "@workspace/db";
import { plantsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// ─── Multer: accept up to 50 MB, store to disk ───────────────────────────────
const workspaceRoot = process.cwd().endsWith(path.join("artifacts", "api-server"))
  ? path.resolve(process.cwd(), "../..")
  : process.cwd();

const uploadsDir = path.resolve(workspaceRoot, "artifacts/api-server/uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `plant-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// ─── List plants ─────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { category, search, featured } = req.query as Record<string, string>;
    const conditions = [];

    if (category) {
      const cat = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.slug, category))
        .limit(1);
      if (cat.length > 0) {
        conditions.push(eq(plantsTable.categoryId, cat[0].id));
      }
    }

    if (search) {
      conditions.push(ilike(plantsTable.nameAr, `%${search}%`));
    }

    if (featured === "true") {
      conditions.push(eq(plantsTable.isFeatured, true));
    }

    const plants = await db
      .select({
        id: plantsTable.id,
        nameAr: plantsTable.nameAr,
        nameEn: plantsTable.nameEn,
        categoryId: plantsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        price: plantsTable.price,
        imageUrl: plantsTable.imageUrl,
        sunLight: plantsTable.sunLight,
        waterNeeds: plantsTable.waterNeeds,
        size: plantsTable.size,
        notes: plantsTable.notes,
        inStock: plantsTable.inStock,
        isFeatured: plantsTable.isFeatured,
        createdAt: plantsTable.createdAt,
      })
      .from(plantsTable)
      .leftJoin(categoriesTable, eq(plantsTable.categoryId, categoriesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(plantsTable.createdAt);

    res.json(plants);
  } catch (err) {
    req.log.error({ err }, "Error listing plants");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Stats ────────────────────────────────────────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const [totalRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(plantsTable);

    const [inStockRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(plantsTable)
      .where(eq(plantsTable.inStock, true));

    const [featuredRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(plantsTable)
      .where(eq(plantsTable.isFeatured, true));

    const byCategory = await db
      .select({
        categoryId: plantsTable.categoryId,
        nameAr: categoriesTable.nameAr,
        count: sql<number>`count(*)::int`,
      })
      .from(plantsTable)
      .leftJoin(categoriesTable, eq(plantsTable.categoryId, categoriesTable.id))
      .groupBy(plantsTable.categoryId, categoriesTable.nameAr);

    res.json({
      total: totalRow.count,
      inStock: inStockRow.count,
      featured: featuredRow.count,
      byCategory,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Featured plants ──────────────────────────────────────────────────────────
router.get("/featured", async (req, res) => {
  try {
    const plants = await db
      .select({
        id: plantsTable.id,
        nameAr: plantsTable.nameAr,
        nameEn: plantsTable.nameEn,
        categoryId: plantsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        price: plantsTable.price,
        imageUrl: plantsTable.imageUrl,
        sunLight: plantsTable.sunLight,
        waterNeeds: plantsTable.waterNeeds,
        size: plantsTable.size,
        notes: plantsTable.notes,
        inStock: plantsTable.inStock,
        isFeatured: plantsTable.isFeatured,
        createdAt: plantsTable.createdAt,
      })
      .from(plantsTable)
      .leftJoin(categoriesTable, eq(plantsTable.categoryId, categoriesTable.id))
      .where(eq(plantsTable.isFeatured, true))
      .limit(10);

    res.json(plants);
  } catch (err) {
    req.log.error({ err }, "Error getting featured plants");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Get single plant ─────────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [plant] = await db
      .select({
        id: plantsTable.id,
        nameAr: plantsTable.nameAr,
        nameEn: plantsTable.nameEn,
        categoryId: plantsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        price: plantsTable.price,
        imageUrl: plantsTable.imageUrl,
        sunLight: plantsTable.sunLight,
        waterNeeds: plantsTable.waterNeeds,
        size: plantsTable.size,
        notes: plantsTable.notes,
        inStock: plantsTable.inStock,
        isFeatured: plantsTable.isFeatured,
        createdAt: plantsTable.createdAt,
      })
      .from(plantsTable)
      .leftJoin(categoriesTable, eq(plantsTable.categoryId, categoriesTable.id))
      .where(eq(plantsTable.id, id));

    if (!plant) return res.status(404).json({ error: "Plant not found" });
    res.json(plant);
  } catch (err) {
    req.log.error({ err }, "Error getting plant");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Create plant ─────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { nameAr, nameEn, categoryId, price, imageUrl, sunLight, waterNeeds, size, notes, inStock, isFeatured } = req.body;
    const [plant] = await db
      .insert(plantsTable)
      .values({
        nameAr,
        nameEn: nameEn ?? null,
        categoryId: Number(categoryId),
        price: String(price),
        imageUrl: imageUrl ?? null,
        sunLight: sunLight ?? null,
        waterNeeds: waterNeeds ?? null,
        size: size ?? null,
        notes: notes ?? null,
        inStock: inStock !== undefined ? Boolean(inStock) : true,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
      })
      .returning();

    res.status(201).json({ ...plant, categoryNameAr: null });
  } catch (err) {
    req.log.error({ err }, "Error creating plant");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Update plant ─────────────────────────────────────────────────────────────
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nameAr, nameEn, categoryId, price, imageUrl, sunLight, waterNeeds, size, notes, inStock, isFeatured } = req.body;

    const updates: Record<string, unknown> = {};
    if (nameAr !== undefined) updates.nameAr = nameAr;
    if (nameEn !== undefined) updates.nameEn = nameEn;
    if (categoryId !== undefined) updates.categoryId = Number(categoryId);
    if (price !== undefined) updates.price = String(price);
    if (imageUrl !== undefined) updates.imageUrl = imageUrl;
    if (sunLight !== undefined) updates.sunLight = sunLight;
    if (waterNeeds !== undefined) updates.waterNeeds = waterNeeds;
    if (size !== undefined) updates.size = size;
    if (notes !== undefined) updates.notes = notes;
    if (inStock !== undefined) updates.inStock = Boolean(inStock);
    if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);

    const [plant] = await db
      .update(plantsTable)
      .set(updates)
      .where(eq(plantsTable.id, id))
      .returning();

    if (!plant) return res.status(404).json({ error: "Plant not found" });

    const [cat] = await db
      .select({ nameAr: categoriesTable.nameAr })
      .from(categoriesTable)
      .where(eq(categoriesTable.id, plant.categoryId));

    res.json({ ...plant, categoryNameAr: cat?.nameAr ?? null });
  } catch (err) {
    req.log.error({ err }, "Error updating plant");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Delete plant ─────────────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(plantsTable).where(eq(plantsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting plant");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Upload plant image (50 MB, multipart) ────────────────────────────────────
router.post("/:id/image", upload.single("image"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    const imageUrl = `/api/uploads/${req.file.filename}`;

    const [plant] = await db
      .update(plantsTable)
      .set({ imageUrl })
      .where(eq(plantsTable.id, id))
      .returning();

    if (!plant) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: "Plant not found" });
    }

    req.log.info({ plantId: id, imageUrl }, "Plant image uploaded");
    res.json({ imageUrl });
  } catch (err) {
    req.log.error({ err }, "Error uploading plant image");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
