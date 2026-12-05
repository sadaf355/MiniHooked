import CategoryService from "../services/category.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get categories list
 */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await CategoryService.getCategories();
    return sendSuccess(res, "Categories retrieved successfully.", { categories });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Create new category (ADMIN only)
 */
export const addCategory = async (req, res, next) => {
  try {
    const category = await CategoryService.addCategory(req.body);
    return sendSuccess(res, "Category created successfully.", { category }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Update category details (ADMIN only)
 */
export const updateCategory = async (req, res, next) => {
  try {
    const category = await CategoryService.updateCategory(req.params.id, req.body);
    return sendSuccess(res, "Category updated successfully.", { category });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Soft delete category (ADMIN only)
 */
export const deleteCategory = async (req, res, next) => {
  try {
    await CategoryService.deleteCategory(req.params.id);
    return sendSuccess(res, "Category deleted successfully.");
  } catch (err) {
    next(err);
  }
};

export default {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
};
