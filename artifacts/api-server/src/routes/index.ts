import { Router, type IRouter } from "express";
import healthRouter from "./health";
import roadmapsRouter from "./roadmaps";

const router: IRouter = Router();

router.use(healthRouter);
router.use(roadmapsRouter);

export default router;
