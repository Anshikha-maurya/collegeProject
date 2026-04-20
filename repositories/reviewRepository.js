import Review from "../models/Review.js";

export const reviewRepository = {
  findByListing(listingId) {
    return Review.find({ listing: listingId }).populate("author", "name avatar").sort({ createdAt: -1 });
  },
  create(data) {
    return Review.create(data);
  },
  findOneByListingAndAuthor(listingId, authorId) {
    return Review.findOne({ listing: listingId, author: authorId });
  },
};
