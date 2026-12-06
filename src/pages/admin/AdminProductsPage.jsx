import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProducts, useNotification } from "../../hooks";
import { Badge, Button, Modal } from "../../components";
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiCopy, FiEye } from "react-icons/fi";
import { formatPrice } from "../../utils/formatters";
import { cn } from "../../utils/cn";

export const AdminProductsPage = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useProducts();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  // Search/Filters states
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // Stats calculation
  const totalProducts = products.length;
  const publishedProducts = products.filter(
    (p) => p.variants?.[0]?.product?.status !== "DRAFT" && p.inStock,
  ).length;
  const draftProducts = products.filter((p) => p.variants?.[0]?.product?.status === "DRAFT").length;
  const outOfStockProducts = products.filter((p) => !p.inStock).length;
  const totalSalesVal = products.reduce((sum, p) => sum + p.price * (p.reviewCount * 2 + 10), 0);

  // Status toggle
  const handleStatusToggle = async (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    const newStatus = p.variants?.[0]?.product?.status === "DRAFT" ? "ACTIVE" : "DRAFT";
    const res = await updateProduct(p.id, { status: newStatus });
    if (res) {
      showSuccess(`Status updated to ${newStatus === "ACTIVE" ? "Published" : "Draft"}.`);
    }
  };

  // Featured toggle
  const handleFeaturedToggle = async (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await updateProduct(p.id, { featured: !p.isFeatured });
    if (res) {
      showSuccess("Product featured state updated.");
    }
  };

  // Duplicate product
  const handleCopyProduct = async (e, p) => {
    e.preventDefault();
    e.stopPropagation();

    // Find category ID matching name or use slug
    const catMatch = categories.find((c) => c.name === p.category);
    const catId = catMatch?.id || categories[0]?.id || "";

    const payload = {
      name: `${p.name} (Copy)`,
      category: catId,
      price: p.price,
      description: p.description,
      materials: p.material,
      dimensions: p.sizes?.[0] || '8" H x 6" W',
      image: p.images?.[0] || p.image,
      inStock: p.inStock,
      isFeatured: false,
      reviewCount: p.quantity || 10,
    };

    const newProd = await addProduct(payload);
    if (newProd) {
      showSuccess(`Duplicated "${p.name}" successfully!`);
    }
  };

  const handleDeleteClick = (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    setProductToDelete(p);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      await deleteProduct(productToDelete.id);
      showSuccess("Product deleted successfully.");
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  // Filtering
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description || "").toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" ||
        p.categorySlug === categoryFilter ||
        p.category === categories.find((c) => c.slug === categoryFilter)?.name;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && p.variants?.[0]?.product?.status !== "DRAFT") ||
        (statusFilter === "draft" && p.variants?.[0]?.product?.status === "DRAFT");

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "instock" && p.inStock && (p.quantity || 10) > 5) ||
        (stockFilter === "lowstock" && p.inStock && (p.quantity || 10) <= 5) ||
        (stockFilter === "outofstock" && !p.inStock);

      return matchesSearch && matchesCategory && matchesStatus && matchesStock;
    });
  }, [products, search, categoryFilter, statusFilter, stockFilter, categories]);

  const sortedProducts = useMemo(() => {
    const arr = [...filteredProducts];
    if (sortBy === "price-low") return arr.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return arr.sort((a, b) => b.price - a.price);
    if (sortBy === "best-selling") return arr.sort((a, b) => b.rating - a.rating);
    return arr; // default newest
  }, [filteredProducts, sortBy]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 space-y-8 text-left min-w-0">
      {/* Title Header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Products
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            View, manage and organize all products in your store.
          </p>
        </div>
        <Button
          variant="primary"
          iconLeft={<FiPlus />}
          onClick={() => navigate("/admin/products/add")}
          className="min-h-11 bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full px-6 shadow-xs cursor-pointer whitespace-nowrap"
        >
          Add New Product
        </Button>
      </div>

      {/* 5 Stats Cards strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Products
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {totalProducts}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">All products</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Published
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {publishedProducts}
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] block mt-0.5 font-semibold">
            Visible on store
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Draft
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {draftProducts}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">Not published</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Out of Stock
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {outOfStockProducts}
          </span>
          <span className="text-xs text-primary dark:text-blush block mt-0.5 font-semibold">Not available</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Sales
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {formatPrice(totalSalesVal)}
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] block mt-0.5 font-semibold">
            From all products
          </span>
        </div>
      </div>

      {/* Control row: search and filter options */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-muted"
            size={14}
          />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted focus:outline-none focus:ring-1 focus:ring-primary dark:bg-dark-surface dark:border-dark-border"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by publish status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <select
            aria-label="Filter by stock status"
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">Stock: All</option>
            <option value="instock">In Stock</option>
            <option value="lowstock">Low Stock</option>
            <option value="outofstock">Out of Stock</option>
          </select>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="best-selling">Rating: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main product listings table */}
      {sortedProducts.length === 0 ? (
        <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
          <p className="text-sm text-light-text-muted italic">
            No products found inside your catalog.
          </p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[820px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Featured</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {sortedProducts.map((p) => {
                const isDraft = p.variants?.[0]?.product?.status === "DRAFT";
                const stockVal = p.quantity || 10;

                return (
                  <tr key={p.id} className="hover:bg-bg-soft/5 transition-colors">
                    {/* Product cell details */}
                    <td className="p-4 pl-6 flex items-center gap-3">
                      <img
                        src={p.image || p.images?.[0]}
                        alt=""
                        className="w-10 h-10 object-cover rounded-xl border bg-bg-soft"
                      />
                      <div className="text-left leading-tight">
                        <strong className="text-sm font-serif text-light-text-main block">
                          {p.name}
                        </strong>
                        <span className="text-[9px] text-light-text-muted mt-0.5 block truncate max-w-[8rem]">
                          {p.description}
                        </span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-blush text-primary dark:bg-dark-bg dark:text-blush rounded-full font-bold text-[10px] uppercase tracking-wide">
                        {p.category}
                      </span>
                    </td>

                    {/* SKU code */}
                    <td className="p-4 font-mono font-bold text-light-text-main uppercase">
                      {p.variants?.[0]?.sku || `PLU-${p.id.slice(0, 3)}`}
                    </td>

                    {/* Price */}
                    <td className="p-4 font-serif font-semibold text-light-text-main text-sm">
                      {formatPrice(p.price)}
                    </td>

                    {/* Stock counter */}
                    <td className="p-4">
                      <div className="flex flex-col text-left leading-tight">
                        <span className="font-bold text-light-text-main">{stockVal}</span>
                        <span
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-wider mt-0.5",
                            stockVal === 0
                              ? "text-cherry dark:text-[#f27a8b]"
                              : stockVal <= 5
                                ? "text-walnut dark:text-oat"
                                : "text-cherry-deep dark:text-[#f5ebdd]",
                          )}
                        >
                          {stockVal === 0
                            ? "Out of Stock"
                            : stockVal <= 5
                              ? "Low Stock"
                              : "In Stock"}
                        </span>
                      </div>
                    </td>

                    {/* Status Publish switch */}
                    <td className="p-4">
                      <button
                        onClick={(e) => handleStatusToggle(e, p)}
                        className={cn(
                          "min-h-11 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border cursor-pointer select-none",
                          isDraft
                            ? "bg-blush text-walnut border-walnut/20 dark:bg-dark-bg dark:text-blush"
                            : "bg-blush-soft text-cherry-deep border-cherry/25 dark:bg-dark-bg dark:text-[#f5ebdd]",
                        )}
                      >
                        {isDraft ? "Draft" : "Published"}
                      </button>
                    </td>

                    {/* Featured toggle star */}
                    <td className="p-4 text-center">
                      <button
                        onClick={(e) => handleFeaturedToggle(e, p)}
                        aria-label="Toggle featured product"
                        className={cn(
                          "min-w-11 min-h-11 inline-flex items-center justify-center rounded-full border cursor-pointer transition-colors",
                          p.isFeatured
                            ? "text-cherry-deep bg-blush-soft border-cherry/30 dark:bg-dark-bg dark:text-[#f27a8b]"
                            : "text-light-text-muted border-light-border bg-bg-warm dark:bg-dark-bg dark:border-dark-border",
                        )}
                      >
                        ★
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right">
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/admin/products/edit/${p.id}`}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/40 rounded-full transition-colors"
                          title="Edit product"
                          aria-label="Edit product"
                        >
                          <FiEdit size={15} />
                        </Link>
                        <button
                          onClick={(e) => handleCopyProduct(e, p)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/40 rounded-full transition-colors cursor-pointer"
                          title="Duplicate product"
                          aria-label="Duplicate product"
                        >
                          <FiCopy size={15} />
                        </button>
                        <button
                          onClick={(e) => handleDeleteClick(e, p)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/40 rounded-full transition-colors cursor-pointer"
                          title="Delete product"
                          aria-label="Delete product"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Discard Product?"
        size="sm"
      >
        <div className="space-y-4 text-left">
          <p className="text-xs text-light-text-muted leading-relaxed">
            Are you sure you want to delete **{productToDelete?.name}**? This will remove the item
            permanently from store registries.
          </p>
          <div className="flex justify-end gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="rounded-full"
              onClick={handleConfirmDelete}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminProductsPage;
