import Category from "../models/Category.js";

export const categoryRepository = {
  async findActive() {
    return Category.find({ isActive: true }).sort({ name: 1 });
  },

  async findBySlug(slug) {
    return Category.findOne({ slug: String(slug).toLowerCase(), isActive: true });
  },

  async findById(id) {
    return Category.findById(id);
  },

  async findAll() {
    return Category.find().sort({ createdAt: -1 });
  },

  async create(data) {
    return Category.create(data);
  },

  async updateById(id, patch) {
    return Category.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
  },

  async deleteById(id) {
    return Category.findByIdAndDelete(id);
  },
};
