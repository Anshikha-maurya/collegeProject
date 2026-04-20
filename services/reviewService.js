import { bookingRepository } from "../repositories/bookingRepository.js";
import { reviewRepository } from "../repositories/reviewRepository.js";

export const reviewService = {
  async listByListing(listingId) {
    return reviewRepository.findByListing(listingId);
  },

  async createReview(authorId, listingId, payload) {
    const booking = await bookingRepository.findOneForUserListing(authorId, listingId);
    if (!booking) {
      const err = new Error("You can only review listings you have booked");
      err.statusCode = 403;
      throw err;
    }
    const existing = await reviewRepository.findOneByListingAndAuthor(listingId, authorId);
    if (existing) {
      const err = new Error("Review already submitted");
      err.statusCode = 400;
      throw err;
    }
    return reviewRepository.create({
      listing: listingId,
      author: authorId,
      rating: payload.rating,
      comment: payload.comment || "",
      booking: booking._id,
    });
  },
};
