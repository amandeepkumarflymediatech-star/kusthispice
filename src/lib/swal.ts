"use client";

import Swal from "sweetalert2";

const BRAND_GREEN = "#143322";
const BRAND_RED = "#C65328";
const BRAND_GOLD = "#D4A24C";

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
    color: BRAND_GREEN,
    iconColor: icon === "error" ? BRAND_RED : icon === "success" ? BRAND_GREEN : BRAND_GOLD,
  });
}

export function swalSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonColor: BRAND_GREEN,
    background: "#FFFFFF",
    color: BRAND_GREEN,
  });
}

export function swalError(title: string, text?: string) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonColor: BRAND_GREEN,
    background: "#FFFFFF",
    color: BRAND_GREEN,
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
    cancelButtonColor: BRAND_GREEN,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    background: "#FFFFFF",
    color: BRAND_GREEN,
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
    confirmButtonColor: BRAND_GREEN,
    cancelButtonColor: "#6B7280",
    confirmButtonText,
    cancelButtonText: "Cancel",
    background: "#FFFFFF",
    color: BRAND_GREEN,
  });
  return res.isConfirmed;
}
