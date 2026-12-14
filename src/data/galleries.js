// ---------------------------------------------------------------------------
// src/data/galleries.js — Bộ ảnh hiệu lực (ảnh gốc + phần chỉnh trong Quản trị)
// ---------------------------------------------------------------------------
// site.galleries.<key> = null  -> dùng bộ ảnh gốc trong src/data/gallery.js
// site.galleries.<key> = mảng  -> dùng đúng mảng đã chỉnh (có thể rỗng)
// ---------------------------------------------------------------------------

import { TEACHER_PHOTOS, PRINCIPALS, LUU_BUT_PAGES } from './gallery.js';

export const GALLERY_DEFAULTS = {
  teachers: TEACHER_PHOTOS,
  principals: PRINCIPALS,
  luuBut: LUU_BUT_PAGES,
};

export const GALLERY_KEYS = ['teachers', 'principals', 'luuBut'];

export function resolveGallery(site, key) {
  const custom = site?.galleries?.[key];
  if (Array.isArray(custom)) return custom;
  return GALLERY_DEFAULTS[key] || [];
}

export function resolveGalleries(site) {
  return {
    teachers: resolveGallery(site, 'teachers'),
    principals: resolveGallery(site, 'principals'),
    luuBut: resolveGallery(site, 'luuBut'),
  };
}

/** Dùng trong Quản trị: đang tùy chỉnh hay vẫn là ảnh gốc? */
export function isGalleryCustomized(site, key) {
  return Array.isArray(site?.galleries?.[key]);
}
