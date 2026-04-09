import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import coursesRouter from "./courses";
import lessonsRouter from "./lessons";
import enrollmentsRouter from "./enrollments";
import reviewsRouter from "./reviews";
import quizzesRouter from "./quizzes";
import paymentsRouter from "./payments";
import usersRouter from "./users";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(coursesRouter);
router.use(lessonsRouter);
router.use(enrollmentsRouter);
router.use(reviewsRouter);
router.use(quizzesRouter);
router.use(paymentsRouter);
router.use(usersRouter);
router.use(dashboardRouter);

export default router;
