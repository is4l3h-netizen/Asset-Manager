import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import newsRouter from "./news";
import governanceRouter from "./governance";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(projectsRouter);
router.use(newsRouter);
router.use(governanceRouter);
router.use(statsRouter);

export default router;
