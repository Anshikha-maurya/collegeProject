import User from "../models/User.js";
import Property from "../models/Property.js";
import Booking from "../models/Booking.js";

export const getAdminDashboard = async (req, res) => {
  const [users, hosts, properties, bookings] = await Promise.all([
    User.countDocuments({ role: "guest" }),
    User.countDocuments({ role: "host" }),
    Property.countDocuments(),
    Booking.countDocuments(),
  ]);
  res.json({ users, hosts, properties, bookings });
};

export const getUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};

export const updateUser = async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "User not found" });
  if (target.role === "admin" && req.body.role && req.body.role !== "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return res.status(400).json({ message: "Cannot demote the last admin" });
    }
  }
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select("-password");
  res.json(user);
};

export const deleteUser = async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "User not found" });
  if (target.role === "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return res.status(400).json({ message: "Cannot delete the last admin" });
    }
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
};

export const getPropertiesAdmin = async (req, res) => {
  const properties = await Property.find().populate("host", "name email");
  res.json(properties);
};

export const approveProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ message: "Property not found" });
  property.approved = req.body.approved;
  await property.save();
  res.json(property);
};

export const getAllBookings = async (req, res) => {
  const bookings = await Booking.find().populate("user host property");
  res.json(bookings);
};
