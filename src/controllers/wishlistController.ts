
import { Response } from "express";
import mongoose from "mongoose";

import Wishlist from "../models/Wishlist";
import Product from "../models/Product";
import { AuthRequest } from "../middleware/authMiddleware";

// GET USER WISHLIST
export const getWishlist = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    let wishlist = await Wishlist.findOne({
      user: req.user?.userId,
    }).populate({
      path: "products",
      select: "name slug price images stock isActive",
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user?.userId,
        products: [],
      });

      await wishlist.populate({
        path: "products",
        select: "name slug price images stock isActive",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        wishlist,
        wishlistCount: wishlist.products.length,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get wishlist",
    });
  }
};

// ADD PRODUCT TO WISHLIST
export const addToWishlist = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const productId = String(req.params.productId);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    let wishlist = await Wishlist.findOne({
      user: req.user?.userId,
    });

    if (!wishlist) {
      wishlist = new Wishlist({
        user: req.user?.userId,
        products: [],
      });
    }

    const alreadyExists = wishlist.products.some(
      (id) => String(id) === productId
    );

    if (alreadyExists) {
      return res.status(200).json({
        success: true,
        message: "Product is already in your wishlist",
      });
    }

    wishlist.products.push(product._id);

    await wishlist.save();

    await wishlist.populate({
      path: "products",
      select: "name slug price images stock isActive",
    });

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist successfully",
      data: {
        wishlist,
        wishlistCount: wishlist.products.length,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product to wishlist",
    });
  }
};

// REMOVE PRODUCT FROM WISHLIST
export const removeFromWishlist = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const productId = String(req.params.productId);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const wishlist = await Wishlist.findOne({
      user: req.user?.userId,
    });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found",
      });
    }

    wishlist.products = wishlist.products.filter(
      (id) => String(id) !== productId
    );

    await wishlist.save();

    await wishlist.populate({
      path: "products",
      select: "name slug price images stock isActive",
    });

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist successfully",
      data: {
        wishlist,
        wishlistCount: wishlist.products.length,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove product from wishlist",
    });
  }
};

// CLEAR WISHLIST
export const clearWishlist = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user?.userId,
    });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: "Wishlist is already empty",
      });
    }

    wishlist.products = [];

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully",
      data: {
        wishlist,
        wishlistCount: 0,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear wishlist",
    });
  }
};
