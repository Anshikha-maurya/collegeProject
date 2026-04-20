import Booking from "../models/Booking.js";

export const bookingRepository = {
  insertMany(docs, options) {
    return Booking.create(docs, options);
  },
  findByUser(userId) {
    return Booking.find({ user: userId }).populate("property").sort({ createdAt: -1 });
  },
  findByHost(hostId) {
    return Booking.find({ host: hostId }).populate("property user", "name email").sort({ createdAt: -1 });
  },
  findOneForUserListing(userId, listingId) {
    return Booking.findOne({ user: userId, property: listingId, status: "confirmed" });
  },
};
