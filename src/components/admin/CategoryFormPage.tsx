"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";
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

export function CategoryFormPage({ categoryId }: { categoryId?: number }) {
  const router = useRouter();
  const isNew = !categoryId;
  const [form, setForm] = useState(emptyCat);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/categories");
        const data = await res.json();
        const cats: Category[] = data.categories || [];
        if (cancelled) return;

        if (isNew) {
          setForm({ ...emptyCat, sort_order: cats.length + 1 });
        } else {
          const c = cats.find((item) => item.id === categoryId);
          if (!c) {
            setNotFound(true);
            return;
          }
          setForm({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description || "",
            image_url: c.image_url || "/images/spice-jar-studio.svg",
            sort_order: c.sort_order,
            is_active: Boolean(c.is_active),
            meta_title: c.meta_title || "",
            meta_description: c.meta_description || "",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [isNew, categoryId]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Upload failed", data.error || "Could not upload image.");
        return;
      }
      if (data.url) setForm({ ...form, image_url: data.url });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        isNew ? "/api/admin/categories" : `/api/admin/categories/${categoryId}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        await swalError("Failed to save category", data.error || "Please check category details.");
        return;
      }
      await swalToast(isNew ? "Category created" : "Category updated");
      router.push("/admin/categories");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/categories"
          backLabel="Back to Categories"
          title={isNew ? "Create Category" : "Edit Category"}
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading category...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/categories"
          backLabel="Back to Categories"
          title="Category Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">Category #{categoryId} could not be found.</p>
          <Link
            href="/admin/categories"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/categories"
        backLabel="Back to Categories"
        title={isNew ? "Create Category" : `Edit: ${form.name}`}
        subtitle="Configure collection name, URL slug, display order, and SEO metadata."
      />

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Category Name *
            </label>
            <input
              required
              placeholder="Category Name *"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm({
                  ...form,
                  name,
                  slug: isNew
                    ? name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)/g, "")
                    : form.slug,
                });
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">Slug *</label>
            <input
              required
              placeholder="Slug *"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Sort Order
            </label>
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#666666] mb-1">Description</label>
          <textarea
            rows={3}
            placeholder="Category description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#666666] mb-1">
            Category Image URL
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              placeholder="Image URL"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#111111] text-xs font-bold cursor-pointer hover:bg-[#FAFAFA]">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? "Uploading..." : "Upload Image"}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-2 border-t border-[#EEEEEE]">
          <input
            placeholder="SEO Meta Title"
            value={form.meta_title}
            onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-xs"
          />
          <input
            placeholder="SEO Meta Description"
            value={form.meta_description}
            onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-xs"
          />
          <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Active on Storefront
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Create Category" : "Update Category"}
          </button>
          <Link
            href="/admin/categories"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
