import { Product } from "../models/Product";
import { Category } from "../models/Category";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import {
  generateSlug,
  generateProductKey,
} from "../../../utils/helpers/string";
import path from "path";
import { ProductFiles, ProductFilters } from "../types/product.types";

class ProductService {
  async createProduct(data: any, sellerId: string, files?: ProductFiles) {
    if (data.categoryId) {
      const category = await Category.findByPk(data.categoryId);
      if (!category) {
        throw ErrorHandler.notFound("Category not found");
      }
    }

    let coverImageUrl: string | undefined;
    let productFileUrl: string | undefined;
    let fileType: string | undefined;
    let fileSize: number | undefined;

    if (files?.coverImage) {
      coverImageUrl = `/uploads/images/${files.coverImage.filename}`;
    }

    if (files?.productFile) {
      productFileUrl = `/uploads/files/${files.productFile.filename}`;
      fileSize = files.productFile.size;

      const fileExtension = path
        .extname(files.productFile.originalname)
        .toLowerCase();

      if ([".pdf"].includes(fileExtension)) {
        fileType = "pdf";
      } else if ([".mp4", ".mpeg", ".avi", ".mov"].includes(fileExtension)) {
        fileType = "video";
      } else if ([".mp3", ".wav", ".ogg"].includes(fileExtension)) {
        fileType = "audio";
      } else if ([".zip"].includes(fileExtension)) {
        fileType = "software";
      } else {
        fileType = "other";
      }
    }

    const slug = generateSlug(data.title);
    let productKey = generateProductKey();
    let isUnique = false;

    while (!isUnique) {
      const existingProduct = await Product.findOne({ where: { productKey } });
      if (!existingProduct) {
        isUnique = true;
      } else {
        productKey = generateProductKey();
      }
    }

    const uncategoried = await Category.findOne({
      where: { slug: "uncategorized" },
    });

    const product = await Product.create({
      title: data.title,
      slug,
      productKey,
      description: data.description,
      price: data.price,
      categoryId: data.categoryId || uncategoried?.id,
      sellerId,
      status: "DRAFT",
      productType: data.productType,
      coverImage:
        coverImageUrl ||
        "https://res.cloudinary.com/dtetfimeq/image/upload/v1760610781/download_o3fveg.jpg",
      productFiles: productFileUrl,
      fileType,
      fileSize,
    });

    return {
      message: "Product created successfully as draft",
      data: product,
    };
  }

  async getAllProducts(sellerId: string) {
    const products = await Product.findAll({
      where: { sellerId },
      order: [["createdAt", "DESC"]],
    });

    return {
      message: "Products retrieved successfully",
      data: products,
    };
  }

  async getPublishedProducts(filters?: ProductFilters) {
    const {
      search,
      categoryId,
      productType,
      minPrice,
      maxPrice,
      sellerId,
      sort = "createdAt",
      order = "DESC",
      page = 1,
      limit = 20,
    } = filters || {};

    const where: any = { status: "PUBLISHED" };

    if (search) {
      const { Op } = require("sequelize");
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (productType) {
      where.productType = productType;
    }

    if (sellerId) {
      where.sellerId = sellerId;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const { Op } = require("sequelize");
      where.price = {};
      if (minPrice !== undefined) {
        where.price[Op.gte] = minPrice;
      }
      if (maxPrice !== undefined) {
        where.price[Op.lte] = maxPrice;
      }
    }

    const offset = (page - 1) * limit;

    const validSortFields = ["createdAt", "updatedAt", "price", "title"];
    const sortField = validSortFields.includes(sort) ? sort : "createdAt";

    const { count, rows: products } = await Product.findAndCountAll({
      where,
      order: [[sortField, order]],
      limit,
      offset,
    });

    return {
      message: "Published products retrieved successfully",
      data: products,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  async getProductById(productId: string) {
    const product = await Product.findByPk(productId);

    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    return {
      message: "Product retrieved successfully",
      data: product,
    };
  }

  async getProductByKey(productKey: string) {
    const product = await Product.findOne({ where: { productKey } });

    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    return {
      message: "Product retrieved successfully",
      data: product,
    };
  }

  async updateProduct(
    productId: string,
    sellerId: string,
    data: any,
    files?: ProductFiles
  ) {
    const product = await Product.findByPk(productId);

    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    if (product.sellerId !== sellerId) {
      throw ErrorHandler.forbidden(
        "You are not authorized to update this product"
      );
    }

    if (data.categoryId) {
      const category = await Category.findByPk(data.categoryId);
      if (!category) {
        throw ErrorHandler.notFound("Category not found");
      }
    }

    let coverImageUrl = product.coverImage;
    let productFileUrl = product.productFiles;
    let fileType = product.fileType;
    let fileSize = product.fileSize;

    if (files?.coverImage) {
      coverImageUrl = `/uploads/images/${files.coverImage.filename}`;
    }

    if (files?.productFile) {
      productFileUrl = `/uploads/files/${files.productFile.filename}`;
      fileSize = files.productFile.size;

      const fileExtension = path
        .extname(files.productFile.originalname)
        .toLowerCase();

      if ([".pdf"].includes(fileExtension)) {
        fileType = "pdf";
      } else if ([".mp4", ".mpeg", ".avi", ".mov"].includes(fileExtension)) {
        fileType = "video";
      } else if ([".mp3", ".wav", ".ogg"].includes(fileExtension)) {
        fileType = "audio";
      } else if ([".zip"].includes(fileExtension)) {
        fileType = "software";
      } else {
        fileType = "other";
      }
    }

    const newTitle = data.title ?? product.title;
    const slug =
      newTitle !== product.title ? generateSlug(newTitle) : product.slug;

    await product.update({
      title: newTitle,
      slug,
      description: data.description ?? product.description,
      price: data.price ?? product.price,
      categoryId: data.categoryId ?? product.categoryId,
      productType: data.productType ?? product.productType,
      coverImage:
        coverImageUrl ||
        "https://res.cloudinary.com/dtetfimeq/image/upload/v1760610781/download_o3fveg.jpg",
      productFiles: productFileUrl,
      fileType,
      fileSize,
    });

    return {
      message: "Product updated successfully",
      data: product,
    };
  }

  async deleteProduct(productId: string, sellerId: string) {
    const product = await Product.findByPk(productId);

    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    if (product.sellerId !== sellerId) {
      throw ErrorHandler.forbidden(
        "You are not authorized to delete this product"
      );
    }

    await product.destroy();

    return {
      message: "Product deleted successfully",
    };
  }

  async publishProduct(productId: string, sellerId: string) {
    const product = await Product.findByPk(productId);

    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    if (product.sellerId !== sellerId) {
      throw ErrorHandler.forbidden(
        "You are not authorized to publish this product"
      );
    }

    if (product.status === "PUBLISHED") {
      throw ErrorHandler.badRequest("Product is already published");
    }

    await product.update({
      status: "PUBLISHED",
    });

    return {
      message: "Product published successfully",
      data: product,
    };
  }

  async unpublishProduct(productId: string, sellerId: string) {
    const product = await Product.findByPk(productId);

    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    if (product.sellerId !== sellerId) {
      throw ErrorHandler.forbidden(
        "You are not authorized to unpublish this product"
      );
    }

    if (product.status === "DRAFT") {
      throw ErrorHandler.badRequest("Product is already a draft");
    }

    await product.update({
      status: "DRAFT",
    });

    return {
      message: "Product unpublished successfully",
      data: product,
    };
  }
}

export default new ProductService();
