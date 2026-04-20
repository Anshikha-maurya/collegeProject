import express from "express";
import { body } from "express-validator";
import { createBooking, getHostBookings, getUserBookings, quoteBooking } from "../controllers/bookingController.js";
import { bookingAllowed, hostOnly, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.get("/quote", quoteBooking);

router.post(
  "/",
  protect,
  bookingAllowed,
  [
    body("checkIn").isISO8601(),
    body("checkOut").isISO8601(),
    body("guests").isInt({ min: 1 }),
    body("listingId").optional(),
    body("propertyId").optional(),
    body().custom((value) => {
      if (!value.listingId && !value.propertyId) {
        throw new Error("listingId or propertyId is required");
      }
      return true;
    }),
  ],
  validate,
  createBooking
);

router.get("/user", protect, getUserBookings);
router.get("/", protect, bookingAllowed, getUserBookings);
router.get("/host", protect, hostOnly, getHostBookings);

export default router;
