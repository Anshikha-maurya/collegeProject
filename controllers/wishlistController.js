import User from "../models/User.js";

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

export const getWishlist = handle(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  res.json(user?.wishlist || []);
});

export const toggleWishlist = handle(async (req, res) => {
  const { listingId } = req.params;
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some((id) => id.toString() === listingId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== listingId);
  } else {
    user.wishlist.push(listingId);
  }
  await user.save();
  res.json({ wishlist: user.wishlist });
});
