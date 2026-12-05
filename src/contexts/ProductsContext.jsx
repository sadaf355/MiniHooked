import React, { createContext, useState, useEffect, useContext } from "react";
import { ProductService, CategoryService, ReviewService } from "../services";
import { useAuth } from "./AuthContext";

export const ProductsContext = createContext();

export const ProductsProvider = ({ children }) => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load initial data from service layers
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [prodList, catList] = await Promise.all([
          ProductService.getProducts(),
          CategoryService.getCategories(),
        ]);
        setProducts(prodList);
        setCategories(catList);
      } catch (err) {
        console.error("Failed to load catalog data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Load public or full moderation review feed depending on role
  useEffect(() => {
    ReviewService.getReviews({ status: isAdmin ? "ALL" : "APPROVED" }).then(setReviews);
  }, [isAdmin]);

  // Product CRUD
  const addProduct = async (productData) => {
    try {
      const newProduct = await ProductService.addProduct(productData);
      setProducts((prev) => [newProduct, ...prev]);
      return newProduct;
    } catch (err) {
      console.error("Error adding product:", err);
    }
  };

  const updateProduct = async (id, updatedFields) => {
    try {
      const updated = await ProductService.updateProduct(id, updatedFields);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      return updated;
    } catch (err) {
      console.error("Error updating product:", err);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await ProductService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  // Category CRUD
  const addCategory = async (categoryData) => {
    try {
      const newCategory = await CategoryService.addCategory(categoryData);
      setCategories((prev) => [...prev, newCategory]);
      return newCategory;
    } catch (err) {
      console.error("Error adding category:", err);
    }
  };

  const updateCategory = async (id, updatedFields) => {
    try {
      const updated = await CategoryService.updateCategory(id, updatedFields);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      return updated;
    } catch (err) {
      console.error("Error updating category:", err);
    }
  };

  const deleteCategory = async (id) => {
    try {
      await CategoryService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error("Error deleting category:", err);
    }
  };

  // Reviews CRUD
  const addReview = async (productId, reviewData) => {
    try {
      const newReview = await ReviewService.addReview(productId, reviewData);
      setReviews((prev) => [newReview, ...prev]);
      return newReview;
    } catch (err) {
      console.error("Error adding review:", err);
    }
  };

  const approveReview = async (reviewId) => {
    try {
      const res = await ReviewService.approveReview(reviewId);
      if (!res?.success) return;
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, approved: true, status: "APPROVED" } : r)),
      );
      const refreshedProducts = await ProductService.getProducts();
      if (refreshedProducts?.length) setProducts(refreshedProducts);
    } catch (err) {
      console.error("Error approving review:", err);
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await ReviewService.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      console.error("Error deleting review:", err);
    }
  };

  const hideReview = async (reviewId) => {
    try {
      const res = await ReviewService.hideReview(reviewId);
      if (!res?.success) return;
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, approved: false, status: "REJECTED" } : r)),
      );
    } catch (err) {
      console.error("Error hiding review:", err);
    }
  };

  // Helper Selectors
  const getProductById = (id) => products.find((p) => p.id === id);
  const getRelatedProducts = (id) => ProductService.getRelatedProducts(id);
  const getCategoryById = (id) => categories.find((c) => c.id === id);
  const getReviewsByProductId = (prodId) =>
    reviews.filter((r) => r.productId === prodId && r.approved);

  return (
    <ProductsContext.Provider
      value={{
        products,
        categories,
        reviews,
        loading,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addReview,
        approveReview,
        deleteReview,
        hideReview,
        getProductById,
        getRelatedProducts,
        getCategoryById,
        getReviewsByProductId,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
};
export default ProductsContext;
