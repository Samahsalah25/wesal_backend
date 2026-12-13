
import { Router } from "express";

import {
  getProducts,
  getProductById,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware";

const router = Router();

// Public routes
router.get("/", getProducts);

// Admin routes
router.get("/admin/all", protect, adminOnly, getAllProductsAdmin);
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

// Single product by ID or slug
router.get("/:id", getProductById);

export default router;
