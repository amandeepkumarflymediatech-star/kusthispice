"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Edit3, Eye, Plus, Search, Trash2, Upload } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { BlogPost } from "@/lib/types";

const emptyPost = {
  id: 0,
  title: "",
  slug: "",
  category: "Recipes",
  excerpt: "",
  content: "",
  cover_image: "/images/recipe-biryani.svg",
  author_name: "Kusthi Culinary Kitchen",
  read_time_minutes: 4,
  tags: "",
  featured_product_slugs: "",
  is_published: true,
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
};

export function AdminBlogTab() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editing, setEditing] = useState<typeof emptyPost | null>(null);
  const [viewing, setViewing] = useState<BlogPost | null>(null);
  const [search, setSearch] = useState("");

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [posts, search]);

  const pager = usePagination(filteredPosts, 8);

  async function load() {
    const res = await fetch("/api/admin/blog");
    const data = await res.json();
    setPosts(data.posts || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setEditing({ ...editing, cover_image: data.url });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const isNew = editing.id === 0;
    const res = await fetch(isNew ? "/api/admin/blog" : `/api/admin/blog/${editing.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Failed to save post", data.error || "Please check article fields.");
      return;
    }
    setEditing(null);
    await swalToast(isNew ? "Article published" : "Article updated");
    await load();
  }

  async function handleDelete(post: BlogPost) {
    const confirmed = await swalConfirmDelete(
      `Delete "${post.title}"?`,
      "This article will be permanently removed."
    );
    if (!confirmed) return;
    const res = await fetch(`/api/admin/blog/${post.id}`, { method: "DELETE" });
    if (!res.ok) {
      await swalError("Delete failed", "Could not delete this article.");
      return;
    }
    if (viewing?.id === post.id) setViewing(null);
    await swalToast("Article deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
          Blog &amp; Recipes ({posts.length})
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
              placeholder="Search articles..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E4DCCB] bg-white text-xs outline-none focus:border-[#143322]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setViewing(null);
              setEditing({ ...emptyPost });
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" />
            New Article
          </button>
        </div>
      </div>

      {viewing && (
        <div className="bg-white rounded-2xl border border-[#E4DCCB] p-6 space-y-3">
          <div className="flex items-start justify-between gap-4 border-b border-[#F2ECE0] pb-3">
            <div className="flex items-center gap-4">
              <img
                src={viewing.cover_image}
                alt={viewing.title}
                className="w-16 h-16 rounded-xl object-cover border border-[#E4DCCB]"
              />
              <div>
                <h3 className="font-serif-display text-xl font-bold text-[#143322]">
                  {viewing.title}
                </h3>
                <div className="text-xs text-[#5A665E]">
                  /{viewing.slug} · {viewing.category} · {viewing.read_time_minutes} min read
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setViewing(null)}
              className="text-xs font-bold text-[#5A665E] hover:text-[#143322]"
            >
              Close
            </button>
          </div>
          <p className="text-sm text-[#45544B]">{viewing.excerpt}</p>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#D4A24C] p-6 space-y-4 shadow-md"
        >
          <div className="flex justify-between items-center border-b border-[#F2ECE0] pb-3">
            <h3 className="font-serif-display text-xl font-bold text-[#143322]">
              {editing.id === 0 ? "Create Blog Post / Recipe" : `Edit: ${editing.title}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[#5A665E]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Title *"
              value={editing.title}
              onChange={(e) => {
                const title = e.target.value;
                setEditing({
                  ...editing,
                  title,
                  slug:
                    editing.id === 0
                      ? title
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
              required
              placeholder="Category (Recipes, Spice Lore...)"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              placeholder="Author Name"
              value={editing.author_name}
              onChange={(e) => setEditing({ ...editing, author_name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              type="number"
              placeholder="Read Time (mins)"
              value={editing.read_time_minutes}
              onChange={(e) =>
                setEditing({ ...editing, read_time_minutes: Number(e.target.value) })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <div className="flex items-center gap-2">
              <input
                placeholder="Cover Image URL"
                value={editing.cover_image}
                onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#143322] text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
          </div>

          <textarea
            required
            rows={2}
            placeholder="Excerpt *"
            value={editing.excerpt}
            onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
          />

          <textarea
            required
            rows={8}
            placeholder="Markdown Content (supports ## Headings, ### Subheadings, **bold**, lists) *"
            value={editing.content}
            onChange={(e) => setEditing({ ...editing, content: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm font-mono"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              placeholder="Linked Product Slugs (comma-separated)"
              value={editing.featured_product_slugs}
              onChange={(e) =>
                setEditing({ ...editing, featured_product_slugs: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="Tags (comma-separated)"
              value={editing.tags}
              onChange={(e) => setEditing({ ...editing, tags: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F2ECE0]">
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
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              Published
            </label>
          </div>

          <button type="submit" className="px-6 py-2.5 rounded-full btn-primary text-sm font-bold">
            Save Article
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
              <tr>
                <th className="p-3.5">Article</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Read Time</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {pager.pagedItems.map((post) => (
              <tr key={post.id} className="hover:bg-[#FAF7F0]/60">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="w-10 h-10 rounded-lg object-cover border border-[#E4DCCB] shrink-0"
                    />
                    <div>
                      <div className="font-semibold text-[#143322]">{post.title}</div>
                      <div className="text-[11px] text-[#5A665E]">/{post.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3.5 text-xs text-[#5A665E]">{post.category}</td>
                <td className="p-3.5 text-xs text-[#5A665E]">{post.read_time_minutes} mins</td>
                <td className="p-3.5 text-xs">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      post.is_published
                        ? "bg-[#E7F5EE] text-[#143322]"
                        : "bg-[#F2ECE0] text-[#5A665E]"
                    }`}
                  >
                    {post.is_published ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setViewing(post);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#5A665E] hover:text-[#143322]"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewing(null);
                      setEditing({
                        id: post.id,
                        title: post.title,
                        slug: post.slug,
                        category: post.category,
                        excerpt: post.excerpt,
                        content: post.content,
                        cover_image: post.cover_image,
                        author_name: post.author_name,
                        read_time_minutes: post.read_time_minutes,
                        tags: post.tags || "",
                        featured_product_slugs: post.featured_product_slugs || "",
                        is_published: Boolean(post.is_published),
                        meta_title: post.meta_title || "",
                        meta_description: post.meta_description || "",
                        meta_keywords: post.meta_keywords || "",
                      });
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </td>
              </tr>
            ))}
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
