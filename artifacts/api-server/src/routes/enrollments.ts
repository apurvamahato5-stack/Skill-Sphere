import { Router } from "express";
import { db } from "@workspace/db";
import { enrollmentsTable, coursesTable, usersTable, categoriesTable, reviewsTable, lessonsTable, activityTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.post("/courses/:courseId/enroll", authenticate, async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;

    const existing = await db.select().from(enrollmentsTable)
      .where(and(eq(enrollmentsTable.userId, user.id), eq(enrollmentsTable.courseId, courseId)))
      .limit(1);

    if (existing.length) {
      res.status(400).json({ message: "Already enrolled in this course" });
      return;
    }

    const enrollments = await db.insert(enrollmentsTable).values({
      userId: user.id,
      courseId,
      progress: 0,
      completedLessons: [],
      certificateIssued: false,
    }).returning();

    const course = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
    await db.insert(activityTable).values({
      type: "enrollment",
      userId: user.id,
      courseId,
      message: `${user.name} enrolled in "${course[0]?.title || 'a course'}"`,
    });

    const e = enrollments[0];
    res.status(201).json({
      id: e.id,
      userId: e.userId,
      courseId: e.courseId,
      progress: e.progress,
      completedLessons: e.completedLessons,
      enrolledAt: e.enrolledAt,
      completedAt: e.completedAt,
      certificateIssued: e.certificateIssued,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/courses/:courseId/progress", authenticate, async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;
    const { lessonId, completed } = req.body;

    const enrollments = await db.select().from(enrollmentsTable)
      .where(and(eq(enrollmentsTable.userId, user.id), eq(enrollmentsTable.courseId, courseId)))
      .limit(1);

    if (!enrollments.length) {
      res.status(404).json({ message: "Not enrolled in this course" });
      return;
    }

    const enrollment = enrollments[0];
    let completedLessons: number[] = enrollment.completedLessons || [];

    if (completed && !completedLessons.includes(lessonId)) {
      completedLessons = [...completedLessons, lessonId];
    } else if (!completed) {
      completedLessons = completedLessons.filter(id => id !== lessonId);
    }

    const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(lessonsTable).where(eq(lessonsTable.courseId, courseId));
    const progress = total > 0 ? Math.round((completedLessons.length / total) * 100) : 0;

    const now = new Date();
    const completedAt = progress === 100 ? now : null;
    const certificateIssued = progress === 100;

    const updated = await db.update(enrollmentsTable)
      .set({ completedLessons, progress, completedAt, certificateIssued })
      .where(eq(enrollmentsTable.id, enrollment.id))
      .returning();

    if (certificateIssued && !enrollment.certificateIssued) {
      const course = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
      await db.insert(activityTable).values({
        type: "completion",
        userId: user.id,
        courseId,
        message: `${user.name} completed "${course[0]?.title || 'a course'}"`,
      });
    }

    const e = updated[0];
    res.json({
      id: e.id,
      userId: e.userId,
      courseId: e.courseId,
      progress: e.progress,
      completedLessons: e.completedLessons,
      enrolledAt: e.enrolledAt,
      completedAt: e.completedAt,
      certificateIssued: e.certificateIssued,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/users/me/enrollments", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;

    const enrollments = await db.select().from(enrollmentsTable)
      .where(eq(enrollmentsTable.userId, user.id));

    const results = await Promise.all(
      enrollments.map(async (e) => {
        const courses = await db
          .select({
            course: coursesTable,
            instructor: { name: usersTable.name, avatar: usersTable.avatar },
            category: { name: categoriesTable.name },
          })
          .from(coursesTable)
          .leftJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
          .leftJoin(categoriesTable, eq(coursesTable.categoryId, categoriesTable.id))
          .where(eq(coursesTable.id, e.courseId))
          .limit(1);

        if (!courses.length) return null;

        const { course, instructor, category } = courses[0];

        const [ratingResult] = await db
          .select({
            avg: sql<number>`coalesce(avg(rating), 0)::float`,
            count: sql<number>`count(*)::int`,
          })
          .from(reviewsTable)
          .where(eq(reviewsTable.courseId, course.id));

        const [enrollCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(enrollmentsTable)
          .where(eq(enrollmentsTable.courseId, course.id));

        const [lessonCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(lessonsTable)
          .where(eq(lessonsTable.courseId, course.id));

        return {
          id: e.id,
          userId: e.userId,
          courseId: e.courseId,
          progress: e.progress,
          completedLessons: e.completedLessons,
          enrolledAt: e.enrolledAt,
          completedAt: e.completedAt,
          certificateIssued: e.certificateIssued,
          course: {
            ...course,
            instructorName: instructor?.name || "Unknown",
            instructorAvatar: instructor?.avatar,
            categoryName: category?.name || "General",
            rating: Math.round((ratingResult?.avg || 0) * 10) / 10,
            reviewCount: ratingResult?.count || 0,
            enrollmentCount: enrollCount?.count || 0,
            lessonCount: lessonCount?.count || 0,
          },
        };
      })
    );

    res.json(results.filter(Boolean));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
