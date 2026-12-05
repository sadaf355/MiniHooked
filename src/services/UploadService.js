import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/uploads`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const UploadService = {
  /**
   * Uploads one or more image files (File objects, e.g. from an <input type="file">)
   * and returns [{ imageUrl, publicId }, ...] on success, or throws with a readable message.
   */
  uploadPaymentProof: async (file) => {
    const formData = new FormData();
    formData.append("images", file);
    const response = await fetch(`${BASE_URL}/payment-proof`, {
      method: "POST",
      headers: getHeaders(),
      body: formData,
    });
    const res = await response.json();
    if (!response.ok || !res.success)
      throw new Error(res.message || "Payment screenshot upload failed.");
    return res.data.imageUrl;
  },
  uploadImages: async (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("images", file));

    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: getHeaders(), // do NOT set Content-Type, browser sets multipart boundary
      body: formData,
    });

    const res = await response.json();
    if (!response.ok || !res.success) {
      throw new Error(res.message || "Image upload failed.");
    }
    return res.data.images;
  },
};

export default UploadService;
