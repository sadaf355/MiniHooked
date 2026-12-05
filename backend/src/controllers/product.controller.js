import ProductService from "../services/product.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get products catalog list (with filters)
 */
export const getProducts = async (req, res, next) => {
  try {
    const result = await ProductService.getProducts(req.query);
    return sendSuccess(res, "Products retrieved successfully.", result);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Get product details by ID
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await ProductService.getProductById(req.params.id);
    return sendSuccess(res, "Product details retrieved successfully.", { product });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Create new product (ADMIN only)
 */
export const addProduct = async (req, res, next) => {
  try {
    const product = await ProductService.addProduct(req.body);
    return sendSuccess(res, "Product created successfully.", { product }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Update product properties (ADMIN only)
 */
export const updateProduct = async (req, res, next) => {
  try {
    const product = await ProductService.updateProduct(req.params.id, req.body);
    return sendSuccess(res, "Product updated successfully.", { product });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Soft delete product (ADMIN only)
 */
export const deleteProduct = async (req, res, next) => {
  try {
    await ProductService.deleteProduct(req.params.id);
    return sendSuccess(res, "Product deleted successfully.");
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Get related products in same category
 */
export const getRelatedProducts = async (req, res, next) => {
  try {
    const products = await ProductService.getRelatedProducts(req.params.id);
    return sendSuccess(res, "Related products retrieved successfully.", { products });
  } catch (err) {
    next(err);
  }
};

export default {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  getRelatedProducts,
};
