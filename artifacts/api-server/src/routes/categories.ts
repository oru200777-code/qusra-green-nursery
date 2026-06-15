import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, plantsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// List all categories with plant counts
router.get("/", async (req, res) => {
  try {
    const rows = await db
      .select({
        id: categoriesTable.id,
        nameAr: categoriesTable.nameAr,
        slug: categoriesTable.slug,
        order: categoriesTable.order,
        plantCount: sql<number>`count(${plantsTable.id})::int`,
      })
      .from(categoriesTable)
      .leftJoin(plantsTable, eq(plantsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id)
      .orderBy(categoriesTable.order, categoriesTable.id);

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing categories");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create category
router.post("/", async (req, res) => {
  try {
    const { nameAr, slug, order } = req.body;
    const [cat] = await db
      .insert(categoriesTable)
      .values({ nameAr, slug, order: order ?? 0 })
      .returning();
    res.status(201).json({ ...cat, plantCount: 0 });
  } catch (err) {
    req.log.error({ err }, "Error creating category");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update category
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nameAr, slug, order } = req.body;

    const updates: Record<string, unknown> = {};
    if (nameAr !== undefined) updates.nameAr = nameAr;
    if (slug !== undefined) updates.slug = slug;
    if (order !== undefined) updates.order = Number(order);

    const [cat] = await db
      .update(categoriesTable)
      .set(updates)
      .where(eq(categoriesTable.id, id))
      .returning();

    if (!cat) return res.status(404).json({ error: "Category not found" });

    const [{ plantCount }] = await db
      .select({ plantCount: sql<number>`count(${plantsTable.id})::int` })
      .from(plantsTable)
      .where(eq(plantsTable.categoryId, id));

    res.json({ ...cat, plantCount });
  } catch (err) {
    req.log.error({ err }, "Error updating category");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete category
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting category");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
