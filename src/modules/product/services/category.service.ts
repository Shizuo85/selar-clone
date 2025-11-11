import { Category } from "../models/Category";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { generateSlug } from "../../../utils/helpers/string";

class CategoryService {
  async createCategory(data: any) {
    const slug = generateSlug(data.name);

    const existingCategory = await Category.findOne({
      where: { slug },
    });

    if (existingCategory) {
      throw ErrorHandler.conflict("Category with this name already exists");
    }

    const category = await Category.create({
      name: data.name,
      slug,
      description: data.description,
    });

    return {
      message: "Category created successfully",
      data: category,
    };
  }

  async getAllCategories() {
    const categories = await Category.findAll({
      order: [["name", "ASC"]],
    });

    return {
      message: "Categories retrieved successfully",
      data: categories,
    };
  }

  async getCategoryById(categoryId: string) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw ErrorHandler.notFound("Category not found");
    }

    return {
      message: "Category retrieved successfully",
      data: category,
    };
  }

  async updateCategory(categoryId: string, data: any) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw ErrorHandler.notFound("Category not found");
    }

    let slug = category.slug;
    if (data.name) {
      slug = generateSlug(data.name);

      const existingCategory = await Category.findOne({
        where: { slug },
      });

      if (existingCategory && existingCategory.id !== categoryId) {
        throw ErrorHandler.conflict("Category with this name already exists");
      }
    }

    await category.update({
      name: data.name ?? category.name,
      slug,
      description: data.description ?? category.description,
    });

    return {
      message: "Category updated successfully",
      data: category,
    };
  }

  async deleteCategory(categoryId: string) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw ErrorHandler.notFound("Category not found");
    }

    await category.destroy();

    return {
      message: "Category deleted successfully",
    };
  }
}

export default new CategoryService();
