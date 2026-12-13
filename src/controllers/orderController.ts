
import { Request, Response } from "express";
import mongoose from "mongoose";

import Order from "../models/Order";
import Cart from "../models/Cart";
import Product from "../models/Product";
import { AuthRequest } from "../middleware/authMiddleware";

// CREATE ORDER FROM CART
export const createOrder = async (
  req: AuthRequest,
  res: Response
) => {
  const reservedProducts: {
    productId: mongoose.Types.ObjectId;
    quantity: number;
  }[] = [];

  try {
    const { shippingAddress } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName?.trim() ||
      !shippingAddress.phone?.trim() ||
      !shippingAddress.address?.trim() ||
      !shippingAddress.city?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Full name, phone, address and city are required",
      });
    }

    const cart = await Cart.findOne({
      user: req.user?.userId,
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const productId = cartItem.product;
      const quantity = cartItem.quantity;

      const product = await Product.findOneAndUpdate(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        },
        { new: true }
      );

      if (!product) {
        throw new Error(
          `Product ${productId} is unavailable or has insufficient stock`
        );
      }

      reservedProducts.push({
        productId: product._id,
        quantity,
      });

      const itemTotal = product.price * quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity,
        size: cartItem.size || "",
        color: cartItem.color || "",
      });
    }

    // Shipping cost is currently free.
    // We can configure it later from the admin settings.
    const shippingCost = 0;
    const total = subtotal + shippingCost;

    const order = await Order.create({
      orderNumber: `WES-${Date.now()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`,
      user: req.user?.userId,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        notes: shippingAddress.notes?.trim() || "",
      },
      subtotal,
      shippingCost,
      total,
      paymentMethod: "cash_on_delivery",
      paymentStatus: "pending",
      orderStatus: "pending",
    });

    // Empty the cart after successfully creating the order.
    cart.items = [];
    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    // Restore reserved stock if order creation failed.
    for (const reserved of reservedProducts) {
      await Product.findByIdAndUpdate(reserved.productId, {
        $inc: { stock: reserved.quantity },
      });
    }

    const message =
      error instanceof Error
        ? error.message
        : "Failed to create order";

    return res.status(400).json({
      success: false,
      message,
    });
  }
};

// GET LOGGED-IN USER ORDERS
export const getMyOrders = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const orders = await Order.find({
      user: req.user?.userId,
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Order.countDocuments({
      user: req.user?.userId,
    });

    return res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get your orders",
    });
  }
};

// GET ALL ORDERS (ADMIN)
export const getAllOrders = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const filter: Record<string, any> = {};

    if (req.query.status) {
      filter.orderStatus = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Order.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get orders",
    });
  }
};

// GET SINGLE ORDER
export const getOrderById = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const orderId = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const filter: Record<string, any> = {
      _id: orderId,
    };

    if (req.user?.role !== "admin") {
      filter.user = req.user?.userId;
    }

    const order = await Order.findOne(filter).populate(
      "user",
      "name email phone"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get order",
    });
  }
};

// CANCEL CUSTOMER ORDER
export const cancelOrder = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const orderId = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: req.user?.userId,
        orderStatus: "pending",
      },
      {
        $set: { orderStatus: "cancelled" },
      },
      { new: true }
    );

    if (!order) {
      return res.status(400).json({
        success: false,
        message:
          "Order not found or it can no longer be cancelled",
      });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to cancel order",
    });
  }
};

// UPDATE ORDER STATUS (ADMIN)
export const updateOrderStatus = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const orderId = String(req.params.id);
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
    ];

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (
      order.orderStatus === "cancelled" ||
      order.orderStatus === "delivered"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be updated",
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};
