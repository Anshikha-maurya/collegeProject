import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";
import { bookingRepository } from "../repositories/bookingRepository.js";

const isDateOverlap = (startA, endA, startB, endB) => startA < endB && startB < endA;

const resolveListingId = (body) => body.listingId || body.propertyId;

export const computeBookingQuote = (listing, checkIn, checkOut) => {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  if (inDate >= outDate) {
    const err = new Error("Invalid date range");
    err.statusCode = 400;
    throw err;
  }
  const nights = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24));
  if (nights < (listing.minNights || 1)) {
    const err = new Error(`Minimum stay is ${listing.minNights || 1} nights`);
    err.statusCode = 400;
    throw err;
  }
  const subtotal = nights * listing.pricePerNight;
  const cleaningFee = listing.cleaningFee || 0;
  const totalPrice = subtotal + cleaningFee;
  return { nights, subtotal, cleaningFee, totalPrice, currency: "INR" };
};

export const bookingService = {
  async createBooking(userId, body) {
    const listingId = resolveListingId(body);
    const { checkIn, checkOut, guests } = body;
    if (!listingId) {
      const err = new Error("listingId is required");
      err.statusCode = 400;
      throw err;
    }

    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    if (inDate >= outDate) {
      const err = new Error("Invalid date range");
      err.statusCode = 400;
      throw err;
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const listing = await Property.findById(listingId).session(session);
      if (!listing || !listing.approved) {
        const err = new Error("Listing not available");
        err.statusCode = 404;
        throw err;
      }
      if (listing.host.toString() === userId.toString()) {
        const err = new Error("Hosts cannot book their own listing");
        err.statusCode = 400;
        throw err;
      }

      const conflict = listing.availabilityCalendar?.some((slot) =>
        isDateOverlap(inDate, outDate, new Date(slot.checkIn), new Date(slot.checkOut))
      );
      if (conflict) {
        const err = new Error("Listing already booked for these dates");
        err.statusCode = 400;
        throw err;
      }

      const { nights, totalPrice } = computeBookingQuote(listing, checkIn, checkOut);

      const [booking] = await Booking.create(
        [
          {
            user: userId,
            property: listing._id,
            host: listing.host,
            checkIn: inDate,
            checkOut: outDate,
            guests,
            nights,
            totalPrice,
            status: "confirmed",
          },
        ],
        { session }
      );

      listing.availabilityCalendar = listing.availabilityCalendar || [];
      listing.availabilityCalendar.push({ checkIn: inDate, checkOut: outDate });
      listing.totalBookings = (listing.totalBookings || 0) + 1;
      listing.popularityScore = (listing.popularityScore || 0) + 2;
      await listing.save({ session });

      await session.commitTransaction();

      return Booking.findById(booking._id).populate("property");
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
  },

  listForGuest(userId) {
    return bookingRepository.findByUser(userId);
  },

  listForHost(hostId) {
    return bookingRepository.findByHost(hostId);
  },
};
