import { Router } from "express";
import { db } from "@workspace/db";
import { plantsTable, categoriesTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";

const router = Router();

// Export catalog as JSON
router.get("/export", async (req, res) => {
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
      .leftJoin(categoriesTable, eq(plantsTable.categoryId, categoriesTable.id));

    const categories = await db
      .select({
        id: categoriesTable.id,
        nameAr: categoriesTable.nameAr,
        slug: categoriesTable.slug,
        order: categoriesTable.order,
        plantCount: sql<number>`count(${plantsTable.id})::int`,
      })
      .from(categoriesTable)
      .leftJoin(plantsTable, eq(plantsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id);

    res.json({ plants, categories });
  } catch (err) {
    req.log.error({ err }, "Error exporting catalog");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Import catalog from JSON
router.post("/import", async (req, res) => {
  try {
    const { plants = [], categories = [] } = req.body;

    let plantsImported = 0;
    let categoriesImported = 0;

    for (const cat of categories) {
      await db
        .insert(categoriesTable)
        .values({ nameAr: cat.nameAr, slug: cat.slug, order: cat.order ?? 0 })
        .onConflictDoNothing();
      categoriesImported++;
    }

    for (const plant of plants) {
      await db
        .insert(plantsTable)
        .values({
          nameAr: plant.nameAr,
          nameEn: plant.nameEn ?? null,
          categoryId: plant.categoryId,
          price: String(plant.price),
          imageUrl: plant.imageUrl ?? null,
          sunLight: plant.sunLight ?? null,
          waterNeeds: plant.waterNeeds ?? null,
          size: plant.size ?? null,
          notes: plant.notes ?? null,
          inStock: plant.inStock ?? true,
          isFeatured: plant.isFeatured ?? false,
        })
        .onConflictDoNothing();
      plantsImported++;
    }

    res.json({ plantsImported, categoriesImported });
  } catch (err) {
    req.log.error({ err }, "Error importing catalog");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
