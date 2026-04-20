import { listingRepository } from "../repositories/listingRepository.js";
import { categoryService } from "./categoryService.js";
import { commentService } from "./commentService.js";
import Property from "../models/Property.js";

const parseAmenities = (raw) =>
  raw && String(raw).trim()
    ? String(raw)
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
    : [];

export const listingService = {
  async listPublic(query, user) {
    const filters = { ...query };
    if (query.category) {
      const category = await categoryService.getBySlug(query.category);
      if (!category) return [];
      filters.categoryId = category._id;
    }
    if (query.sort === "popularity") {
      filters.sort = "popularity";
    }
    const listings = await listingRepository.findApproved(filters);
    if (user) {
      const wishlistIds = new Set(user.wishlist?.map((w) => w.toString()) || []);
      return listings.map((listing) => ({
        ...listing.toObject(),
        isWishlisted: wishlistIds.has(listing._id.toString()),
      }));
    }
    return listings;
  },

  async getById(id, user) {
    const listing = await listingRepository.findByIdDetailed(id);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    if (!listing.approved) {
      const err = new Error("Listing not available");
      err.statusCode = 404;
      throw err;
    }
    const comments = await commentService.listByProperty(id);
    const result = { ...listing.toObject(), comments };
    if (user) {
      result.isWishlisted = user.wishlist?.some((w) => w.toString() === id.toString()) || false;
    }
    return result;
  },

  async getByIdForOwner(actor, id) {
    const listing = await listingRepository.findByIdDetailed(id);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    if (listing.host.toString() !== actor._id.toString() && actor.role !== "admin") {
      const err = new Error("Not allowed");
      err.statusCode = 403;
      throw err;
    }
    const comments = await commentService.listByProperty(id);
    return { ...listing.toObject(), comments };
  },

  async getByIdIncludingUnapproved(id) {
    const listing = await listingRepository.findById(id);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    return listing;
  },

  async listMine(hostId) {
    return listingRepository.findByHost(hostId);
  },

  async createListing(hostId, body, files = []) {
    const images = (files || []).map((f) => `/uploads/${f.filename}`);
    return listingRepository.create({
      title: body.title,
      description: body.description,
      location: body.location,
      pricePerNight: Number(body.pricePerNight),
      cleaningFee: body.cleaningFee != null ? Number(body.cleaningFee) : 0,
      minNights: body.minNights != null ? Number(body.minNights) : 1,
      amenities: parseAmenities(body.amenities),
      host: hostId,
      images,
      category: body.category,
      approved: true,
    });
  },

  async incrementView(id) {
    const listing = await listingRepository.incrementViews(id);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    return listing;
  },

  async createComment(userId, id, body) {
    return commentService.createComment(userId, id, body);
  },

  async listComments(id) {
    return commentService.listByProperty(id);
  },

  async updateListing(actor, id, body) {
    const listing = await Property.findById(id);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    if (listing.host.toString() !== actor._id.toString() && actor.role !== "admin") {
      const err = new Error("Not allowed");
      err.statusCode = 403;
      throw err;
    }

    const fields = ["title", "description", "location", "approved", "category"];
    for (const key of fields) {
      if (body[key] !== undefined) listing[key] = body[key];
    }
    if (body.pricePerNight !== undefined) listing.pricePerNight = Number(body.pricePerNight);
    if (body.cleaningFee !== undefined) listing.cleaningFee = Number(body.cleaningFee);
    if (body.minNights !== undefined) listing.minNights = Number(body.minNights);
    if (body.amenities !== undefined) listing.amenities = parseAmenities(body.amenities);

    await listing.save();
    return listing;
  },

  async deleteListing(actor, id) {
    const listing = await Property.findById(id);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    if (listing.host.toString() !== actor._id.toString() && actor.role !== "admin") {
      const err = new Error("Not allowed");
      err.statusCode = 403;
      throw err;
    }
    await listing.deleteOne();
    return true;
  },

  async hostCalendar(hostId) {
    const listings = await listingRepository.findByHost(hostId);
    return listings.map((l) => ({
      listingId: l._id,
      title: l.title,
      availabilityCalendar: l.availabilityCalendar || [],
      minNights: l.minNights,
      pricePerNight: l.pricePerNight,
      cleaningFee: l.cleaningFee,
    }));
  },
};
