import { Router, Request, Response } from "express";
import { IngestionService } from "../services/ingestion.service";

const router = Router();
const ingestionService = new IngestionService();

router.post("/", async (req: Request, res: Response) => {
    try {
        const result = await ingestionService.ingest(req.body);
        res.status(201).json(result);
    } catch (error: any) {
        console.error(error);
        if (error.name === "ZodError") {
            res.status(400).json({ error: "Validation Error", details: error.errors });
        } else if (error.message === "Unknown telemetry format") {
            res.status(400).json({ error: error.message });
        } else {
            res.status(500).json({ error: "Internal Server Error" });
        }
    }
});

export default router;
