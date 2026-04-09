import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, usersTable, activityTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.get("/courses/:courseId/reviews", async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const reviews = await db
      .select({
        review: reviewsTable,
        user: { name: usersTable.name, avatar: usersTable.avatar },
      })
      .from(reviewsTable)
      .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
      .where(eq(reviewsTable.courseId, courseId))
      .orderBy(desc(reviewsTable.createdAt));

    res.json(reviews.map(({ review, user }) => ({
      id: review.id,
      courseId: review.courseId,
      userId: review.userId,
      userName: user?.name || "Anonymous",
      userAvatar: user?.avatar,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/courses/:courseId/reviews", authenticate, async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      res.status(400).json({ message: "Rating and comment are required" });
      return;
    }

    const reviews = await db.insert(reviewsTable).values({
      courseId,
      userId: user.id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment,
    }).returning();

    await db.insert(activityTable).values({
      type: "review",
      userId: user.id,
      courseId,
      message: `${user.name} reviewed a course with ${rating} stars`,
    });

    const r = reviews[0];
    res.status(201).json({
      id: r.id,
      courseId: r.courseId,
      userId: r.userId,
      userName: user.name,
      userAvatar: user.avatar,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
