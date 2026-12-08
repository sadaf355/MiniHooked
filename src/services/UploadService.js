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
  uploadCustomOrderImage: (file, onProgress) =>
    new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("image", file, file?.name || "reference.jpg");

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE}/custom-orders/upload-image`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        let res = null;
        try {
          res = JSON.parse(xhr.responseText);
        } catch {
          res = null;
        }
        if (xhr.status >= 200 && xhr.status < 300 && res?.success && res?.data?.url) {
          resolve(res.data.url);
        } else {
          reject(new Error(res?.message || "Reference photo upload failed."));
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error while uploading image. Please try again."));
      };

      xhr.send(formData);
    }),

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
