import Property from "../models/Property.js";

export const listingRepository = {
  async findApproved(filters = {}) {
    const { location, minPrice, maxPrice, categoryId, sort } = filters;
    const query = { $or: [{ approved: true }, { approved: { $exists: false } }] };

    if (location) query.location = { $regex: location, $options: "i" };
    if (minPrice != null || maxPrice != null) {
      query.pricePerNight = {};
      if (minPrice != null) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice != null) query.pricePerNight.$lte = Number(maxPrice);
    }
    if (categoryId) query.category = categoryId;

    const sortOptions = {};
    if (sort === "popularity") {
      sortOptions.popularityScore = -1;
      sortOptions.totalBookings = -1;
      sortOptions.createdAt = -1;
    } else {
      sortOptions.createdAt = -1;
    }

    return Property.find(query)
      .populate("host", "name email")
      .populate("category", "name slug image")
      .sort(sortOptions)
      .limit(filters.limit ? Number(filters.limit) : 0);
  },

  async countByCategory(categoryIds) {
    const counts = await Property.aggregate([
      { $match: { approved: true, category: { $in: categoryIds } } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    return counts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});
  },

  async findById(id) {
    return Property.findById(id).populate("host", "name email").populate("category", "name slug image");
  },

  async findByIdDetailed(id) {
    return Property.findById(id)
      .populate("host", "name email avatar role")
      .populate("category", "name slug image");
  },

  async findByHost(hostId) {
    return Property.find({ host: hostId }).sort({ createdAt: -1 });
  },

  async create(data) {
    return Property.create(data);
  },

  async updateById(id, patch) {
    return Property.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
  },

  async deleteById(id) {
    return Property.findByIdAndDelete(id);
  },

  async findByIdForUpdate(session, id) {
    return Property.findById(id).session(session);
  },

  async incrementViews(id) {
    return Property.findByIdAndUpdate(id, {
      $inc: { totalViews: 1, popularityScore: 1 },
    }, { new: true });
  },

  async save(doc) {
    return doc.save();
  },
};
