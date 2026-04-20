import express from "express";
import {
  approveProperty,
  deleteUser,
  getAdminDashboard,
  getAllBookings,
  getPropertiesAdmin,
  getUsers,
  updateUser,
} from "../controllers/adminController.js";
import {
  createCategory,
  deleteCategory,
  getCategoryById,
  listAllCategories,
  updateCategory,
} from "../controllers/categoryController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);
router.get("/dashboard", getAdminDashboard);
router.get("/users", getUsers);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/properties", getPropertiesAdmin);
router.patch("/properties/:id/approve", approveProperty);
router.get("/bookings", getAllBookings);

router.get("/categories", listAllCategories);
router.get("/categories/:id", getCategoryById);
router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

export default router;
