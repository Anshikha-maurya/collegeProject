import { categoryRepository } from "../repositories/categoryRepository.js";
import { listingRepository } from "../repositories/listingRepository.js";

export const categoryService = {
  async listActive() {
    const categories = await categoryRepository.findActive();
    const categoryIds = categories.map((c) => c._id);

    const counts = await listingRepository.countByCategory(categoryIds);

    return categories
      .map((category) => ({
        _id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        isActive: category.isActive,
        totalProperties: counts[category._id.toString()] || 0,
      }))
      .sort((a, b) => b.totalProperties - a.totalProperties);
  },

  async listAll() {
    return categoryRepository.findAll();
  },

  async getBySlug(slug) {
    return categoryRepository.findBySlug(slug);
  },

  async getById(id) {
    return categoryRepository.findById(id);
  },

  async createCategory(data) {
    return categoryRepository.create(data);
  },

  async updateCategory(id, patch) {
    return categoryRepository.updateById(id, patch);
  },

  async deleteCategory(id) {
    return categoryRepository.deleteById(id);
  },
};
