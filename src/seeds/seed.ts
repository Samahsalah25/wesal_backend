
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/database";
import Category from "../models/Category";
import Product from "../models/Product";

import { categories, products, seedSummary } from "./seedData";

dotenv.config();

const seedDatabase = async (): Promise<void> => {
  try {
    console.log("Starting WESAL database seeding...");

    await connectDB();

    console.log("Preparing categories...");

    const categoryMap = new Map<string, mongoose.Types.ObjectId>();

    for (const categoryData of categories) {
      const category = await Category.findOneAndUpdate(
        { slug: categoryData.slug },
        {
          $set: {
            name: categoryData.name,
            description: categoryData.description,
            image: categoryData.image,
            isActive: true,
          },
          $setOnInsert: {
            slug: categoryData.slug,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        }
      );

      categoryMap.set(categoryData.slug, category._id);
      console.log(`Category ready: ${category.name}`);
    }

    console.log("Preparing products...");

    for (const productData of products) {
      const categoryId = categoryMap.get(productData.categorySlug);

      if (!categoryId) {
        throw new Error(
          `Category not found: ${productData.categorySlug}`
        );
      }

      const {
        categorySlug,
        ...productFields
      } = productData;

      const product = await Product.findOneAndUpdate(
        { slug: productData.slug },
        {
          $set: {
            ...productFields,
            category: categoryId,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        }
      );

      console.log(`Product ready: ${product.name}`);
    }

    const finalCategoriesCount = await Category.countDocuments();
    const finalProductsCount = await Product.countDocuments();

    console.log("\nWESAL SEED COMPLETED SUCCESSFULLY!");
    console.log("----------------------------------");
    console.log(`Categories in database: ${finalCategoriesCount}`);
    console.log(`Products in database: ${finalProductsCount}`);
    console.log(`Categories processed: ${seedSummary.categoriesCount}`);
    console.log(`Products processed: ${seedSummary.productsCount}`);
    console.log("----------------------------------");
  } catch (error) {
    console.error("WESAL SEED FAILED:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedDatabase();
