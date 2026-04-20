import Property from "../models/Property.js";
import { bookingService, computeBookingQuote } from "../services/bookingService.js";

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

export const quoteBooking = handle(async (req, res) => {
  const { listingId, checkIn, checkOut } = req.query;
  if (!listingId || !checkIn || !checkOut) {
    return res.status(400).json({ message: "listingId, checkIn, checkOut are required" });
  }
  const listing = await Property.findById(listingId);
  if (!listing || !listing.approved) return res.status(404).json({ message: "Listing not found" });
  const quote = computeBookingQuote(listing, checkIn, checkOut);
  res.json({ listingId, ...quote });
});

export const createBooking = handle(async (req, res) => {
  const booking = await bookingService.createBooking(req.user._id, req.body);
  res.status(201).json(booking);
});

export const getUserBookings = handle(async (req, res) => {
  const bookings = await bookingService.listForGuest(req.user._id);
  res.json(bookings);
});

export const getHostBookings = handle(async (req, res) => {
  const bookings = await bookingService.listForHost(req.user._id);
  res.json(bookings);
});
