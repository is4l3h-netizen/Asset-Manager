import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import newsRouter from "./news";
import governanceRouter from "./governance";
import statsRouter from "./stats";
import settingsRouter from "./settings";
import contactRouter from "./contact";
import usersRouter from "./users";
import governanceSectionsRouter from "./governanceSections";
import sitemapRouter from "./sitemap";
import storageRouter from "./storage";
import donationsRouter from "./donations";
import volunteersRouter from "./volunteers";
import partnersRouter from "./partners";
import programAreasRouter from "./programAreas";
import governanceAIRouter from "./governanceAI";

const router: IRouter = Router();

router.use(healthRouter);
router.use(projectsRouter);
router.use(newsRouter);
router.use(governanceRouter);
router.use(statsRouter);
router.use(settingsRouter);
router.use(contactRouter);
router.use(usersRouter);
router.use(governanceSectionsRouter);
router.use(sitemapRouter);
router.use(storageRouter);
router.use(donationsRouter);
router.use(volunteersRouter);
router.use(partnersRouter);
router.use(programAreasRouter);
router.use(governanceAIRouter);

export default router;
