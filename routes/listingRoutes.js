import express from "express";
import multer from "multer";
import { body } from "express-validator";
import {
  createListing,
  createComment,
  deleteListing,
  getListingById,
  getListingByIdForOwner,
  getMyListings,
  listListings,
  listReviews,
  updateListing,
  incrementView,
} from "../controllers/listingController.js";
import { bookingAllowed, hostOnly, optionalAuth, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.get("/", optionalAuth, listListings);
router.get("/mine", protect, hostOnly, getMyListings);

router.get("/:id/reviews", listReviews);
router.post(
  "/:id/comment",
  protect,
  bookingAllowed,
  [body("rating").isInt({ min: 1, max: 5 }), body("text").optional().isString()],
  validate,
  createComment
);
router.post("/:id/view", incrementView);
router.get("/:id/owner", protect, getListingByIdForOwner);

router.get("/:id", optionalAuth, getListingById);

router.post(
  "/",
  protect,
  hostOnly,
  upload.array("images", 5),
  [
    body("title").notEmpty(),
    body("location").notEmpty(),
    body("pricePerNight").custom((v) => !Number.isNaN(Number(v)) && Number(v) > 0),
  ],
  validate,
  createListing
);

router.put("/:id", protect, hostOnly, updateListing);
router.delete("/:id", protect, hostOnly, deleteListing);

export default router;
