import User from "../models/User.js";
import Property from "../models/Property.js";
import Review from "../models/Review.js";

export const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
};

export const getHostProfile = async (req, res) => {
  const host = await User.findById(req.params.id).select("-password");
  if (!host) return res.status(404).json({ message: "Host not found" });

  const listings = await Property.find({ host: host._id, approved: true }).populate("category");
  const reviews = await Review.find({ property: { $in: listings.map(l => l._id) } });

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews : 0;

  res.json({
    ...host.toObject(),
    listings,
    totalListings: listings.length,
    totalReviews,
    averageRating: Math.round(averageRating * 10) / 10,
  });
};

export const updateProfile = async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.name = name || user.name;
  user.phone = phone || user.phone;
  if (req.file) {
    user.avatar = `/uploads/${req.file.filename}`;
  } else if (avatar) {
    user.avatar = avatar;
  }
  await user.save();

  res.json({
    message: "Profile updated",
    user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, avatar: user.avatar },
  });
};
