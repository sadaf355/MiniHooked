import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/reviews`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const mapReview = (r) => {
  if (!r) return null;
  return {
    id: r.id,
    productId: r.productId,
    userName: r.user?.name || "Anonymous",
    rating: r.rating,
    comment: r.review,
    date: r.createdAt,
    approved: r.status === "APPROVED",
    status: r.status || "PENDING",
    productName: r.product?.name || "Product",
  };
};

export const ReviewService = {
  getReviews: async (params = {}) => {
    try {
      const q = new URLSearchParams();
      if (params.productId) q.append("productId", params.productId);
      if (params.status) q.append("status", params.status);

      const response = await fetch(`${BASE_URL}?${q.toString()}`, {
        headers: getHeaders(),
      });
      const res = await response.json();
      if (res.success) {
        return (res.data.reviews || []).map(mapReview);
      }
      return [];
    } catch (err) {
      console.error("Failed to load reviews:", err);
      return [];
    }
  },

  addReview: async (productId, reviewData) => {
    try {
      const body = {
        productId,
        rating: reviewData.rating || 5,
        review: reviewData.comment || "",
      };

      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      const res = await response.json();
      if (res.success && res.data.review) {
        return mapReview(res.data.review);
      }
      throw new Error(res.message);
    } catch (err) {
      console.error("Failed to submit review:", err);
      throw err;
    }
  },

  approveReview: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}/approve`, {
        method: "PUT",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error(`Failed to approve review ${id}:`, err);
      return { success: false };
    }
  },

  deleteReview: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error(`Failed to delete review ${id}:`, err);
      return { success: false };
    }
  },

  hideReview: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}/hide`, {
        method: "PUT",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error(`Failed to hide review ${id}:`, err);
      return { success: false };
    }
  },
};

export default ReviewService;
