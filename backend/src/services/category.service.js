import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

/**
 * Service: Load categories ordered by display order
 */
export const getCategories = async () => {
  return prisma.category.findMany({
    where: { deletedAt: null },
    orderBy: { displayOrder: "asc" },
  });
};

/**
 * Service: Create new collection category
 */
export const addCategory = async (categoryData) => {
  const { name, description, image, displayOrder } = categoryData;
  let slug = (categoryData.slug || name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const existing = await prisma.category.findUnique({
    where: { slug },
  });

  if (existing) {
    if (existing.deletedAt) {
      // Re-enable category
      return prisma.category.update({
        where: { id: existing.id },
        data: { deletedAt: null, name, description, image, displayOrder: displayOrder || 0 },
      });
    }
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  return prisma.category.create({
    data: {
      name,
      slug,
      description,
      image,
      displayOrder: displayOrder || 0,
    },
  });
};

/**
 * Service: Update collection details
 */
export const updateCategory = async (id, categoryData) => {
  const { name, description, image, displayOrder, status } = categoryData;

  const category = await prisma.category.findFirst({
    where: { id, deletedAt: null },
  });

  if (!category) {
    throw new AppError("Category not found.", 404);
  }

  const data = {
    ...(name && {
      name,
      slug: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
    }),
    description,
    image,
    ...(displayOrder !== undefined && { displayOrder: parseInt(displayOrder) }),
    ...(status && { status }),
  };

  return prisma.category.update({
    where: { id },
    data,
  });
};

/**
 * Service: Soft delete collection (requires checking linked products count first to obey RESTRICT rule)
 */
export const deleteCategory = async (id) => {
  const linkedProducts = await prisma.product.count({
    where: { categoryId: id, deletedAt: null },
  });

  if (linkedProducts > 0) {
    throw new AppError("Cannot delete category containing active products.", 400);
  }

  await prisma.category.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });

  return true;
};

export default {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
};
