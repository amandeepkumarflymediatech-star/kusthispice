"use client";

import Swal from "sweetalert2";

const BRAND_INK = "#111111";
const BRAND_RED = "#C65328";
const BRAND_GREEN = "#1A7F4B";
const BRAND_GOLD = "#E3B967";

export function swalToast(
  title: string,
  icon: "success" | "error" | "info" | "warning" = "success"
) {
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2600,
    timerProgressBar: true,
    background: "#FFFFFF",
    color: BRAND_INK,
    iconColor:
      icon === "error" ? BRAND_RED : icon === "success" ? BRAND_GREEN : BRAND_GOLD,
  });
}

export function swalSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonColor: BRAND_INK,
    background: "#FFFFFF",
    color: BRAND_INK,
  });
}

export function swalError(title: string, text?: string) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonColor: BRAND_INK,
    background: "#FFFFFF",
    color: BRAND_INK,
  });
}

export async function swalConfirmDelete(
  title = "Are you sure?",
  text = "This action cannot be undone."
): Promise<boolean> {
  const res = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: BRAND_RED,
    cancelButtonColor: BRAND_INK,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    background: "#FFFFFF",
    color: BRAND_INK,
  });
  return res.isConfirmed;
}

export async function swalConfirm(
  title: string,
  text?: string,
  confirmButtonText = "Confirm"
): Promise<boolean> {
  const res = await Swal.fire({
    title,
    text,
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: BRAND_INK,
    cancelButtonColor: "#6B7280",
    confirmButtonText,
    cancelButtonText: "Cancel",
    background: "#FFFFFF",
    color: BRAND_INK,
  });
  return res.isConfirmed;
}
