import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, wishlistsTable, coursesTable, enrollmentsTable, categoriesTable, reviewsTable, lessonsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { authenticate, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/users", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const { role } = req.query as any;
    const conditions: any[] = [];
    if (role) conditions.push(eq(usersTable.role, role));

    const query = conditions.length
      ? db.select().from(usersTable).where(conditions[0])
      : db.select().from(usersTable);

    const users = await query;
    res.json(users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.avatar,
      bio: u.bio,
      isBlocked: u.isBlocked,
      createdAt: u.createdAt,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/users/:userId/block", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const { isBlocked } = req.body;
    const updated = await db.update(usersTable).set({ isBlocked }).where(eq(usersTable.id, userId)).returning();
    if (!updated.length) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    const u = updated[0];
    res.json({ id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar, bio: u.bio, isBlocked: u.isBlocked, createdAt: u.createdAt });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/users/:userId/role", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const { role } = req.body;
    const updated = await db.update(usersTable).set({ role }).where(eq(usersTable.id, userId)).returning();
    if (!updated.length) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    const u = updated[0];
    res.json({ id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar, bio: u.bio, isBlocked: u.isBlocked, createdAt: u.createdAt });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/users/me/wishlist", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const items = await db.select({
      wishlist: wishlistsTable,
      course: coursesTable,
      instructor: { name: usersTable.name, avatar: usersTable.avatar },
      category: { name: categoriesTable.name },
    })
      .from(wishlistsTable)
      .leftJoin(coursesTable, eq(wishlistsTable.courseId, coursesTable.id))
      .leftJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
      .leftJoin(categoriesTable, eq(coursesTable.categoryId, categoriesTable.id))
      .where(eq(wishlistsTable.userId, user.id));

    const results = await Promise.all(
      items.map(async ({ course, instructor, category }) => {
        if (!course) return null;

        const [ratingResult] = await db
          .select({ avg: sql<number>`coalesce(avg(rating), 0)::float`, count: sql<number>`count(*)::int` })
          .from(reviewsTable).where(eq(reviewsTable.courseId, course.id));

        const [enrollCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(enrollmentsTable).where(eq(enrollmentsTable.courseId, course.id));

        const [lessonCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(lessonsTable).where(eq(lessonsTable.courseId, course.id));

        return {
          ...course,
          instructorName: instructor?.name || "Unknown",
          instructorAvatar: instructor?.avatar,
          categoryName: category?.name || "General",
          rating: Math.round((ratingResult?.avg || 0) * 10) / 10,
          reviewCount: ratingResult?.count || 0,
          enrollmentCount: enrollCount?.count || 0,
          lessonCount: lessonCount?.count || 0,
        };
      })
    );

    res.json(results.filter(Boolean));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/users/me/wishlist/:courseId", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const courseId = Number(req.params.courseId);
    const existing = await db.select().from(wishlistsTable)
      .where(and(eq(wishlistsTable.userId, user.id), eq(wishlistsTable.courseId, courseId)))
      .limit(1);
    if (!existing.length) {
      await db.insert(wishlistsTable).values({ userId: user.id, courseId });
    }
    res.json({ message: "Added to wishlist" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/users/me/wishlist/:courseId", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const courseId = Number(req.params.courseId);
    await db.delete(wishlistsTable).where(and(eq(wishlistsTable.userId, user.id), eq(wishlistsTable.courseId, courseId)));
    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
