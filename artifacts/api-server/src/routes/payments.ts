import { Router } from "express";
import { db } from "@workspace/db";
import { paymentsTable, coursesTable, enrollmentsTable, activityTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middlewares/auth";
import crypto from "crypto";

const router = Router();

router.post("/payments/initiate", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const { courseId, paymentMethod, upiId, cardNumber, cardHolder, expiryMonth, expiryYear, cvv, bankName, walletType } = req.body;

    const courses = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
    if (!courses.length) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    const course = courses[0];
    const orderId = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const paymentId = `PAY_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const payments = await db.insert(paymentsTable).values({
      userId: user.id,
      courseId,
      amount: course.price,
      currency: "INR",
      paymentMethod,
      status: "pending",
      orderId,
    }).returning();

    res.json({
      paymentId,
      orderId,
      amount: course.price,
      currency: "INR",
      status: "pending",
      paymentMethod,
      transactionId: null,
      message: `Payment of ₹${course.price} initiated via ${paymentMethod.replace("_", " ")}`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/payments/verify", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const { paymentId, orderId, transactionId } = req.body;

    const payments = await db.select().from(paymentsTable)
      .where(and(eq(paymentsTable.orderId, orderId), eq(paymentsTable.userId, user.id)))
      .limit(1);

    if (!payments.length) {
      res.status(404).json({ success: false, enrollment: null, message: "Payment not found" });
      return;
    }

    const payment = payments[0];
    const generatedTxnId = transactionId || `TXN_${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

    await db.update(paymentsTable)
      .set({ status: "success", transactionId: generatedTxnId })
      .where(eq(paymentsTable.id, payment.id));

    const existing = await db.select().from(enrollmentsTable)
      .where(and(eq(enrollmentsTable.userId, user.id), eq(enrollmentsTable.courseId, payment.courseId)))
      .limit(1);

    let enrollment;
    if (!existing.length) {
      const created = await db.insert(enrollmentsTable).values({
        userId: user.id,
        courseId: payment.courseId,
        progress: 0,
        completedLessons: [],
        certificateIssued: false,
      }).returning();
      enrollment = created[0];

      const course = await db.select().from(coursesTable).where(eq(coursesTable.id, payment.courseId)).limit(1);
      await db.insert(activityTable).values({
        type: "payment",
        userId: user.id,
        courseId: payment.courseId,
        message: `${user.name} paid ₹${payment.amount} for "${course[0]?.title || 'a course'}"`,
      });
    } else {
      enrollment = existing[0];
    }

    res.json({
      success: true,
      enrollment: {
        id: enrollment.id,
        userId: enrollment.userId,
        courseId: enrollment.courseId,
        progress: enrollment.progress,
        completedLessons: enrollment.completedLessons,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt,
        certificateIssued: enrollment.certificateIssued,
      },
      message: "Payment verified and enrollment confirmed!",
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/payments/history", authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const payments = await db.select({
      payment: paymentsTable,
      course: { title: coursesTable.title },
    })
      .from(paymentsTable)
      .leftJoin(coursesTable, eq(paymentsTable.courseId, coursesTable.id))
      .where(eq(paymentsTable.userId, user.id));

    res.json(payments.map(({ payment, course }) => ({
      id: payment.id,
      userId: payment.userId,
      courseId: payment.courseId,
      courseTitle: course?.title || "Unknown",
      amount: payment.amount,
      currency: payment.currency,
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      transactionId: payment.transactionId,
      createdAt: payment.createdAt,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
