import { Router, Request, Response } from "express";
import { AnalyticsService } from "../services/analytics.service";

const router = Router();
const analyticsService = new AnalyticsService();

router.get("/performance/:vehicleId", async (req: Request, res: Response) => {
    try {
        const vehicleId = req.params.vehicleId as string;
        const data = await analyticsService.getPerformance(vehicleId);
        res.json(data);
    } catch (error: any) {
        console.error(error);
        if (error.message === "Vehicle not mapped to a Smart Meter") {
            res.status(404).json({ error: error.message });
        } else {
            res.status(500).json({ error: "Internal Server Error" });
        }
    }
});

export default router;
