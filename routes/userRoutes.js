import express from "express";
import multer from "multer";
import { body } from "express-validator";
import { getProfile, updateProfile, getHostProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.get("/profile", protect, getProfile);
router.put(
  "/profile",
  protect,
  upload.single("avatar"),
  [body("name").optional().notEmpty(), body("phone").optional().isString()],
  validate,
  updateProfile
);
router.get("/:id", getHostProfile);
export default router;
