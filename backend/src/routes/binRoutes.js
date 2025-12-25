import express from "express";
import {
  simulateBins,
  getAllBins,
  getHighPriorityBins,
  collectBin,
} from "../controllers/binController.js";

const router = express.Router();

router.post("/simulate", simulateBins);
router.get("/", getAllBins);
router.get("/high-priority", getHighPriorityBins);
router.put("/:id/collect", collectBin);

export default router;
