
import { Request, Response } from "express";
import mongoose from "mongoose";

import Product from "../models/Product";
import Category from "../models/Category";

// ==========================================
// GET ALL ACTIVE PRODUCTS
// Search, filter, sort and pagination
// ==========================================

export const getProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      featured,
      page = "1",
      limit = "12",
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 12));

    const filter: any = {
      isActive: true,
    };

    // Search by product name or description
    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Filter by category ID or slug
    if (typeof category === "string" && category.trim()) {
      if (mongoose.isValidObjectId(category)) {
        filter.category = category;
      } else {
        const foundCategory = await Category.findOne({
          slug: category.trim().toLowerCase(),
          isActive: true,
        });

        if (!foundCategory) {
          return res.status(200).json({
            success: true,
            count: 0,
            total: 0,
            page: currentPage,
            pages: 0,
            products: [],
          });
        }

        filter.category = foundCategory._id;
      }
    }

    // Price filters
    const min = Number(minPrice);
    const max = Number(maxPrice);

    if (minPrice !== undefined && Number.isFinite(min) && min >= 0) {
      filter.price = { ...filter.price, $gte: min };
    }

    if (maxPrice !== undefined && Number.isFinite(max) && max >= 0) {
      filter.price = { ...filter.price, $lte: max };
    }

    if (
      minPrice !== undefined &&
      (!Number.isFinite(min) || min < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid minimum price",
      });
    }

    if (
      maxPrice !== undefined &&
      (!Number.isFinite(max) || max < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid maximum price",
      });
    }

    if (
      filter.price?.$gte !== undefined &&
      filter.price?.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price",
      });
    }

    // Featured products only
    if (featured === "true") {
      filter.isFeatured = true;
    }

    // Sorting
    let sortOption: any = { createdAt: -1 };

    switch (sort) {
      case "price-asc":
        sortOption = { price: 1 };
        break;

      case "price-desc":
        sortOption = { price: -1 };
        break;

      case "name-asc":
        sortOption = { name: 1 };
        break;

      case "name-desc":
        sortOption = { name: -1 };
        break;

      case "newest":
        sortOption = { createdAt: -1 };
        break;

      case "oldest":
        sortOption = { createdAt: 1 };
        break;
    }

    const total = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort(sortOption)
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: currentPage,
      pages: Math.ceil(total / perPage),
      products,
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// ==========================================
// GET SINGLE PRODUCT
// ==========================================

export const getProductById = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const product = mongoose.isValidObjectId(id)
      ? await Product.findOne({ _id: id, isActive: true })
          .populate("category", "name slug")
      : await Product.findOne({ slug: id, isActive: true })
          .populate("category", "name slug");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

// ==========================================
// GET ALL PRODUCTS - ADMIN
// ==========================================

export const getAllProductsAdmin = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Admin Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// ==========================================
// CREATE PRODUCT - ADMIN
// ==========================================

export const createProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      description,
      price,
      compareAtPrice,
      images,
      category,
      stock,
      sizes,
      colors,
      isFeatured,
      isActive,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !category ||
      !mongoose.isValidObjectId(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, description and valid category are required",
      });
    }

    const productPrice = Number(price);
    const productStock = Number(stock ?? 0);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    if (!Number.isInteger(productStock) || productStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    let regularPrice: number | undefined;

    if (compareAtPrice !== undefined && compareAtPrice !== null && compareAtPrice !== "") {
      regularPrice = Number(compareAtPrice);

      if (
        !Number.isFinite(regularPrice) ||
        regularPrice < productPrice
      ) {
        return res.status(400).json({
          success: false,
          message: "Compare-at price must be greater than or equal to price",
        });
      }
    }

    const foundCategory = await Category.findOne({
      _id: category,
      isActive: true,
    });

    if (!foundCategory) {
      return res.status(400).json({
        success: false,
        message: "Category not found or inactive",
      });
    }

    const normalizedName = name.trim();

    const slug = normalizedName
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "");

    const existingProduct = await Product.findOne({ slug });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "A product with this name already exists",
      });
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        success: false,
        message: "Images must be an array",
      });
    }

    if (images && images.some((item: unknown) => typeof item !== "string")) {
      return res.status(400).json({
        success: false,
        message: "Every image must be a string URL",
      });
    }

    const product = await Product.create({
      name: normalizedName,
      slug,
      description: description.trim(),
      price: productPrice,
      compareAtPrice: regularPrice,
      images: images ?? [],
      category,
      stock: productStock,
      sizes: Array.isArray(sizes) ? sizes : [],
      colors: Array.isArray(colors) ? colors : [],
      isFeatured: isFeatured === true,
      isActive: isActive !== false,
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("category", "name slug");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: populatedProduct,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Product already exists",
      });
    }

    console.error("Create Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

// ==========================================
// UPDATE PRODUCT - ADMIN
// ==========================================

export const updateProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const {
      name,
      description,
      price,
      compareAtPrice,
      images,
      category,
      stock,
      sizes,
      colors,
      isFeatured,
      isActive,
    } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }

      const normalizedName = name.trim();

      const newSlug = normalizedName
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-|-$/g, "");

      const existingProduct = await Product.findOne({
        slug: newSlug,
        _id: { $ne: product._id },
      });

      if (existingProduct) {
        return res.status(409).json({
          success: false,
          message: "Another product uses this name",
        });
      }

      product.name = normalizedName;
      product.slug = newSlug;
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }

      product.description = description.trim();
    }

    if (price !== undefined) {
      const newPrice = Number(price);

      if (!Number.isFinite(newPrice) || newPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }

      product.price = newPrice;
    }

    if (compareAtPrice !== undefined) {
      if (compareAtPrice === null || compareAtPrice === "") {
        product.compareAtPrice = undefined;
      } else {
        const newComparePrice = Number(compareAtPrice);

        if (
          !Number.isFinite(newComparePrice) ||
          newComparePrice < product.price
        ) {
          return res.status(400).json({
            success: false,
            message: "Compare-at price must be greater than or equal to price",
          });
        }

        product.compareAtPrice = newComparePrice;
      }
    }

    if (
      product.compareAtPrice !== undefined &&
      product.compareAtPrice < product.price
    ) {
      return res.status(400).json({
        success: false,
        message: "Compare-at price cannot be lower than product price",
      });
    }

    if (images !== undefined) {
      if (
        !Array.isArray(images) ||
        images.some((item: unknown) => typeof item !== "string")
      ) {
        return res.status(400).json({
          success: false,
          message: "Images must be an array of strings",
        });
      }

      product.images = images;
    }

    if (category !== undefined) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      const foundCategory = await Category.findOne({
        _id: category,
        isActive: true,
      });

      if (!foundCategory) {
        return res.status(400).json({
          success: false,
          message: "Category not found or inactive",
        });
      }

      product.category = foundCategory._id;
    }

    if (stock !== undefined) {
      const newStock = Number(stock);

      if (!Number.isInteger(newStock) || newStock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative integer",
        });
      }

      product.stock = newStock;
    }

    if (sizes !== undefined) {
      if (!Array.isArray(sizes) || sizes.some((item: unknown) => typeof item !== "string")) {
        return res.status(400).json({
          success: false,
          message: "Sizes must be an array of strings",
        });
      }

      product.sizes = sizes;
    }

    if (colors !== undefined) {
      if (!Array.isArray(colors) || colors.some((item: unknown) => typeof item !== "string")) {
        return res.status(400).json({
          success: false,
          message: "Colors must be an array of strings",
        });
      }

      product.colors = colors;
    }

    if (isFeatured !== undefined) {
      if (typeof isFeatured !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isFeatured must be true or false",
        });
      }

      product.isFeatured = isFeatured;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false",
        });
      }

      product.isActive = isActive;
    }

    await product.save();

    const updatedProduct = await Product.findById(product._id)
      .populate("category", "name slug");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Product name already exists",
      });
    }

    console.error("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

// ==========================================
// DELETE PRODUCT - ADMIN
// ==========================================

export const deleteProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
