import { Router } from "express";
import { db } from "@workspace/db";
import { quizzesTable, coursesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/courses/:courseId/quizzes", authenticate, async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.courseId, courseId));
    res.json(quizzes.map(q => ({
      id: q.id,
      courseId: q.courseId,
      title: q.title,
      description: q.description,
      questions: (q.questions as any[]) || [],
      timeLimit: q.timeLimit,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/courses/:courseId/quizzes", authenticate, requireRole("instructor", "admin"), async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const user = (req as any).user;
    const { title, description, timeLimit, questions } = req.body;

    const course = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
    if (!course.length || (user.role !== "admin" && course[0].instructorId !== user.id)) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const questionsWithIds = (questions || []).map((q: any, idx: number) => ({
      id: idx + 1,
      ...q,
    }));

    const quizzes = await db.insert(quizzesTable).values({
      courseId,
      title,
      description,
      timeLimit,
      questions: questionsWithIds,
    }).returning();

    const quiz = quizzes[0];
    res.status(201).json({
      id: quiz.id,
      courseId: quiz.courseId,
      title: quiz.title,
      description: quiz.description,
      questions: (quiz.questions as any[]) || [],
      timeLimit: quiz.timeLimit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/courses/:courseId/quizzes/:quizId/submit", authenticate, async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const { answers } = req.body;

    const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.id, quizId)).limit(1);
    if (!quizzes.length) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }

    const quiz = quizzes[0];
    const questions = (quiz.questions as any[]) || [];

    const feedback: any[] = [];
    let correctAnswers = 0;

    for (const answer of answers) {
      const question = questions.find((q: any) => q.id === answer.questionId);
      if (!question) continue;

      const isCorrect = question.correctAnswer === answer.selectedOption;
      if (isCorrect) correctAnswers++;
      feedback.push({
        questionId: answer.questionId,
        isCorrect,
        correctAnswer: question.correctAnswer,
      });
    }

    const score = questions.length > 0 ? Math.round((correctAnswers / questions.length) * 100) : 0;

    res.json({
      score,
      totalQuestions: questions.length,
      correctAnswers,
      passed: score >= 60,
      feedback,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
