import { Router } from "express";
import ingestionRoutes from "./ingestion.routes";
import analyticsRoutes from "./analytics.routes";

const router = Router();

router.use("/ingest", ingestionRoutes);
router.use("/analytics", analyticsRoutes);

export default router;
