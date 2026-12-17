"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Category } from "@/lib/types";

export function AdminCategoriesTab() {
  const [cats, setCats] = useState<Category[]>([]);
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
        <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
          Categories ({cats.length})
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.setPage(1);
              }}
              placeholder="Search categories..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
            />
          </div>
          <Link
            href="/admin/categories/new"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" />
            Add Category
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5">Products</th>
                <th className="p-3.5">Order</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAFAFA]/60">
                  <td className="p-3.5">
                    <div className="font-semibold text-[#111111]">{c.name}</div>
                    <div className="text-[11px] text-[#666666]">/{c.slug}</div>
                  </td>
                  <td className="p-3.5 text-xs text-[#666666] max-w-xs truncate">
                    {c.description || "—"}
                  </td>
                  <td className="p-3.5 text-xs font-semibold text-[#111111]">
                    {c.product_count ?? 0}
                  </td>
                  <td className="p-3.5 text-xs text-[#666666]">{c.sort_order}</td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        c.is_active
                          ? "bg-[#E7F5EE] text-[#111111]"
                          : "bg-[#EEEEEE] text-[#666666]"
                      }`}
                    >
                      {c.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <Link
                      href={`/admin/categories/${c.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Link>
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
                  <td colSpan={6} className="p-8 text-center text-sm text-[#666666]">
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
