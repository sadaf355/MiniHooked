import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/categories`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const CategoryService = {
  getCategories: async () => {
    try {
      const response = await fetch(BASE_URL);
      const res = await response.json();
      if (res.success) {
        return res.data.categories || [];
      }
      return [];
    } catch (err) {
      console.error("Failed to load categories:", err);
      return [];
    }
  },

  addCategory: async (categoryData) => {
    try {
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(categoryData),
      });
      const res = await response.json();
      if (res.success) {
        return res.data.category;
      }
      return null;
    } catch (err) {
      console.error("Failed to add category:", err);
      return null;
    }
  },

  updateCategory: async (id, updatedFields) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(updatedFields),
      });
      const res = await response.json();
      if (res.success) {
        return res.data.category;
      }
      return null;
    } catch (err) {
      console.error("Failed to update category:", err);
      return null;
    }
  },

  deleteCategory: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error("Failed to delete category:", err);
      return { success: false };
    }
  },
};

export default CategoryService;
