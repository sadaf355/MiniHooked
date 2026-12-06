import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

/**
 * Service: Retrieve products catalog (supports page, sort, filter, and keywords search)
 */
export const getProducts = async (filters = {}) => {
  const {
    page = 1,
    limit = 100,
    search,
    category,
    minPrice,
    maxPrice,
    color,
    size,
    featured,
    bestSeller,
    newArrival,
    availability,
    sort = "newest",
  } = filters;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  // Build filter query object
  const where = {
    deletedAt: null, // Exclude soft deleted items
  };

  // 1. Category filter
  if (category) {
    const isUuid =
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
        category,
      );
    if (isUuid) {
      where.categoryId = category;
    } else {
      where.category = { slug: category };
    }
  }

  // 2. Featured/Bestseller/NewArrival filters
  if (featured !== undefined) {
    where.featured = featured === "true" || featured === true;
  }
  if (bestSeller !== undefined) {
    where.bestSeller = bestSeller === "true" || bestSeller === true;
  }
  if (newArrival !== undefined) {
    where.newArrival = newArrival === "true" || newArrival === true;
  }

  // 3. Price range filtering
  if (minPrice || maxPrice) {
    where.variants = {
      some: {
        price: {
          ...(minPrice && { gte: parseFloat(minPrice) }),
          ...(maxPrice && { lte: parseFloat(maxPrice) }),
        },
      },
    };
  }

  // 4. Color / Size variant filters
  if (color || size) {
    if (!where.variants) where.variants = { some: {} };
    if (color) where.variants.some.color = { equals: color, mode: "insensitive" };
    if (size) where.variants.some.size = { equals: size, mode: "insensitive" };
  }

  // 5. Search keywords matching (Name, Material, Category name, or searchKeywords array)
  if (search) {
    const searchLower = search.toLowerCase();
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { material: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { searchKeywords: { hasSome: [searchLower] } },
    ];
  }

  // 6. Availability filter (Determined via variant inventory quantity > 0)
  if (availability === "in_stock") {
    where.variants = {
      ...where.variants,
      some: {
        ...where.variants?.some,
        inventory: {
          quantity: { gt: 0 },
        },
      },
    };
  } else if (availability === "out_of_stock") {
    where.variants = {
      ...where.variants,
      every: {
        inventory: {
          quantity: 0,
        },
      },
    };
  }

  // 7. Sort configurations mapping
  let orderBy = { createdAt: "desc" };
  if (sort === "oldest") {
    orderBy = { createdAt: "asc" };
  } else if (sort === "price_low") {
    orderBy = { price: "asc" };
  } else if (sort === "price_high") {
    orderBy = { price: "desc" };
  }

  // Query database
  const [total, products] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take,
      orderBy: sort.startsWith("price") ? undefined : orderBy,
      include: {
        category: true,
        images: {
          orderBy: { displayOrder: "asc" },
        },
        variants: {
          include: {
            inventory: true,
          },
        },
      },
    }),
  ]);

  // Sort by price in JS if needed
  let sortedProducts = products;
  if (sort === "price_low" || sort === "price_high") {
    sortedProducts = products.sort((a, b) => {
      const aPrice = a.variants[0]?.price || 0;
      const bPrice = b.variants[0]?.price || 0;
      return sort === "price_low" ? aPrice - bPrice : bPrice - aPrice;
    });
  }

  // Attach real rating aggregates from APPROVED reviews only - never fabricated
  const productIds = sortedProducts.map((p) => p.id);
  const ratingAggregates =
    productIds.length > 0
      ? await prisma.review.groupBy({
          by: ["productId"],
          where: { productId: { in: productIds }, status: "APPROVED", deletedAt: null },
          _avg: { rating: true },
          _count: { rating: true },
        })
      : [];
  const aggregateMap = Object.fromEntries(
    ratingAggregates.map((a) => [
      a.productId,
      { averageRating: a._avg.rating, reviewCount: a._count.rating },
    ]),
  );
  sortedProducts = sortedProducts.map((p) => ({
    ...p,
    averageRating: aggregateMap[p.id]?.averageRating || null,
    reviewCount: aggregateMap[p.id]?.reviewCount || 0,
  }));

  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / limit),
    products: sortedProducts,
  };
};

/**
 * Service: Load product details by ID
 */
export const getProductById = async (id) => {
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
      variants: {
        include: {
          inventory: true,
        },
      },
      reviews: {
        where: { status: "APPROVED", deletedAt: null },
        include: {
          user: {
            select: { id: true, name: true, profileImage: true },
          },
        },
      },
    },
  });

  if (!product) {
    throw new AppError("Product not found.", 404);
  }

  // Real rating aggregate from approved reviews only - never fabricated
  const reviewCount = product.reviews.length;
  const averageRating =
    reviewCount > 0 ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : null;

  return { ...product, averageRating, reviewCount };
};

/**
 * Service: Create new product and its inventory variants
 */
export const addProduct = async (productData) => {
  const {
    name,
    categoryId,
    description,
    material,
    featured,
    bestSeller,
    newArrival,
    variants,
    images,
  } = productData;

  let slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const product = await prisma.$transaction(async (tx) => {
    // Unique slug check
    const existingSlug = await tx.product.findFirst({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    // 1. Create Product
    const newProduct = await tx.product.create({
      data: {
        name,
        slug,
        categoryId,
        description: description || "",
        material: material || "",
        featured: featured || false,
        bestSeller: bestSeller || false,
        newArrival: newArrival || false,
        searchKeywords: Array.from(
          new Set([...name.toLowerCase().split(/\s+/), (material || "").toLowerCase()]),
        ).filter(Boolean),
      },
    });

    // 2. Create Images
    if (images && images.length > 0) {
      let idx = 0;
      for (const img of images) {
        const url = typeof img === "string" ? img : img?.imageUrl;
        if (url) {
          await tx.productImage.create({
            data: {
              productId: newProduct.id,
              imageUrl: url,
              altText: typeof img === "object" && img.altText ? img.altText : name,
              displayOrder:
                typeof img === "object" && img.displayOrder !== undefined ? img.displayOrder : idx,
              isPrimary:
                typeof img === "object" && img.isPrimary !== undefined ? img.isPrimary : idx === 0,
            },
          });
          idx++;
        }
      }
    }

    // 3. Create Variants & Inventories
    const variantsList =
      variants && variants.length > 0
        ? variants
        : [
            {
              color: (productData.colors && productData.colors[0]) || "Default",
              size: (productData.sizes && productData.sizes[0]) || "Standard",
              price: parseFloat(productData.price || 0),
              quantity: parseInt(productData.quantity) || 10,
            },
          ];

    for (const v of variantsList) {
      const skuVal = v.sku || `SKU-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const newVar = await tx.productVariant.create({
        data: {
          productId: newProduct.id,
          color: v.color || "Default",
          size: v.size || "Standard",
          price: parseFloat(v.price || 0),
          sku: skuVal,
          barcode: v.barcode || null,
          weight: v.weight ? parseFloat(v.weight) : null,
          length: v.length ? parseFloat(v.length) : null,
          width: v.width ? parseFloat(v.width) : null,
          height: v.height ? parseFloat(v.height) : null,
        },
      });

      // Initialize Inventory
      await tx.inventory.create({
        data: {
          variantId: newVar.id,
          quantity: parseInt(v.quantity) || 10,
          reservedQuantity: 0,
          lowStockThreshold: parseInt(v.lowStockThreshold) || 5,
        },
      });
    }

    return newProduct;
  });

  return getProductById(product.id);
};

/**
 * Service: Update product properties
 */
export const updateProduct = async (id, productData) => {
  const {
    name,
    categoryId,
    description,
    material,
    featured,
    bestSeller,
    newArrival,
    status,
    price,
    image,
    images,
    quantity,
    color,
    size,
  } = productData;

  const product = await getProductById(id);

  await prisma.$transaction(async (tx) => {
    let slug;
    if (name && name !== product.name) {
      slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const existingSlug = await tx.product.findFirst({ where: { slug, id: { not: id } } });
      if (existingSlug) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const isFeaturedVal = featured !== undefined ? featured : productData.isFeatured;
    const isNewArrivalVal =
      newArrival !== undefined
        ? newArrival
        : productData.isNewArrival !== undefined
          ? productData.isNewArrival
          : productData.isNew;
    const isBestSellerVal = bestSeller !== undefined ? bestSeller : productData.isBestSeller;

    const data = {
      ...(name && { name, slug }),
      ...(categoryId && { categoryId }),
      ...(description !== undefined && { description }),
      ...(material !== undefined && { material }),
      ...(isFeaturedVal !== undefined && { featured: Boolean(isFeaturedVal) }),
      ...(isBestSellerVal !== undefined && { bestSeller: Boolean(isBestSellerVal) }),
      ...(isNewArrivalVal !== undefined && { newArrival: Boolean(isNewArrivalVal) }),
      ...(status && { status }),
    };

    if (name || material) {
      const keywordsSet = new Set([
        ...(name || product.name).toLowerCase().split(/\s+/),
        (material || product.material || "").toLowerCase(),
      ]);
      data.searchKeywords = Array.from(keywordsSet).filter(Boolean);
    }

    await tx.product.update({
      where: { id },
      data,
    });

    // Update Primary Variant Price, Option & Inventory Quantity if passed
    if (
      price !== undefined ||
      quantity !== undefined ||
      color !== undefined ||
      size !== undefined
    ) {
      const firstVariant = product.variants[0];
      if (firstVariant) {
        const variantData = {
          ...(price !== undefined && { price: parseFloat(price) }),
          ...(color !== undefined && color !== "" && { color }),
          ...(size !== undefined && size !== "" && { size }),
        };
        if (Object.keys(variantData).length > 0) {
          await tx.productVariant.update({
            where: { id: firstVariant.id },
            data: variantData,
          });
        }
        if (quantity !== undefined && firstVariant.inventory) {
          await tx.inventory.update({
            where: { variantId: firstVariant.id },
            data: { quantity: parseInt(quantity) },
          });
        }
      }
    }

    // Update Images gallery if array passed, else fall back to single primary image
    if (Array.isArray(images)) {
      const normalized = images
        .map((img, idx) => {
          const url = typeof img === "string" ? img.trim() : img?.imageUrl?.trim();
          if (!url) return null;
          return {
            productId: id,
            imageUrl: url,
            altText: typeof img === "object" && img.altText ? img.altText : name || product.name,
            isPrimary:
              typeof img === "object" && img.isPrimary !== undefined ? img.isPrimary : idx === 0,
            displayOrder:
              typeof img === "object" && img.displayOrder !== undefined ? img.displayOrder : idx,
          };
        })
        .filter(Boolean);

      await tx.productImage.deleteMany({ where: { productId: id } });
      if (normalized.length > 0) {
        await tx.productImage.createMany({ data: normalized });
      }
    } else if (image) {
      const primaryImg = product.images.find((i) => i.isPrimary) || product.images[0];
      if (primaryImg) {
        await tx.productImage.update({
          where: { id: primaryImg.id },
          data: { imageUrl: image },
        });
      } else {
        await tx.productImage.create({
          data: {
            productId: id,
            imageUrl: image,
            isPrimary: true,
            displayOrder: 0,
          },
        });
      }
    }
  });

  return getProductById(id);
};

/**
 * Service: Soft delete product
 */
export const deleteProduct = async (id) => {
  await getProductById(id);
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });
  return true;
};

/**
 * Service: Load related products in the same category
 */
export const getRelatedProducts = async (productId) => {
  const product = await getProductById(productId);
  return prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: productId },
      deletedAt: null,
      status: "ACTIVE",
    },
    take: 4,
    include: {
      images: { where: { isPrimary: true } },
      variants: true,
    },
  });
};

export default {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  getRelatedProducts,
};
