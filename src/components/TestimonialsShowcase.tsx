"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Film, Play, Star, X } from "lucide-react";
import type { Testimonial } from "@/lib/types";

function getVideoEmbedInfo(rawUrl: string): {
  kind: "video_file" | "youtube" | "vimeo" | "link";
  embedSrc?: string;
  thumbSrc?: string;
} {
  const url = rawUrl.trim();
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    return {
      kind: "youtube",
      embedSrc: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`,
      thumbSrc: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      kind: "vimeo",
      embedSrc: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  if (
    /\.(mp4|webm|mov)(\?.*)?$/i.test(url) ||
    url.startsWith("/api/uploads/") ||
    url.startsWith("/uploads/")
  ) {
    return { kind: "video_file", embedSrc: url };
  }

  return { kind: "link", embedSrc: url };
}

export function TestimonialsShowcase({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [activeMedia, setActiveMedia] = useState<Testimonial | null>(null);

  useEffect(() => {
    if (!activeMedia) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveMedia(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeMedia]);

  if (!testimonials.length) return null;

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(testimonials.length / pageSize));
  const safePage = pageIndex % totalPages;
  const visibleItems = testimonials.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize
  );

  const activeVideoInfo = activeMedia?.video_url
    ? getVideoEmbedInfo(activeMedia.video_url)
    : null;

  return (
    <section className="py-12 sm:py-16 bg-white border-t border-[#F0F0F0]">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 space-y-8">
        {/* Section Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
              Verified Kitchen Stories
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-[#111111]">
              Loved by Families &amp; Home Cooks
            </h2>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous customer stories"
                onClick={() =>
                  setPageIndex((prev) => (prev - 1 + totalPages) % totalPages)
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E5E5] bg-white hover:border-[#111111] text-[#111111] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-[#666666] px-1">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                aria-label="Next customer stories"
                onClick={() => setPageIndex((prev) => (prev + 1) % totalPages)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E5E5] bg-white hover:border-[#111111] text-[#111111] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleItems.map((t) => {
            const videoInfo = t.video_url ? getVideoEmbedInfo(t.video_url) : null;
            const posterSrc = t.image_url || videoInfo?.thumbSrc || null;
            const hasMedia = Boolean(t.video_url || t.image_url);

            return (
              <figure
                key={t.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden flex flex-col justify-between transition-all hover:border-[#CCCCCC]"
              >
                {/* Media Preview (Video or Customer Photo) */}
                {hasMedia && (
                  <div
                    onClick={() => setActiveMedia(t)}
                    className="relative aspect-[4/3] w-full bg-[#111111] overflow-hidden cursor-pointer group"
                  >
                    {posterSrc ? (
                      <img
                        src={posterSrc}
                        alt={t.customer_name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : videoInfo?.kind === "video_file" && videoInfo.embedSrc ? (
                      <video
                        src={videoInfo.embedSrc}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#181818] text-white/70">
                        <Film className="w-8 h-8" />
                      </div>
                    )}

                    {t.video_url && (
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 group-hover:bg-white px-3.5 py-2 text-xs font-bold text-[#111111] shadow-md transition-transform group-hover:scale-105">
                          <Play className="w-3.5 h-3.5 fill-[#111111]" />
                          Watch Story
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Quote + Buyer Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${t.rating} out of 5 stars`}
                      role="img"
                    >
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                        />
                      ))}
                    </div>
                    <blockquote className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                      “{t.quote}”
                    </blockquote>
                  </div>

                  <figcaption className="pt-3 border-t border-[#F2F2F2] text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-[#111111] truncate">
                        {t.customer_name}
                      </div>
                      <div className="text-[11px] text-[#777777] truncate">
                        {t.customer_role}
                        {t.product_name ? ` · ${t.product_name}` : ""}
                      </div>
                    </div>
                    {hasMedia && (
                      <button
                        type="button"
                        onClick={() => setActiveMedia(t)}
                        className="shrink-0 text-[11px] font-bold text-[#8A5C2E] hover:text-[#111111]"
                      >
                        {t.video_url ? "Play →" : "View →"}
                      </button>
                    )}
                  </figcaption>
                </div>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Media Lightbox Modal (Video Player or Photo Zoom) */}
      {activeMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Customer story by ${activeMedia.customer_name}`}
          onClick={() => setActiveMedia(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAEAEA]">
              <div>
                <div className="text-xs font-bold text-[#111111]">
                  {activeMedia.customer_name}
                </div>
                <div className="text-[11px] text-[#666666]">
                  {activeMedia.customer_role || "Verified Buyer"}
                  {activeMedia.product_name ? ` · ${activeMedia.product_name}` : ""}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                aria-label="Close customer story"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeMedia.video_url && activeVideoInfo ? (
              <div className="bg-black w-full aspect-video flex items-center justify-center">
                {activeVideoInfo.kind === "video_file" && activeVideoInfo.embedSrc ? (
                  <video
                    src={activeVideoInfo.embedSrc}
                    poster={activeMedia.image_url || undefined}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : activeVideoInfo.embedSrc ? (
                  <iframe
                    src={activeVideoInfo.embedSrc}
                    title={`Customer review by ${activeMedia.customer_name}`}
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                ) : null}
              </div>
            ) : activeMedia.image_url ? (
              <div className="bg-[#FAFAFA] flex items-center justify-center max-h-[60vh] overflow-hidden">
                <img
                  src={activeMedia.image_url}
                  alt={activeMedia.customer_name}
                  className="max-h-[60vh] w-auto object-contain"
                />
              </div>
            ) : null}

            <div className="p-5 sm:p-6 space-y-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: activeMedia.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                  />
                ))}
              </div>
              <p className="text-sm text-[#333333] leading-relaxed">
                “{activeMedia.quote}”
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
