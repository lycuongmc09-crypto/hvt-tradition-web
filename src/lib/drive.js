// ---------------------------------------------------------------------------
// src/lib/drive.js — Nhận diện và dựng URL cho tư liệu Google Drive
// ---------------------------------------------------------------------------
// Hỗ trợ các dạng link thường gặp:
//   https://drive.google.com/file/d/<ID>/view?usp=sharing
//   https://drive.google.com/open?id=<ID>
//   https://drive.google.com/uc?id=<ID>&export=download
//   <ID> (chuỗi ID thuần)
// ---------------------------------------------------------------------------

const DRIVE_ID = /(?:[-\w]{25,})/;

/** Trích ID file Drive từ URL hoặc chuỗi ID. Trả về '' nếu không hợp lệ. */
export function parseDriveId(input) {
  const value = String(input || '').trim();
  if (!value) return '';
  const patterns = [
    /\/file\/d\/([-\w]{25,})/,
    /[?&]id=([-\w]{25,})/,
    /\/d\/([-\w]{25,})/,
  ];
  for (const re of patterns) {
    const m = value.match(re);
    if (m) return m[1];
  }
  if (DRIVE_ID.test(value) && !/[/\s]/.test(value)) return value;
  return '';
}

/** Link nhúng iframe phát video. */
export function drivePreviewUrl(id) {
  return `https://drive.google.com/file/d/${id}/preview`;
}

/** Ảnh đại diện lấy từ chính video trên Drive. */
export function driveThumbnailUrl(id, width = 1000) {
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;
}

/** Link mở trực tiếp trong tab mới (dành cho tư liệu không phát được iframe). */
export function driveViewUrl(id) {
  return `https://drive.google.com/file/d/${id}/view`;
}
