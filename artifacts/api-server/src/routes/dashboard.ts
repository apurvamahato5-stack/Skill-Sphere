import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable, coursesTable, enrollmentsTable, paymentsTable,
  categoriesTable, activityTable, lessonsTable,
} from "@workspace/db";
import { eq, sql, and, desc, inArray } from "drizzle-orm";
import { authenticate, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/dashboard/stats", authenticate, requireRole("admin", "instructor"), async (req, res) => {
  try {
    const [totalUsers] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
    const [totalStudents] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable).where(eq(usersTable.role, "student"));
    const [totalInstructors] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable).where(eq(usersTable.role, "instructor"));
    const [totalCourses] = await db.select({ count: sql<number>`count(*)::int` }).from(coursesTable);
    const [publishedCourses] = await db.select({ count: sql<number>`count(*)::int` }).from(coursesTable).where(eq(coursesTable.isPublished, true));
    const [pendingApproval] = await db.select({ count: sql<number>`count(*)::int` }).from(coursesTable).where(eq(coursesTable.isApproved, false));
    const [totalEnrollments] = await db.select({ count: sql<number>`count(*)::int` }).from(enrollmentsTable);

    const revenueResult = await db.select({
      total: sql<number>`coalesce(sum(amount), 0)::float`,
    }).from(paymentsTable).where(eq(paymentsTable.status, "success"));

    const revenueThisMonth = await db.select({
      total: sql<number>`coalesce(sum(amount), 0)::float`,
    }).from(paymentsTable).where(
      and(
        eq(paymentsTable.status, "success"),
        sql`date_trunc('month', created_at) = date_trunc('month', now())`
      )
    );

    const categories = await db.select().from(categoriesTable);
    const courseCounts = await db.select({
      categoryId: coursesTable.categoryId,
      count: sql<number>`count(*)::int`,
    }).from(coursesTable).where(eq(coursesTable.isPublished, true)).groupBy(coursesTable.categoryId);

    const countMap = new Map(courseCounts.map(c => [c.categoryId, c.count]));
    const categoryBreakdown = categories.map(c => ({
      name: c.name,
      count: countMap.get(c.id) || 0,
    }));

    const recentActivity = await db
      .select({
        activity: activityTable,
        user: { name: usersTable.name },
        course: { title: coursesTable.title },
      })
      .from(activityTable)
      .leftJoin(usersTable, eq(activityTable.userId, usersTable.id))
      .leftJoin(coursesTable, eq(activityTable.courseId, coursesTable.id))
      .orderBy(desc(activityTable.createdAt))
      .limit(10);

    res.json({
      totalUsers: totalUsers.count,
      totalStudents: totalStudents.count,
      totalInstructors: totalInstructors.count,
      totalCourses: totalCourses.count,
      publishedCourses: publishedCourses.count,
      pendingApproval: pendingApproval.count,
      totalEnrollments: totalEnrollments.count,
      totalRevenue: revenueResult[0]?.total || 0,
      revenueThisMonth: revenueThisMonth[0]?.total || 0,
      categoryBreakdown,
      recentEnrollments: recentActivity.map(({ activity, user, course }) => ({
        id: activity.id,
        type: activity.type,
        userId: activity.userId,
        userName: user?.name || "Unknown",
        courseId: activity.courseId,
        courseTitle: course?.title,
        message: activity.message,
        createdAt: activity.createdAt,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/dashboard/student", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;

    const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.userId, user.id));

    const enrolledCount = enrollments.length;
    const completedCount = enrollments.filter(e => e.progress === 100).length;
    const inProgressCount = enrollments.filter(e => e.progress > 0 && e.progress < 100).length;
    const certificatesCount = enrollments.filter(e => e.certificateIssued).length;

    const courseIds = enrollments.map(e => e.courseId);
    let totalHours = 0;
    if (courseIds.length > 0) {
      const lessons = await db.select({ duration: sql<number>`sum(duration)::int` })
        .from(lessonsTable)
        .where(inArray(lessonsTable.courseId, courseIds));
      totalHours = Math.round((lessons[0]?.duration || 0) / 60 * 10) / 10;
    }

    const recentEnrollments = enrollments.slice(0, 4);
    const recentCourses = await Promise.all(
      recentEnrollments.map(async (e) => {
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
        const [lessonCount] = await db.select({ count: sql<number>`count(*)::int` }).from(lessonsTable).where(eq(lessonsTable.courseId, course.id));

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
            rating: 4.5,
            reviewCount: 0,
            enrollmentCount: 0,
            lessonCount: lessonCount?.count || 0,
          },
        };
      })
    );

    const achievements: string[] = [];
    if (completedCount >= 1) achievements.push("First Course Completed");
    if (completedCount >= 5) achievements.push("5 Courses Champion");
    if (certificatesCount >= 1) achievements.push("Certified Learner");
    if (enrolledCount >= 3) achievements.push("Active Learner");

    res.json({
      enrolledCount,
      completedCount,
      inProgressCount,
      certificatesCount,
      totalHoursLearned: totalHours,
      recentCourses: recentCourses.filter(Boolean),
      achievements,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/dashboard/recent-activity", authenticate, async (req, res) => {
  try {
    const activities = await db
      .select({
        activity: activityTable,
        user: { name: usersTable.name },
        course: { title: coursesTable.title },
      })
      .from(activityTable)
      .leftJoin(usersTable, eq(activityTable.userId, usersTable.id))
      .leftJoin(coursesTable, eq(activityTable.courseId, coursesTable.id))
      .orderBy(desc(activityTable.createdAt))
      .limit(20);

    res.json(activities.map(({ activity, user, course }) => ({
      id: activity.id,
      type: activity.type,
      userId: activity.userId,
      userName: user?.name || "Unknown",
      courseId: activity.courseId,
      courseTitle: course?.title,
      message: activity.message,
      createdAt: activity.createdAt,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
