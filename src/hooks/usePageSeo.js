import { useEffect } from 'react';

/** Tên website dùng chung cho title, og:site_name. */
const SITE_NAME = 'Phòng Truyền Thống THPT Hoàng Văn Thụ';
/** Gốc URL của website: ưu tiên biến môi trường, sau đó domain đang chạy. */
const BASE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'https://hvt-tradition-web.vercel.app')
).replace(/\/$/, '');

/**
 * Tạo hoặc cập nhật thẻ <meta>.
 * @param {'name'|'property'} attr - Thuộc tính định danh (name hoặc property).
 * @param {string} key - Giá trị thuộc tính (vd: 'description', 'og:title').
 * @param {string} content - Nội dung thẻ meta.
 */
function upsertMeta(attr, key, content) {
  if (content == null) return;
  const value = String(content);
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  if (el.getAttribute('content') !== value) {
    el.setAttribute('content', value);
  }
}

/** Xoá meta cũ để ảnh/mô tả của trang trước không rò sang trang mới. */
function removeMeta(attr, key) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

/**
 * Tạo hoặc cập nhật thẻ <link> (thường dùng cho canonical).
 * @param {string} rel - Giá trị thuộc tính rel (vd: 'canonical').
 * @param {string} href - URL đích.
 */
function upsertLink(rel, href) {
  if (!href) return;
  const value = String(href);
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  if (el.getAttribute('href') !== value) {
    el.setAttribute('href', value);
  }
}

/**
 * Chuẩn hoá ảnh chia sẻ: đường dẫn tương đối sẽ được ghép với BASE_URL.
 * @param {string} [image] - Đường dẫn ảnh tương đối hoặc tuyệt đối.
 * @returns {string} URL ảnh tuyệt đối (rỗng nếu không có).
 */
function resolveImage(image) {
  if (!image) return '';
  if (/^https?:\/\//i.test(image)) return image;
  return `${BASE_URL}${image.startsWith('/') ? image : `/${image}`}`;
}

/**
 * Cập nhật <head> (title, meta, canonical, Open Graph, Twitter) theo route hiện tại.
 * Không xoá thẻ khi unmount vì route kế tiếp sẽ ghi đè.
 *
 * @param {Object} options
 * @param {string} [options.title] - Tiêu đề trang (không gồm tên site).
 * @param {string} [options.description] - Mô tả trang.
 * @param {string} [options.path] - Đường dẫn hiện tại, dùng cho canonical và og:url.
 * @param {string} [options.image] - Ảnh chia sẻ (tuỳ chọn).
 * @param {'website'|'article'} [options.type] - Loại Open Graph.
 * @param {Object|null} [options.jsonLd] - Dữ liệu structured data cho trang hiện tại.
 * @param {boolean} [options.noindex] - Ẩn trang khỏi công cụ tìm kiếm (trang lỗi/soft 404).
 */
export default function usePageSeo({
  title,
  description,
  path,
  image,
  type = 'website',
  jsonLd = null,
  noindex = false,
} = {}) {
  useEffect(() => {
    const cleanTitle = (title || '').trim();
    const fullTitle = cleanTitle ? `${cleanTitle} | ${SITE_NAME}` : SITE_NAME;
    const desc = (description || '').trim();
    const canonical = `${BASE_URL}${path || '/'}`;
    const imageUrl = resolveImage(image);

    // Tiêu đề tab.
    if (document.title !== fullTitle) document.title = fullTitle;

    // Ngôn ngữ tài liệu.
    if (document.documentElement.lang !== 'vi') {
      document.documentElement.setAttribute('lang', 'vi');
    }

    // Meta cơ bản.
    if (desc) upsertMeta('name', 'description', desc);
    else removeMeta('name', 'description');

    // Trang lỗi/không tồn tại không nên được index.
    if (noindex) upsertMeta('name', 'robots', 'noindex, follow');
    else removeMeta('name', 'robots');

    // Canonical.
    upsertLink('canonical', canonical);

    // Open Graph.
    upsertMeta('property', 'og:title', fullTitle);
    if (desc) upsertMeta('property', 'og:description', desc);
    else removeMeta('property', 'og:description');
    upsertMeta('property', 'og:url', canonical);
    if (imageUrl) upsertMeta('property', 'og:image', imageUrl);
    else removeMeta('property', 'og:image');
    upsertMeta('property', 'og:type', type || 'website');
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', 'vi_VN');

    // Twitter Card.
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    if (desc) upsertMeta('name', 'twitter:description', desc);
    else removeMeta('name', 'twitter:description');
    if (imageUrl) upsertMeta('name', 'twitter:image', imageUrl);
    else removeMeta('name', 'twitter:image');

    // Structured data (JSON-LD) — chỉ tồn tại ở các trang có dữ liệu.
    const oldScript = document.getElementById('hvt-page-jsonld');
    if (jsonLd) {
      const script = oldScript || document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'hvt-page-jsonld';
      const next = JSON.stringify(jsonLd);
      if (script.textContent !== next) script.textContent = next;
      if (!oldScript) document.head.appendChild(script);
    } else if (oldScript) {
      oldScript.remove();
    }
  }, [title, description, path, image, type, jsonLd, noindex]);
}
