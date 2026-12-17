"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, Eye, Plus, Search, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { BlogPost } from "@/lib/types";

export function AdminBlogTab() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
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
        <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
          Blog &amp; Recipes ({posts.length})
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
              placeholder="Search articles..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
            />
          </div>
          <Link
            href="/admin/blog/new"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" />
            New Article
          </Link>
        </div>
      </div>

      {viewing && (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-3">
          <div className="flex items-start justify-between gap-4 border-b border-[#EEEEEE] pb-3">
            <div className="flex items-center gap-4">
              <img
                src={viewing.cover_image}
                alt={viewing.title}
                className="w-16 h-16 rounded-xl object-cover border border-[#E5E5E5]"
              />
              <div>
                <h3 className="font-serif-display text-xl font-bold text-[#111111]">
                  {viewing.title}
                </h3>
                <div className="text-xs text-[#666666]">
                  /{viewing.slug} · {viewing.category} · {viewing.read_time_minutes} min read
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/admin/blog/${viewing.id}/edit`}
                className="text-xs font-bold text-[#111111] hover:underline"
              >
                Edit Article
              </Link>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="text-xs font-bold text-[#666666] hover:text-[#111111]"
              >
                Close
              </button>
            </div>
          </div>
          <p className="text-sm text-[#45544B]">{viewing.excerpt}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Article</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Read Time</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((post) => (
                <tr key={post.id} className="hover:bg-[#FAFAFA]/60">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="w-10 h-10 rounded-lg object-cover border border-[#E5E5E5] shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-[#111111]">{post.title}</div>
                        <div className="text-[11px] text-[#666666]">/{post.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-xs text-[#666666]">{post.category}</td>
                  <td className="p-3.5 text-xs text-[#666666]">
                    {post.read_time_minutes} mins
                  </td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        post.is_published
                          ? "bg-[#E7F5EE] text-[#111111]"
                          : "bg-[#EEEEEE] text-[#666666]"
                      }`}
                    >
                      {post.is_published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setViewing(post)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#666666] hover:text-[#111111]"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <Link
                      href={`/admin/blog/${post.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Link>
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
              {filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                    No articles found.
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
