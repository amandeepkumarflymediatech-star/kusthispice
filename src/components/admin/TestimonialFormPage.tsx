"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Film, ImageIcon, Upload, X } from "lucide-react";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";
import type { Testimonial } from "@/lib/types";

const emptyTestimonial = {
  id: 0,
  customer_name: "",
  customer_role: "",
  quote: "",
  rating: 5,
  product_name: "",
  image_url: "",
  video_url: "",
  sort_order: 1,
  is_active: true,
};

export function TestimonialFormPage({ testimonialId }: { testimonialId?: number }) {
  const router = useRouter();
  const isNew = !testimonialId;
  const [form, setForm] = useState(emptyTestimonial);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/marketing");
        const data = await res.json();
        const testimonials: Testimonial[] = data.testimonials || [];
        if (cancelled) return;

        if (isNew) {
          setForm({ ...emptyTestimonial, sort_order: testimonials.length + 1 });
        } else {
          const t = testimonials.find((item) => item.id === testimonialId);
          if (!t) {
            setNotFound(true);
            return;
          }
          setForm({
            id: t.id,
            customer_name: t.customer_name,
            customer_role: t.customer_role || "",
            quote: t.quote,
            rating: t.rating,
            product_name: t.product_name || "",
            image_url: t.image_url || "",
            video_url: t.video_url || "",
            sort_order: t.sort_order,
            is_active: Boolean(t.is_active),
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
  }, [isNew, testimonialId]);

  async function uploadMedia(
    e: React.ChangeEvent<HTMLInputElement>,
    target: "image_url" | "video_url"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const setBusy = target === "image_url" ? setUploadingImage : setUploadingVideo;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Upload failed", data.error || "Could not upload media.");
        return;
      }
      if (data.url) {
        setForm((prev) => ({ ...prev, [target]: data.url }));
        await swalToast(
          target === "image_url" ? "Customer image uploaded" : "Customer video uploaded"
        );
      }
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function saveTestimonial(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/marketing", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "testimonial",
          id: testimonialId || 0,
          data: form,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Failed to save testimonial", data.error);
        return;
      }
      await swalToast(isNew ? "Testimonial added" : "Testimonial updated");
      router.push("/admin/testimonials");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/testimonials"
          backLabel="Back to Testimonials"
          title={isNew ? "Add Testimonial" : "Edit Testimonial"}
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading testimonial...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/testimonials"
          backLabel="Back to Testimonials"
          title="Testimonial Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">
            Testimonial #{testimonialId} could not be found.
          </p>
          <Link
            href="/admin/testimonials"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Testimonials
          </Link>
        </div>
      </div>
    );
  }

  const isDirectVideoFile =
    /\.(mp4|webm|mov)(\?.*)?$/i.test(form.video_url) ||
    form.video_url.startsWith("/api/uploads/") ||
    form.video_url.startsWith("/uploads/");

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/testimonials"
        backLabel="Back to Testimonials"
        title={
          isNew
            ? "Add Customer Testimonial"
            : `Edit Testimonial: ${form.customer_name}`
        }
        subtitle="Manage verified customer quotes, photos, and testimonial videos showcased on the homepage."
      />

      <form
        onSubmit={saveTestimonial}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-6 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#666666]">
              Customer Name *
            </label>
            <input
              required
              placeholder="e.g. Priya Ramanathan"
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#666666]">Role / City</label>
            <input
              placeholder="e.g. Home Chef · Melbourne"
              value={form.customer_role}
              onChange={(e) => setForm({ ...form, customer_role: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#666666]">
              Spice Purchased
            </label>
            <input
              placeholder="e.g. Turmeric Powder"
              value={form.product_name}
              onChange={(e) => setForm({ ...form, product_name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#666666]">
            Customer Quote / Review *
          </label>
          <textarea
            required
            rows={3}
            placeholder="Share the customer's honest kitchen feedback..."
            value={form.quote}
            onChange={(e) => setForm({ ...form, quote: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        {/* Media Attachments: Customer Photo & Customer Video */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-[#F0F0F0]">
          {/* Customer Image */}
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <ImageIcon className="w-4 h-4 text-[#8A5C2E]" />
                Customer Photo / Video Cover Image
              </div>
              {form.image_url && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, image_url: "" }))}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C65328] hover:underline"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                placeholder="Paste image URL or upload below..."
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[#E5E5E5] bg-white text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#111111] bg-white hover:bg-[#111111] hover:text-white text-xs font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                {uploadingImage ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={(e) => uploadMedia(e, "image_url")}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-[11px] text-[#777777]">
              JPG, PNG, or WebP up to 5 MB. Used as card image and video thumbnail.
            </p>

            {form.image_url && (
              <div className="w-full max-w-[220px] aspect-[4/3] rounded-lg border border-[#E5E5E5] bg-white overflow-hidden">
                <img
                  src={form.image_url}
                  alt={form.customer_name || "Customer preview"}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            )}
          </div>

          {/* Customer Video */}
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <Film className="w-4 h-4 text-[#8A5C2E]" />
                Customer Review Video (Optional)
              </div>
              {form.video_url && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, video_url: "" }))}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C65328] hover:underline"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                placeholder="Paste MP4 / YouTube / Vimeo link or upload..."
                value={form.video_url}
                onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[#E5E5E5] bg-white text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#111111] bg-white hover:bg-[#111111] hover:text-white text-xs font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                {uploadingVideo ? "Uploading..." : "Upload Video"}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  disabled={uploadingVideo}
                  onChange={(e) => uploadMedia(e, "video_url")}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-[11px] text-[#777777]">
              MP4, WebM, or MOV under 30 MB, or a YouTube / Shorts / Vimeo link.
            </p>

            {form.video_url && isDirectVideoFile && (
              <video
                src={form.video_url}
                controls
                playsInline
                preload="metadata"
                className="w-full max-w-[260px] rounded-lg border border-[#E5E5E5] bg-black"
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-2">
          <label className="text-xs font-bold text-[#666666]">
            Rating:
            <select
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              className="ml-2 px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] text-xs bg-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-[#666666]">
            Display Order:
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) =>
                setForm({ ...form, sort_order: Number(e.target.value) })
              }
              className="ml-2 w-20 px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] text-xs"
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Show on Storefront
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || uploadingImage || uploadingVideo}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : isNew
              ? "Save Testimonial"
              : "Update Testimonial"}
          </button>
          <Link
            href="/admin/testimonials"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
