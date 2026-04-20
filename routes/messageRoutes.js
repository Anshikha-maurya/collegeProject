import express from "express";
import { body } from "express-validator";
import {
  getConversationMessages,
  listConversations,
  replyConversation,
  startConversation,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.get("/", protect, listConversations);
router.post(
  "/",
  protect,
  [body("listingId").notEmpty(), body("body").notEmpty()],
  validate,
  startConversation
);
router.get("/:conversationId", protect, getConversationMessages);
router.post(
  "/:conversationId/reply",
  protect,
  [body("body").notEmpty()],
  validate,
  replyConversation
);

export default router;
