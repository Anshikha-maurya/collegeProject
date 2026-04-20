import { listingService } from "../services/listingService.js";

const handle = (fn) => async (req, res, next) => {
  try {
    const result = await fn(req, res, next);
    if (!res.headersSent) {
      res.json({ success: true, data: result });
    }
  } catch (err) {
    next(err);
  }
};

export const listListings = handle(async (req) => listingService.listPublic(req.query, req.user));

export const getListingById = handle(async (req) => listingService.getById(req.params.id, req.user));

export const getListingByIdForOwner = handle(async (req) => listingService.getByIdForOwner(req.user, req.params.id));

export const getMyListings = handle(async (req) => listingService.listMine(req.user._id));

export const listReviews = handle(async (req) => listingService.listComments(req.params.id));

export const createListing = handle(async (req, res) => {
  res.status(201);
  return listingService.createListing(req.user._id, req.body, req.files || []);
});

export const updateListing = handle(async (req) => listingService.updateListing(req.user, req.params.id, req.body));

export const deleteListing = handle(async (req, res) => {
  await listingService.deleteListing(req.user, req.params.id);
  res.status(200).json({ success: true, data: { message: "Listing deleted" } });
});

export const createComment = handle(async (req, res) => {
  res.status(201);
  return listingService.createComment(req.user._id, req.params.id, req.body);
});

export const incrementView = handle(async (req) => listingService.incrementView(req.params.id));
