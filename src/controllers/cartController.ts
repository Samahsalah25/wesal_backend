
import { Response } from "express";
import mongoose from "mongoose";

import Cart from "../models/Cart";
import Product from "../models/Product";
import { AuthRequest } from "../middleware/authMiddleware";

const populateCart = async (cart: any, res: Response) => {
  await cart.populate({
    path: "items.product",
    select: "name slug price images stock sizes colors isActive",
  });

  const cartCount = cart.items.reduce(
    (total: number, item: any) => total + item.quantity,
    0
  );

  const cartTotal = cart.items.reduce(
    (total: number, item: any) =>
      total + (item.product?.price || 0) * item.quantity,
    0
  );

  return res.status(200).json({
    success: true,
    data: {
      cart,
      cartCount,
      cartTotal,
    },
  });
};

// GET USER CART
export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    let cart = await Cart.findOne({ user: req.user?.userId });

    if (!cart) {
      cart = await Cart.create({
        user: req.user?.userId,
        items: [],
      });
    }

    return populateCart(cart, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get cart",
    });
  }
};

// ADD PRODUCT TO CART
export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, quantity = 1, size = "", color = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock",
      });
    }

    if (product.sizes.length > 0 && (!size || !product.sizes.includes(size))) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product size",
      });
    }

    if (product.colors.length > 0 && (!color || !product.colors.includes(color))) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product color",
      });
    }

    let cart = await Cart.findOne({ user: req.user?.userId });

    if (!cart) {
      cart = new Cart({
        user: req.user?.userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        String(item.product) === String(product._id) &&
        (item.size || "") === size &&
        (item.color || "") === color
    );

    if (existingItem) {
      if (existingItem.quantity + quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} items are available`,
        });
      }

      existingItem.quantity += quantity;
    } else {
      if (quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} items are available`,
        });
      }

      cart.items.push({
        product: product._id,
        quantity,
        size,
        color,
      });
    }

    await cart.save();

    return populateCart(cart, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart",
    });
  }
};

// UPDATE CART ITEM QUANTITY
export const updateCartItem = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const itemId = String(req.params.itemId);
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const cart = await Cart.findOne({ user: req.user?.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (currentItem) => String(currentItem._id) === itemId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const product = await Product.findById(item.product);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product is no longer available",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items are available`,
      });
    }

    item.quantity = quantity;

    await cart.save();

    return populateCart(cart, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update cart item",
    });
  }
};

// REMOVE ITEM FROM CART
export const removeCartItem = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const itemId = String(req.params.itemId);

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const cart = await Cart.findOne({ user: req.user?.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const itemExists = cart.items.some(
      (item) => String(item._id) === itemId
    );

    if (!itemExists) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => String(item._id) !== itemId
    );

    await cart.save();

    return populateCart(cart, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove cart item",
    });
  }
};

// CLEAR CART
export const clearCart = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const cart = await Cart.findOne({ user: req.user?.userId });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty",
      });
    }

    cart.items = [];
    await cart.save();

    return populateCart(cart, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear cart",
    });
  }
};
