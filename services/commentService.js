import { commentRepository } from "../repositories/commentRepository.js";
import { listingRepository } from "../repositories/listingRepository.js";
import Property from "../models/Property.js";

const computeAverageRating = async (propertyId) => {
  const comments = await commentRepository.findByProperty(propertyId);
  if (!comments.length) return 0;
  const total = comments.reduce((sum, item) => sum + item.rating, 0);
  return Number((total / comments.length).toFixed(2));
};

export const commentService = {
  async listByProperty(propertyId) {
    return commentRepository.findByProperty(propertyId);
  },

  async createComment(userId, propertyId, body) {
    const property = await Property.findById(propertyId);
    if (!property || !property.approved) {
      const err = new Error("Property not found");
      err.statusCode = 404;
      throw err;
    }

    const comment = await commentRepository.create({
      property: propertyId,
      user: userId,
      rating: Number(body.rating),
      text: body.text || body.comment || "",
    });

    property.averageRating = await computeAverageRating(propertyId);
    await property.save();

    return comment;
  },
};
