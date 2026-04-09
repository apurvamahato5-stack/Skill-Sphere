import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, coursesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { authenticate, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    const counts = await db.select({
      categoryId: coursesTable.categoryId,
      count: sql<number>`count(*)::int`,
    }).from(coursesTable).where(eq(coursesTable.isPublished, true)).groupBy(coursesTable.categoryId);

    const countMap = new Map(counts.map(c => [c.categoryId, c.count]));

    res.json(categories.map(c => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      courseCount: countMap.get(c.id) || 0,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/categories", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const { name, icon } = req.body;
    if (!name) {
      res.status(400).json({ message: "Name is required" });
      return;
    }
    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const cats = await db.insert(categoriesTable).values({ name, slug, icon }).returning();
    const cat = cats[0];
    res.status(201).json({ id: cat.id, name: cat.name, slug: cat.slug, icon: cat.icon, courseCount: 0 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
