import React, { useState, useMemo, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProducts, useNotification } from "../../hooks";
import { Badge, Button, Modal } from "../../components";
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiCopy, FiEye, FiArrowLeft } from "react-icons/fi";
import { formatPrice } from "../../utils/formatters";
import { cn } from "../../utils/cn";

export const AdminCategoryProductsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, getCategoryById, updateProduct, addProduct, deleteProduct } = useProducts();
  const { showSuccess, showError } = useNotification();

  const category = getCategoryById(id);

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Filter products by category
  const categoryProducts = useMemo(() => {
    if (!category) return [];
    return products.filter((p) => p.categorySlug === category.slug || p.category === category.name);
  }, [products, category]);

  // Statistics
  const stats = useMemo(() => {
    const total = categoryProducts.length;
    const published = categoryProducts.filter(
      (p) => p.variants?.[0]?.product?.status !== "DRAFT" && p.inStock,
    ).length; // Active
    const draft = categoryProducts.filter(
      (p) => p.variants?.[0]?.product?.status === "DRAFT",
    ).length;
    const outOfStock = categoryProducts.filter((p) => !p.inStock).length;
    const totalSales = categoryProducts.reduce((sum, p) => sum + (p.reviewCount * 12 + 10), 0);
    return { total, published, draft, outOfStock, totalSales };
  }, [categoryProducts]);

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    return categoryProducts.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description || "").toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && p.variants?.[0]?.product?.status !== "DRAFT") ||
        (statusFilter === "draft" && p.variants?.[0]?.product?.status === "DRAFT");
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "instock" && p.inStock) ||
        (stockFilter === "outofstock" && !p.inStock);
      return matchesSearch && matchesStatus && matchesStock;
    });
  }, [categoryProducts, search, statusFilter, stockFilter]);

  const sortedProducts = useMemo(() => {
    const arr = [...filteredProducts];
    if (sortBy === "price-low") return arr.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return arr.sort((a, b) => b.price - a.price);
    if (sortBy === "best-selling") return arr.sort((a, b) => b.rating - a.rating);
    return arr; // default newest
  }, [filteredProducts, sortBy]);

  if (!category) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="p-12 text-center border border-light-border bg-bg-warm rounded-3xl shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <p className="text-sm text-light-text-muted italic">Category not found.</p>
          <Link
            to="/admin/categories"
            className="mt-4 inline-flex min-h-11 items-center px-4 text-xs font-bold uppercase text-primary"
          >
            Back to Categories
          </Link>
        </div>
      </div>
    );
  }

  // Handler: Status toggle Published / Draft
  const handleStatusToggle = async (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    const newStatus = p.variants?.[0]?.product?.status === "DRAFT" ? "ACTIVE" : "DRAFT";
    const res = await updateProduct(p.id, { status: newStatus });
    if (res) {
      showSuccess(`Product status changed to ${newStatus === "ACTIVE" ? "Published" : "Draft"}.`);
    }
  };

  // Handler: Featured toggle
  const handleFeaturedToggle = async (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await updateProduct(p.id, { featured: !p.isFeatured });
    if (res) {
      showSuccess(`Product featured state toggled.`);
    }
  };

  // Handler: Copy/Duplicate Product
  const handleCopyProduct = async (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    const payload = {
      name: `${p.name} (Copy)`,
      category: category.id,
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
      showSuccess(`Copied "${p.name}" successfully!`);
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
      showSuccess(`Product deleted.`);
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-10 space-y-8 text-left">
      {/* Title Header with action buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6 dark:border-dark-border">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/categories"
            aria-label="Back to categories"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-light-border dark:border-dark-border hover:bg-bg-soft text-light-text-muted hover:text-light-text-main cursor-pointer"
          >
            <FiArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-serif font-semibold text-light-text-main flex flex-wrap items-center gap-2">
              {category.name} <Badge variant="success">Active</Badge>
            </h1>
            <p className="text-xs text-light-text-muted font-medium mt-1">
              Manage all handmade products in this category.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a href={`/category/${category.slug}`} target="_blank" rel="noreferrer">
            <Button
              variant="outline"
              iconLeft={<FiEye />}
              className="rounded-full text-xs font-bold uppercase tracking-wider px-5"
            >
              View on Store
            </Button>
          </a>
          <Link to={`/admin/products/add?categoryId=${category.slug || category.id}`}>
            <Button
              variant="primary"
              iconLeft={<FiPlus />}
              className="text-xs font-bold uppercase tracking-wider rounded-full px-6 shadow-xs"
            >
              Add New Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
        <div className="p-4 border border-light-border bg-bg-warm rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[11px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Products
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.total}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">
            All category pieces
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-warm rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[11px] text-light-text-muted font-bold uppercase tracking-wider">
            Published
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.published}
          </span>
          <span className="text-xs text-accent block mt-0.5 font-semibold">
            Visible on store
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-warm rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[11px] text-light-text-muted font-bold uppercase tracking-wider">
            Draft
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.draft}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">Not published</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-warm rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[11px] text-light-text-muted font-bold uppercase tracking-wider">
            Out of Stock
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.outOfStock}
          </span>
          <span className="text-xs text-primary block mt-0.5 font-semibold">Not available</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-warm rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[11px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Sales
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.totalSales}
          </span>
          <span className="text-xs text-accent block mt-0.5 font-semibold">
            From this category
          </span>
        </div>
      </div>

      {/* Control row: search and select options */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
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
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border dark:border-dark-border bg-bg-warm dark:bg-dark-surface text-light-text-main focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-wrap gap-2.5 items-center justify-start sm:justify-end w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="min-h-11 text-base md:text-xs bg-bg-warm dark:bg-dark-surface text-light-text-main border border-light-border dark:border-dark-border rounded-full py-2 px-3.5 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Status: All</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            aria-label="Filter by stock"
            className="min-h-11 text-base md:text-xs bg-bg-warm dark:bg-dark-surface text-light-text-main border border-light-border dark:border-dark-border rounded-full py-2 px-3.5 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Stock: All</option>
            <option value="instock">In Stock</option>
            <option value="outofstock">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="min-h-11 text-base md:text-xs bg-bg-warm dark:bg-dark-surface text-light-text-main border border-light-border dark:border-dark-border rounded-full py-2 px-3.5 focus:outline-none focus:ring-2 focus:ring-primary"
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
        <div className="p-12 text-center border border-light-border bg-bg-warm rounded-3xl shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <p className="text-sm text-light-text-muted italic">
            No products found inside this collection.
          </p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[760px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/40 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Featured</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/60 dark:divide-dark-border text-light-text-muted">
              {sortedProducts.map((p) => {
                const isDraft = p.variants?.[0]?.product?.status === "DRAFT";
                const stockVal = p.quantity || 10;

                return (
                  <tr key={p.id} className="hover:bg-bg-soft/30 dark:hover:bg-dark-bg/30 transition-colors">
                    {/* Product cell details */}
                    <td className="p-4 pl-6 flex items-center gap-3">
                      <img
                        src={p.image || p.images?.[0]}
                        alt=""
                        className="w-10 h-10 shrink-0 object-cover rounded-xl border border-light-border dark:border-dark-border bg-bg-soft"
                      />
                      <div className="text-left leading-tight">
                        <strong className="text-sm font-serif text-light-text-main block">
                          {p.name}
                        </strong>
                        <span className="text-xs text-light-text-muted mt-0.5 block">
                          {category.name}
                        </span>
                      </div>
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
                            "text-[11px] font-bold uppercase tracking-wider mt-0.5",
                            p.inStock ? "text-accent" : "text-primary",
                          )}
                        >
                          {p.inStock ? "In Stock" : "Out of Stock"}
                        </span>
                      </div>
                    </td>

                    {/* Status Publish switch */}
                    <td className="p-4">
                      <button
                        onClick={(e) => handleStatusToggle(e, p)}
                        className={cn(
                          "min-h-11 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider border cursor-pointer select-none",
                          isDraft
                            ? "bg-primary/15 text-primary border-primary/30 hover:bg-primary/25"
                            : "bg-blush-soft text-walnut border-cherry/25 hover:bg-blush/70 dark:bg-dark-bg dark:text-[#f5ebdd]",
                        )}
                      >
                        {isDraft ? "Draft" : "Published"}
                      </button>
                    </td>

                    {/* Featured toggle star */}
                    <td className="p-4 text-center">
                      <button
                        onClick={(e) => handleFeaturedToggle(e, p)}
                        aria-label={p.isFeatured ? "Unmark featured" : "Mark featured"}
                        className={cn(
                          "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border cursor-pointer transition-colors",
                          p.isFeatured
                            ? "text-primary bg-blush border-primary/30"
                            : "text-light-text-muted border-light-border dark:border-dark-border bg-bg-warm dark:bg-dark-surface",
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
                          className="inline-flex min-h-11 min-w-11 items-center justify-center text-light-text-muted hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
                          title="Edit product"
                          aria-label="Edit product"
                        >
                          <FiEdit size={16} />
                        </Link>
                        <button
                          onClick={(e) => handleCopyProduct(e, p)}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center text-light-text-muted hover:text-accent hover:bg-accent/10 rounded-full transition-colors cursor-pointer"
                          title="Duplicate product"
                          aria-label="Duplicate product"
                        >
                          <FiCopy size={16} />
                        </button>
                        <button
                          onClick={(e) => handleDeleteClick(e, p)}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center text-light-text-muted hover:text-primary hover:bg-primary/10 rounded-full transition-colors cursor-pointer"
                          title="Delete product"
                          aria-label="Delete product"
                        >
                          <FiTrash2 size={16} />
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
            Are you sure you want to delete <strong>{productToDelete?.name}</strong>? This will
            remove the item permanently from store registries.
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
              variant="danger"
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

export default AdminCategoryProductsPage;
