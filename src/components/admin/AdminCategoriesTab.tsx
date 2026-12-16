"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Category } from "@/lib/types";

const emptyCat = {
  id: 0,
  name: "",
  slug: "",
  description: "",
  image_url: "/images/spice-jar-studio.svg",
  sort_order: 1,
  is_active: true,
  meta_title: "",
  meta_description: "",
};

export function AdminCategoriesTab() {
  const [cats, setCats] = useState<Category[]>([]);
  const [editing, setEditing] = useState<typeof emptyCat | null>(null);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cats;
    return cats.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
    );
  }, [cats, search]);

  const pager = usePagination(filtered, 8);

  async function load() {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    setCats(data.categories || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const isNew = editing.id === 0;
    const res = await fetch(
      isNew ? "/api/admin/categories" : `/api/admin/categories/${editing.id}`,
      {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      await swalError("Failed to save category", data.error || "Please check category details.");
      return;
    }
    setEditing(null);
    await swalToast(isNew ? "Category created" : "Category updated");
    await load();
  }

  async function handleDelete(c: Category) {
    const confirmed = await swalConfirmDelete(
      `Delete category "${c.name}"?`,
      c.product_count
        ? `${c.product_count} products are currently linked to this category.`
        : "This will permanently remove the category."
    );
    if (!confirmed) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      await swalError(
        "Cannot delete category",
        data.error || "Category cannot be deleted while products are assigned to it."
      );
      return;
    }
    await swalToast("Category deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
          Categories ({cats.length})
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5A665E] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.setPage(1);
              }}
              placeholder="Search categories..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E4DCCB] bg-white text-xs outline-none focus:border-[#143322]"
            />
          </div>
          <button
            type="button"
            onClick={() => setEditing({ ...emptyCat, sort_order: cats.length + 1 })}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" />
            Add Category
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#D4A24C] p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-[#F2ECE0] pb-3">
            <h3 className="font-serif-display text-xl font-bold text-[#143322]">
              {editing.id === 0 ? "Create Category" : `Edit: ${editing.name}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[#5A665E] hover:underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Category Name *"
              value={editing.name}
              onChange={(e) => {
                const name = e.target.value;
                setEditing({
                  ...editing,
                  name,
                  slug:
                    editing.id === 0
                      ? name
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, "")
                      : editing.slug,
                });
              }}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              required
              placeholder="Slug *"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={editing.sort_order}
              onChange={(e) =>
                setEditing({ ...editing, sort_order: Number(e.target.value) })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>

          <input
            placeholder="Description"
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <input
              placeholder="SEO Meta Title"
              value={editing.meta_title}
              onChange={(e) => setEditing({ ...editing, meta_title: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
            />
            <input
              placeholder="SEO Meta Description"
              value={editing.meta_description}
              onChange={(e) =>
                setEditing({ ...editing, meta_description: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
            />
            <label className="flex items-center gap-2 text-xs font-bold text-[#143322]">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              />
              Active on Storefront
            </label>
          </div>

          <button type="submit" className="px-6 py-2.5 rounded-full btn-primary text-sm font-bold">
            {editing.id === 0 ? "Create Category" : "Update Category"}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
              <tr>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5">Products</th>
                <th className="p-3.5">Order</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {pager.pagedItems.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF7F0]/60">
                  <td className="p-3.5">
                    <div className="font-semibold text-[#143322]">{c.name}</div>
                    <div className="text-[11px] text-[#5A665E]">/{c.slug}</div>
                  </td>
                  <td className="p-3.5 text-xs text-[#5A665E] max-w-xs truncate">
                    {c.description || "—"}
                  </td>
                  <td className="p-3.5 text-xs font-semibold text-[#143322]">
                    {c.product_count ?? 0}
                  </td>
                  <td className="p-3.5 text-xs text-[#5A665E]">{c.sort_order}</td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        c.is_active
                          ? "bg-[#E7F5EE] text-[#143322]"
                          : "bg-[#F2ECE0] text-[#5A665E]"
                      }`}
                    >
                      {c.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          id: c.id,
                          name: c.name,
                          slug: c.slug,
                          description: c.description || "",
                          image_url: c.image_url || "/images/spice-jar-studio.svg",
                          sort_order: c.sort_order,
                          is_active: Boolean(c.is_active),
                          meta_title: c.meta_title || "",
                          meta_description: c.meta_description || "",
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm text-[#5A665E]">
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          page={pager.page}
          totalPages={pager.totalPages}
          totalItems={pager.totalItems}
          pageSize={pager.pageSize}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
      </div>
    </div>
  );
}
