import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/products`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const mapProduct = (p) => {
  if (!p) return null;
  const price = p.variants?.[0]?.price || 0;
  const quantity = p.variants?.[0]?.inventory?.quantity || 0;
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price,
    rating: p.averageRating || null,
    reviewCount: p.reviewCount || 0,
    image: p.images?.find((img) => img.isPrimary)?.imageUrl || p.images?.[0]?.imageUrl || "",
    images: p.images?.map((img) => img.imageUrl) || [],
    category: p.category?.name || "Uncategorized",
    categorySlug: p.category?.slug || "",
    material: p.material || "",
    inStock: quantity > 0,
    quantity,
    isFeatured: p.featured || false,
    featured: p.featured || false,
    isNew: p.newArrival || false,
    isNewArrival: p.newArrival || false,
    newArrival: p.newArrival || false,
    isBestSeller: p.bestSeller || false,
    colors: p.variants ? [...new Set(p.variants.map((v) => v.color))] : [],
    sizes: p.variants ? [...new Set(p.variants.map((v) => v.size))] : [],
    variants: p.variants || [],
  };
};

export const ProductService = {
  getProducts: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append("category", filters.category);
      if (filters.search) params.append("search", filters.search);
      if (filters.sort) params.append("sort", filters.sort);
      params.append("limit", "100");

      const response = await fetch(`${BASE_URL}?${params.toString()}`);
      const res = await response.json();
      if (res.success) {
        return (res.data.products || []).map(mapProduct);
      }
      return [];
    } catch (err) {
      console.error("Failed to load products:", err);
      return [];
    }
  },

  getProductById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`);
      const res = await response.json();
      if (res.success && res.data.product) {
        return mapProduct(res.data.product);
      }
      return null;
    } catch (err) {
      console.error(`Failed to load product ID ${id}:`, err);
      return null;
    }
  },

  getRelatedProducts: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}/related`);
      const res = await response.json();
      if (res.success && res.data.products) {
        return res.data.products.map(mapProduct);
      }
      return [];
    } catch (err) {
      console.error(`Failed to load related products for ${id}:`, err);
      return [];
    }
  },

  addProduct: async (productData) => {
    try {
      const formatted = {
        name: productData.name,
        categoryId: productData.category,
        description: productData.description || "",
        material: productData.materials || productData.material || "",
        featured:
          productData.isFeatured !== undefined
            ? productData.isFeatured
            : productData.featured || false,
        bestSeller:
          productData.isBestSeller !== undefined
            ? productData.isBestSeller
            : productData.bestSeller || false,
        newArrival:
          productData.isNewArrival !== undefined
            ? productData.isNewArrival
            : productData.isNew || productData.newArrival || false,
        images: (Array.isArray(productData.images)
          ? productData.images
          : productData.image
            ? [productData.image]
            : []
        )
          .filter(Boolean)
          .map((url, idx) => ({ imageUrl: url, isPrimary: idx === 0, displayOrder: idx })),
        variants: [
          {
            color: productData.color || "Default",
            size: productData.size || "Standard",
            price: parseFloat(productData.price),
            sku: `PROD-${Date.now()}`,
            quantity: parseInt(
              productData.quantity !== undefined
                ? productData.quantity
                : productData.reviewCount || 10,
            ),
          },
        ],
      };

      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formatted),
      });
      const res = await response.json();
      if (res.success && res.data.product) {
        return mapProduct(res.data.product);
      }
      return null;
    } catch (err) {
      console.error("Failed to add product:", err);
      return null;
    }
  },

  updateProduct: async (id, updatedFields) => {
    try {
      const formatted = {
        name: updatedFields.name,
        categoryId: updatedFields.category || updatedFields.categoryId,
        description: updatedFields.description,
        material: updatedFields.materials || updatedFields.material,
        featured:
          updatedFields.isFeatured !== undefined
            ? updatedFields.isFeatured
            : updatedFields.featured,
        bestSeller:
          updatedFields.isBestSeller !== undefined
            ? updatedFields.isBestSeller
            : updatedFields.bestSeller,
        newArrival:
          updatedFields.isNewArrival !== undefined
            ? updatedFields.isNewArrival
            : updatedFields.isNew !== undefined
              ? updatedFields.isNew
              : updatedFields.newArrival,
        status: updatedFields.status,
        price: updatedFields.price,
        ...(Array.isArray(updatedFields.images)
          ? {
              images: updatedFields.images
                .filter(Boolean)
                .map((url, idx) => ({ imageUrl: url, isPrimary: idx === 0, displayOrder: idx })),
            }
          : updatedFields.image
            ? { image: updatedFields.image }
            : {}),
        ...(updatedFields.color !== undefined ? { color: updatedFields.color } : {}),
        ...(updatedFields.size !== undefined ? { size: updatedFields.size } : {}),
        quantity:
          updatedFields.quantity !== undefined ? updatedFields.quantity : updatedFields.reviewCount,
      };

      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(formatted),
      });
      const res = await response.json();
      if (res.success && res.data.product) {
        return mapProduct(res.data.product);
      }
      return null;
    } catch (err) {
      console.error("Failed to update product:", err);
      return null;
    }
  },

  deleteProduct: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error("Failed to delete product:", err);
      return { success: false };
    }
  },
};

export default ProductService;
