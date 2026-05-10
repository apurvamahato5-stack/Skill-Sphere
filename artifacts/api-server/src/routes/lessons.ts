import { Router } from "express";
import { db } from "@workspace/db";
import { lessonsTable, coursesTable, enrollmentsTable, usersTable } from "@workspace/db";
import { eq, and, asc } from "drizzle-orm";
import { authenticate, requireRole, verifyToken } from "../middlewares/auth";

const router = Router();

router.get("/courses/:courseId/lessons", async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);

    // Check if the requester is enrolled or is staff, to expose video URLs
    let showVideos = false;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const payload = verifyToken(token);
      if (payload) {
        const userId = payload.userId;
        // Look up user role
        const userRows = await db.select({ role: usersTable.role }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
        const role = userRows[0]?.role;
        if (role === "instructor" || role === "admin") {
          showVideos = true;
        } else {
          const enrollment = await db
            .select()
            .from(enrollmentsTable)
            .where(and(eq(enrollmentsTable.userId, userId), eq(enrollmentsTable.courseId, courseId)))
            .limit(1);
          showVideos = enrollment.length > 0;
        }
      }
    }

    const lessons = await db
      .select()
      .from(lessonsTable)
      .where(eq(lessonsTable.courseId, courseId))
      .orderBy(asc(lessonsTable.orderIndex));

    res.json(
      lessons.map((l) => ({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        description: l.description,
        videoUrl: (showVideos || l.isPreview) ? l.videoUrl : null,
        duration: l.duration,
        orderIndex: l.orderIndex,
        isPreview: l.isPreview,
        resourceUrl: l.resourceUrl,
      })),
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post(
  "/courses/:courseId/lessons",
  authenticate,
  requireRole("instructor", "admin"),
  async (req, res) => {
    try {
      const courseId = Number(req.params.courseId);
      const user = (req as any).user;

      const course = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.id, courseId))
        .limit(1);
      if (!course.length) {
        res.status(404).json({ message: "Course not found" });
        return;
      }
      if (user.role !== "admin" && course[0].instructorId !== user.id) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }

      const {
        title,
        description,
        videoUrl,
        duration,
        orderIndex,
        isPreview,
        resourceUrl,
      } = req.body;
      const lessons = await db
        .insert(lessonsTable)
        .values({
          courseId,
          title,
          description,
          videoUrl,
          duration: duration || 0,
          orderIndex: orderIndex || 0,
          isPreview: isPreview || false,
          resourceUrl,
        })
        .returning();

      const l = lessons[0];
      res.status(201).json({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        description: l.description,
        videoUrl: l.videoUrl,
        duration: l.duration,
        orderIndex: l.orderIndex,
        isPreview: l.isPreview,
        resourceUrl: l.resourceUrl,
      });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

router.put(
  "/courses/:courseId/lessons/:lessonId",
  authenticate,
  requireRole("instructor", "admin"),
  async (req, res) => {
    try {
      const lessonId = Number(req.params.lessonId);
      const courseId = Number(req.params.courseId);
      const user = (req as any).user;

      const course = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.id, courseId))
        .limit(1);
      if (
        !course.length ||
        (user.role !== "admin" && course[0].instructorId !== user.id)
      ) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }

      const updated = await db
        .update(lessonsTable)
        .set(req.body)
        .where(
          and(
            eq(lessonsTable.id, lessonId),
            eq(lessonsTable.courseId, courseId),
          ),
        )
        .returning();
      if (!updated.length) {
        res.status(404).json({ message: "Lesson not found" });
        return;
      }
      const l = updated[0];
      res.json({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        description: l.description,
        videoUrl: l.videoUrl,
        duration: l.duration,
        orderIndex: l.orderIndex,
        isPreview: l.isPreview,
        resourceUrl: l.resourceUrl,
      });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

router.delete(
  "/courses/:courseId/lessons/:lessonId",
  authenticate,
  requireRole("instructor", "admin"),
  async (req, res) => {
    try {
      const lessonId = Number(req.params.lessonId);
      await db.delete(lessonsTable).where(eq(lessonsTable.id, lessonId));
      res.json({ message: "Lesson deleted" });
    } catch (err) {
      req.log.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

export default router;
