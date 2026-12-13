
import { Router } from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
} from "../controllers/orderController";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware";

const router = Router();

router.use(protect);

// Customer routes
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.patch("/:id/cancel", cancelOrder);

// Admin routes
router.get("/admin/all", adminOnly, getAllOrders);
router.patch(
  "/admin/:id/status",
  adminOnly,
  updateOrderStatus
);

// Shared route: customer can see their own order,
// admin can see any order.
router.get("/:id", getOrderById);

export default router;
