import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plantsRouter from "./plants";
import categoriesRouter from "./categories";
import settingsRouter from "./settings";
import catalogRouter from "./catalog";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/plants", plantsRouter);
router.use("/categories", categoriesRouter);
router.use("/settings", settingsRouter);
router.use("/admin", settingsRouter); // verifyAdmin lives in settings router under /admin/verify
router.use("/catalog", catalogRouter);

export default router;
