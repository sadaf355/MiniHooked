import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProducts, useNotification } from "../../hooks";
import { Badge, Button, Modal } from "../../components";
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiFolder, FiFolderPlus } from "react-icons/fi";
import { cn } from "../../utils/cn";

const CATEGORY_ICONS = {
  plushies: "🧸",
  flowers: "🌸",
  bouquets: "💐",
  keychains: "🔑",
  bags: "👜",
  "custom-orders": "💖",
};

export const AdminCategoriesPage = () => {
  const { categories, products, deleteCategory } = useProducts();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  // Search & Filters states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Pre-calculate products counts
  const categoryCounts = useMemo(() => {
    const counts = {};
    categories.forEach((cat) => {
      counts[cat.slug || cat.id] = products.filter(
        (p) => p.categorySlug === cat.slug || p.category === cat.name,
      ).length;
    });
    return counts;
  }, [categories, products]);

  const handleDeleteClick = (e, cat) => {
    e.preventDefault();
    e.stopPropagation();
    setCategoryToDelete(cat);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (categoryToDelete) {
      const count = categoryCounts[categoryToDelete.slug || categoryToDelete.id] || 0;
      if (count > 0) {
        showError(`Cannot delete category! It contains ${count} active products.`);
        setIsDeleteModalOpen(false);
        return;
      }
      deleteCategory(categoryToDelete.id);
      showSuccess(`Category "${categoryToDelete.name}" deleted successfully.`);
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  // Filter logic
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch =
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cat.description || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && cat.status !== "INACTIVE") ||
        (statusFilter === "inactive" && cat.status === "INACTIVE");
      return matchesSearch && matchesStatus;
    });
  }, [categories, searchQuery, statusFilter]);

  const totalProducts = products.length;
  const activeCategories = categories.filter((c) => c.status !== "INACTIVE").length;
  const inactiveCategories = categories.filter((c) => c.status === "INACTIVE").length;

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-8 py-10 space-y-8 text-left bg-bg-warm/10">
      {/* Page Title & Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Categories <span className="text-primary text-2xl">❤️</span>
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            Organize your products into beautiful collections.
          </p>
        </div>
        <Button
          variant="primary"
          iconLeft={<FiFolderPlus />}
          onClick={() => navigate("/admin/categories/add")}
          className="bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full py-2.5 px-6 shadow-xs cursor-pointer"
        >
          Add Category
        </Button>
      </div>

      {/* 4 Stats Cards strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 border border-light-border bg-bg-soft/60 rounded-3xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex items-center gap-4">
          <div className="p-3 bg-blush text-primary dark:bg-dark-bg dark:text-blush rounded-2xl shrink-0">
            <FiFolder size={18} />
          </div>
          <div>
            <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider block">
              Total Categories
            </span>
            <span className="text-xl font-bold text-light-text-main font-serif">
              {categories.length}
            </span>
            <span className="text-xs text-cherry dark:text-[#f27a8b] font-bold block mt-0.5">
              Active collections
            </span>
          </div>
        </div>

        <div className="p-5 border border-light-border bg-bg-soft/60 rounded-3xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex items-center gap-4">
          <div className="p-3 bg-blush-soft text-cherry-deep dark:bg-dark-bg dark:text-[#f27a8b] rounded-2xl shrink-0">
            <FiFolder size={18} />
          </div>
          <div>
            <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider block">
              Total Products
            </span>
            <span className="text-xl font-bold text-light-text-main font-serif">
              {totalProducts}
            </span>
            <span className="text-xs text-cherry dark:text-[#f27a8b] font-bold block mt-0.5">
              Across all categories
            </span>
          </div>
        </div>

        <div className="p-5 border border-light-border bg-bg-soft/60 rounded-3xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex items-center gap-4">
          <div className="p-3 bg-oat text-walnut dark:bg-dark-bg dark:text-oat rounded-2xl shrink-0">
            <FiFolder size={18} />
          </div>
          <div>
            <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider block">
              Visible Categories
            </span>
            <span className="text-xl font-bold text-light-text-main font-serif">
              {activeCategories}
            </span>
            <span className="text-xs text-cherry dark:text-[#f27a8b] font-bold block mt-0.5">
              Displayed on store
            </span>
          </div>
        </div>

        <div className="p-5 border border-light-border bg-bg-soft/60 rounded-3xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex items-center gap-4">
          <div className="p-3 bg-blush text-walnut dark:bg-dark-bg dark:text-blush rounded-2xl shrink-0">
            <FiFolder size={18} />
          </div>
          <div>
            <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider block">
              Hidden Categories
            </span>
            <span className="text-xl font-bold text-light-text-main font-serif">
              {inactiveCategories}
            </span>
            <span className="text-xs text-light-text-muted font-bold block mt-0.5">
              Not visible on store
            </span>
          </div>
        </div>
      </div>

      {/* Control bar: Search and Status select filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-muted"
            size={14}
          />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary dark:bg-dark-surface dark:border-dark-border"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-bold uppercase tracking-wider text-light-text-muted">
            Status:
          </span>
          <select
            aria-label="Filter categories by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Main Categories list Table */}
      {filteredCategories.length === 0 ? (
        <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
          <p className="text-sm text-light-text-muted italic">
            No categories found matching filters.
          </p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[700px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Category</th>
                <th className="p-4">Description</th>
                <th className="p-4">Products</th>
                <th className="p-4">Status</th>
                <th className="p-4">Display Order</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {filteredCategories.map((cat, idx) => {
                const count = categoryCounts[cat.slug || cat.id] || 0;
                const icon = CATEGORY_ICONS[cat.slug] || "✨";
                const isInactive = cat.status === "INACTIVE";

                return (
                  <tr
                    key={cat.id}
                    onClick={() => navigate(`/admin/categories/${cat.slug || cat.id}`)}
                    className="hover:bg-bg-soft/5 transition-colors cursor-pointer"
                  >
                    {/* Category Title + Image */}
                    <td className="p-4 pl-6 flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border bg-bg-soft">
                        <img src={cat.image} alt="" className="w-full h-full object-cover" />
                        <span className="absolute top-0.5 left-0.5 bg-bg-warm/90 dark:bg-dark-bg/90 text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center select-none shadow-xs">
                          {icon}
                        </span>
                      </div>
                      <div className="text-left leading-tight">
                        <strong className="text-sm font-serif text-light-text-main block group-hover:text-primary">
                          {cat.name}
                        </strong>
                        <span className="text-[9px] font-mono text-light-text-muted mt-0.5 block">
                          slug: {cat.slug}
                        </span>
                      </div>
                    </td>

                    {/* Description */}
                    <td className="p-4 max-w-sm truncate leading-relaxed">
                      {cat.description || "No description provided."}
                    </td>

                    {/* Products count */}
                    <td className="p-4 font-semibold text-light-text-main text-sm">{count}</td>

                    {/* Status badge */}
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                          isInactive
                            ? "bg-blush text-primary border-primary/20 dark:bg-dark-bg dark:text-blush"
                            : "bg-blush-soft text-walnut border-cherry/20 dark:bg-dark-bg dark:text-[#f5ebdd]",
                        )}
                      >
                        {isInactive ? "Inactive" : "Active"}
                      </span>
                    </td>

                    {/* Display order drag look */}
                    <td className="p-4 font-mono font-bold text-light-text-main">
                      <span className="flex items-center gap-1.5">
                        <span className="text-light-text-muted/40 cursor-grab">⋮⋮</span>
                        {cat.displayOrder || idx + 1}
                      </span>
                    </td>

                    {/* Edit / Delete actions */}
                    <td className="p-4 pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/admin/products/add?categoryId=${cat.slug || cat.id}`}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/40 rounded-full transition-colors"
                          title="Add product under category"
                          aria-label="Add product under category"
                        >
                          <FiPlus size={16} />
                        </Link>
                        <button
                          onClick={(e) => handleDeleteClick(e, cat)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/40 rounded-full transition-colors cursor-pointer"
                          title="Delete category"
                          aria-label="Delete category"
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

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Category?"
        size="sm"
      >
        <div className="space-y-4 text-left">
          <p className="text-xs text-light-text-muted leading-relaxed">
            Are you sure you want to delete category **{categoryToDelete?.name}**? This will fail if
            there are any products under this collection.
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

export default AdminCategoriesPage;
