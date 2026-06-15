import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plantsRouter from "./plants";
import categoriesRouter from "./categories";
import settingsRouter from "./settings";
import catalogRouter from "./catalog";
import deployRouter from "./deploy";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/plants", plantsRouter);
router.use("/categories", categoriesRouter);
router.use("/settings", settingsRouter);
router.use("/admin", settingsRouter);
router.use("/catalog", catalogRouter);
router.use("/admin/deploy", deployRouter);

export default router;
