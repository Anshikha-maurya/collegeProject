import { listingService } from "../services/listingService.js";

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

export const getHostingCalendar = handle(async (req, res) => {
  const data = await listingService.hostCalendar(req.user._id);
  res.json(data);
});
