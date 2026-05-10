import { Router } from "express";
import { db } from "@workspace/db";
import {
  coursesTable, usersTable, categoriesTable, enrollmentsTable,
  reviewsTable, lessonsTable, activityTable,
} from "@workspace/db";
import { eq, sql, and, ilike, desc, asc, inArray } from "drizzle-orm";
import { authenticate, optionalAuth, requireRole } from "../middlewares/auth";

const router = Router();

async function buildCourseResponse(course: any, userId?: number) {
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
    ...course,
    rating: Math.round((ratingResult?.avg || 0) * 10) / 10,
    reviewCount: ratingResult?.count || 0,
    enrollmentCount: enrollCount?.count || 0,
    lessonCount: lessonCount?.count || 0,
  };
}

router.get("/instructor/courses", authenticate, requireRole("instructor", "admin"), async (req, res) => {
  try {
    const user = (req as any).user;

    const conditions: any[] = user.role === "admin" ? [] : [eq(coursesTable.instructorId, user.id)];

    const courses = await db
      .select({
        course: coursesTable,
        instructor: { name: usersTable.name, avatar: usersTable.avatar },
        category: { name: categoriesTable.name },
      })
      .from(coursesTable)
      .leftJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
      .leftJoin(categoriesTable, eq(coursesTable.categoryId, categoriesTable.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(coursesTable.createdAt));

    const results = await Promise.all(
      courses.map(async ({ course, instructor, category }) => {
        const built = await buildCourseResponse(course);
        return {
          ...built,
          instructorName: instructor?.name || "Unknown",
          instructorAvatar: instructor?.avatar,
          categoryName: category?.name || "General",
        };
      })
    );

    res.json(results);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/courses/featured", async (req, res) => {
  try {
    const courses = await db
      .select({
        course: coursesTable,
        instructor: { name: usersTable.name, avatar: usersTable.avatar },
        category: { name: categoriesTable.name },
      })
      .from(coursesTable)
      .leftJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
      .leftJoin(categoriesTable, eq(coursesTable.categoryId, categoriesTable.id))
      .where(and(eq(coursesTable.isPublished, true), eq(coursesTable.isApproved, true)))
      .orderBy(desc(coursesTable.createdAt))
      .limit(8);

    const results = await Promise.all(
      courses.map(async ({ course, instructor, category }) => {
        const built = await buildCourseResponse(course);
        return {
          ...built,
          instructorName: instructor?.name || "Unknown",
          instructorAvatar: instructor?.avatar,
          categoryName: category?.name || "General",
        };
      })
    );

    res.json(results);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/courses", optionalAuth, async (req, res) => {
  try {
    const { category, search, level, page = 1, limit = 12, sortBy = "newest" } = req.query as any;

    const conditions: any[] = [eq(coursesTable.isPublished, true), eq(coursesTable.isApproved, true)];

    if (search) conditions.push(ilike(coursesTable.title, `%${search}%`));
    if (level) conditions.push(eq(coursesTable.level, level));

    let categoryId: number | null = null;
    if (category) {
      const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, category)).limit(1);
      if (cat.length) {
        categoryId = cat[0].id;
        conditions.push(eq(coursesTable.categoryId, categoryId));
      }
    }

    const offset = (Number(page) - 1) * Number(limit);

    let orderCol: any = desc(coursesTable.createdAt);
    if (sortBy === "price_asc") orderCol = asc(coursesTable.price);
    else if (sortBy === "price_desc") orderCol = desc(coursesTable.price);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(coursesTable)
      .where(and(...conditions));

    const courses = await db
      .select({
        course: coursesTable,
        instructor: { name: usersTable.name, avatar: usersTable.avatar },
        category: { name: categoriesTable.name },
      })
      .from(coursesTable)
      .leftJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
      .leftJoin(categoriesTable, eq(coursesTable.categoryId, categoriesTable.id))
      .where(and(...conditions))
      .orderBy(orderCol)
      .limit(Number(limit))
      .offset(offset);

    const results = await Promise.all(
      courses.map(async ({ course, instructor, category: cat }) => {
        const built = await buildCourseResponse(course);
        return {
          ...built,
          instructorName: instructor?.name || "Unknown",
          instructorAvatar: instructor?.avatar,
          categoryName: cat?.name || "General",
        };
      })
    );

    res.json({
      courses: results,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/courses", authenticate, requireRole("instructor", "admin"), async (req, res) => {
  try {
    const user = (req as any).user;
    const {
      title, description, price, originalPrice, thumbnail, level, language,
      duration, categoryId, tags, whatYouLearn, requirements, targetAudience,
    } = req.body;

    const courses = await db.insert(coursesTable).values({
      title,
      description,
      price: price || 0,
      originalPrice,
      thumbnail,
      level: level || "beginner",
      language: language || "English",
      duration,
      categoryId,
      instructorId: user.id,
      tags: tags || [],
      whatYouLearn: whatYouLearn || [],
      requirements: requirements || [],
      targetAudience,
      isPublished: user.role === "admin",
      isApproved: user.role === "admin",
    }).returning();

    const course = courses[0];

    await db.insert(activityTable).values({
      type: "course_created",
      userId: user.id,
      courseId: course.id,
      message: `${user.name} created course "${title}"`,
    });

    const built = await buildCourseResponse(course);
    res.status(201).json({
      ...built,
      instructorName: user.name,
      instructorAvatar: user.avatar,
      categoryName: "Unknown",
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/courses/:courseId", optionalAuth, async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;

    const courses = await db
      .select({
        course: coursesTable,
        instructor: { name: usersTable.name, avatar: usersTable.avatar },
        category: { name: categoriesTable.name },
      })
      .from(coursesTable)
      .leftJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
      .leftJoin(categoriesTable, eq(coursesTable.categoryId, categoriesTable.id))
      .where(eq(coursesTable.id, courseId))
      .limit(1);

    if (!courses.length) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    const { course, instructor, category } = courses[0];
    const built = await buildCourseResponse(course);

    const lessons = await db
      .select()
      .from(lessonsTable)
      .where(eq(lessonsTable.courseId, courseId))
      .orderBy(asc(lessonsTable.orderIndex));

    let userEnrollment = null;
    if (user) {
      const enrollments = await db
        .select()
        .from(enrollmentsTable)
        .where(and(eq(enrollmentsTable.userId, user.id), eq(enrollmentsTable.courseId, courseId)))
        .limit(1);
      if (enrollments.length) {
        const e = enrollments[0];
        userEnrollment = {
          id: e.id,
          userId: e.userId,
          courseId: e.courseId,
          progress: e.progress,
          completedLessons: e.completedLessons,
          enrolledAt: e.enrolledAt,
          completedAt: e.completedAt,
          certificateIssued: e.certificateIssued,
        };
      }
    }

    res.json({
      ...built,
      instructorName: instructor?.name || "Unknown",
      instructorAvatar: instructor?.avatar,
      categoryName: category?.name || "General",
      lessons: lessons.map(l => ({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        description: l.description,
        videoUrl: l.isPreview || !!userEnrollment ? l.videoUrl : null,
        duration: l.duration,
        orderIndex: l.orderIndex,
        isPreview: l.isPreview,
        resourceUrl: l.resourceUrl,
      })),
      whatYouLearn: course.whatYouLearn,
      requirements: course.requirements,
      targetAudience: course.targetAudience,
      userEnrollment,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/courses/:courseId", authenticate, requireRole("instructor", "admin"), async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;

    const existing = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
    if (!existing.length) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    if (user.role !== "admin" && existing[0].instructorId !== user.id) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const updated = await db.update(coursesTable).set(req.body).where(eq(coursesTable.id, courseId)).returning();
    const built = await buildCourseResponse(updated[0]);
    res.json({ ...built, instructorName: user.name, instructorAvatar: user.avatar, categoryName: "Updated" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/courses/:courseId", authenticate, requireRole("instructor", "admin"), async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;

    const existing = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
    if (!existing.length) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    if (user.role !== "admin" && existing[0].instructorId !== user.id) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    await db.delete(coursesTable).where(eq(coursesTable.id, courseId));
    res.json({ message: "Course deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/courses/:courseId/approve", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const { isApproved } = req.body;

    const updated = await db
      .update(coursesTable)
      .set({ isApproved, isPublished: isApproved })
      .where(eq(coursesTable.id, courseId))
      .returning();

    if (!updated.length) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    const built = await buildCourseResponse(updated[0]);
    res.json({ ...built, instructorName: "Unknown", instructorAvatar: null, categoryName: "Unknown" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
