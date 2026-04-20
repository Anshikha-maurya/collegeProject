import Comment from "../models/Comment.js";

export const commentRepository = {
  async findByProperty(propertyId) {
    return Comment.find({ property: propertyId }).populate("user", "name email avatar").sort({ createdAt: -1 });
  },

  async create(data) {
    return Comment.create(data);
  },
};
