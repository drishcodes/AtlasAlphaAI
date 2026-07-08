import { Router } from "express";
import { body, param } from "express-validator";
import { asyncHandler } from "../utils/asyncHandler.js";
import { researchLimiter } from "../middleware/security.js";
import {
  askFollowUp,
  compareCompanies,
  getReport,
  listReports,
  researchCompany,
  toggleBookmark
} from "../controllers/researchController.js";

export const researchRouter = Router();

researchRouter.post(
  "/research",
  researchLimiter,
  body("company").trim().isLength({ min: 1, max: 120 }).withMessage("Company is required"),
  asyncHandler(researchCompany)
);

researchRouter.post(
  "/compare",
  researchLimiter,
  body("left").trim().isLength({ min: 1, max: 120 }).withMessage("Left company is required"),
  body("right").trim().isLength({ min: 1, max: 120 }).withMessage("Right company is required"),
  asyncHandler(compareCompanies)
);

researchRouter.post(
  "/chat",
  body("reportId").isString().withMessage("Report id is required"),
  body("question").trim().isLength({ min: 2, max: 800 }).withMessage("Question is required"),
  asyncHandler(askFollowUp)
);

researchRouter.get("/reports", asyncHandler(listReports));
researchRouter.get("/reports/:id", param("id").isString(), asyncHandler(getReport));
researchRouter.patch("/reports/:id/bookmark", param("id").isString(), asyncHandler(toggleBookmark));
