// ---------------------------------------------------------------------------
// src/data/gallery.js — Thư viện ảnh số hóa của Phòng Truyền Thống
// ---------------------------------------------------------------------------
// Ảnh được tải từ Google Drive của nhà trường, tối ưu WebP và lưu trong
// public/img/thay-co (chân dung thầy cô) và public/img/luu-but (trang lưu bút).
// Mỗi ảnh có 2 cỡ: bản xem (1400px) và thumbnail (480px).
// name/role/tenure để trống nghĩa là ảnh chưa có dòng chú thích.
// ---------------------------------------------------------------------------

/** Chân dung thầy cô — ảnh chụp từ bảng vinh danh tại phòng truyền thống. */
export const TEACHER_PHOTOS = [
  { n: 1, src: '/img/thay-co/tc-01.webp', thumb: '/img/thay-co/tc-01-thumb.webp', name: 'Nguyễn Văn Tân', role: '', tenure: '' },
  { n: 2, src: '/img/thay-co/tc-02.webp', thumb: '/img/thay-co/tc-02-thumb.webp', name: 'Đoàn Thùy Hương', role: '', tenure: '' },
  { n: 3, src: '/img/thay-co/tc-03.webp', thumb: '/img/thay-co/tc-03-thumb.webp', name: 'Đinh Văn Hùng', role: '', tenure: '' },
  { n: 4, src: '/img/thay-co/tc-04.webp', thumb: '/img/thay-co/tc-04-thumb.webp', name: 'Nguyễn Thị Hồng Vinh', role: '', tenure: '' },
  { n: 5, src: '/img/thay-co/tc-05.webp', thumb: '/img/thay-co/tc-05-thumb.webp', name: 'Nguyễn Thu Thủy', role: '', tenure: '' },
  { n: 6, src: '/img/thay-co/tc-06.webp', thumb: '/img/thay-co/tc-06-thumb.webp', name: '', role: '', tenure: '' },
  { n: 7, src: '/img/thay-co/tc-07.webp', thumb: '/img/thay-co/tc-07-thumb.webp', name: 'Nguyễn Thị Yến', role: '', tenure: '' },
  { n: 8, src: '/img/thay-co/tc-08.webp', thumb: '/img/thay-co/tc-08-thumb.webp', name: '', role: '', tenure: '' },
  { n: 9, src: '/img/thay-co/tc-09.webp', thumb: '/img/thay-co/tc-09-thumb.webp', name: '', role: '', tenure: '' },
  { n: 10, src: '/img/thay-co/tc-10.webp', thumb: '/img/thay-co/tc-10-thumb.webp', name: '', role: '', tenure: '' },
  { n: 11, src: '/img/thay-co/tc-11.webp', thumb: '/img/thay-co/tc-11-thumb.webp', name: '', role: '', tenure: '' },
  { n: 12, src: '/img/thay-co/tc-12.webp', thumb: '/img/thay-co/tc-12-thumb.webp', name: '', role: '', tenure: '' },
  { n: 13, src: '/img/thay-co/tc-13.webp', thumb: '/img/thay-co/tc-13-thumb.webp', name: '', role: '', tenure: '' },
  { n: 14, src: '/img/thay-co/tc-14.webp', thumb: '/img/thay-co/tc-14-thumb.webp', name: '', role: '', tenure: '' },
  { n: 15, src: '/img/thay-co/tc-15.webp', thumb: '/img/thay-co/tc-15-thumb.webp', name: '', role: '', tenure: '' },
  { n: 16, src: '/img/thay-co/tc-16.webp', thumb: '/img/thay-co/tc-16-thumb.webp', name: '', role: '', tenure: '' },
  { n: 17, src: '/img/thay-co/tc-17.webp', thumb: '/img/thay-co/tc-17-thumb.webp', name: '', role: '', tenure: '' },
  { n: 18, src: '/img/thay-co/tc-18.webp', thumb: '/img/thay-co/tc-18-thumb.webp', name: '', role: '', tenure: '' },
  { n: 19, src: '/img/thay-co/tc-19.webp', thumb: '/img/thay-co/tc-19-thumb.webp', name: '', role: '', tenure: '' },
  { n: 20, src: '/img/thay-co/tc-20.webp', thumb: '/img/thay-co/tc-20-thumb.webp', name: '', role: '', tenure: '' },
  { n: 21, src: '/img/thay-co/tc-21.webp', thumb: '/img/thay-co/tc-21-thumb.webp', name: '', role: '', tenure: '' },
  { n: 22, src: '/img/thay-co/tc-22.webp', thumb: '/img/thay-co/tc-22-thumb.webp', name: '', role: '', tenure: '' },
  { n: 23, src: '/img/thay-co/tc-23.webp', thumb: '/img/thay-co/tc-23-thumb.webp', name: '', role: '', tenure: '' },
  { n: 24, src: '/img/thay-co/tc-24.webp', thumb: '/img/thay-co/tc-24-thumb.webp', name: '', role: '', tenure: '' },
  { n: 25, src: '/img/thay-co/tc-25.webp', thumb: '/img/thay-co/tc-25-thumb.webp', name: 'Trần Văn Hùng', role: 'Giáo viên Thể dục', tenure: '' },
  { n: 26, src: '/img/thay-co/tc-26.webp', thumb: '/img/thay-co/tc-26-thumb.webp', name: '', role: '', tenure: '' },
  { n: 27, src: '/img/thay-co/tc-27.webp', thumb: '/img/thay-co/tc-27-thumb.webp', name: 'Phạm Thị Thủy', role: 'Nhân viên Kế toán', tenure: '' },
  { n: 28, src: '/img/thay-co/tc-28.webp', thumb: '/img/thay-co/tc-28-thumb.webp', name: '', role: '', tenure: '' },
  { n: 29, src: '/img/thay-co/tc-29.webp', thumb: '/img/thay-co/tc-29-thumb.webp', name: 'Võ Hoàng An', role: 'Giáo viên Vật lý', tenure: '' },
  { n: 30, src: '/img/thay-co/tc-30.webp', thumb: '/img/thay-co/tc-30-thumb.webp', name: 'Nguyễn Thị Hương', role: 'Giáo viên Thể dục', tenure: '' },
  { n: 31, src: '/img/thay-co/tc-31.webp', thumb: '/img/thay-co/tc-31-thumb.webp', name: 'Nguyễn Thị Thủy Huyền', role: 'Giáo viên Toán', tenure: '' },
  { n: 32, src: '/img/thay-co/tc-32.webp', thumb: '/img/thay-co/tc-32-thumb.webp', name: 'Trần Minh Hòa', role: 'Giáo viên Toán', tenure: '' },
  { n: 33, src: '/img/thay-co/tc-33.webp', thumb: '/img/thay-co/tc-33-thumb.webp', name: 'Phạm Thị Nhàn', role: 'Hiệu trưởng', tenure: '2022 - Nay' },
  { n: 34, src: '/img/thay-co/tc-34.webp', thumb: '/img/thay-co/tc-34-thumb.webp', name: 'Bùi Thị Lý', role: 'Hiệu trưởng', tenure: '1995 - 2013' },
  { n: 35, src: '/img/thay-co/tc-35.webp', thumb: '/img/thay-co/tc-35-thumb.webp', name: 'Hà Huy Điệt', role: 'Hiệu trưởng', tenure: '1989 - 1991' },
  { n: 36, src: '/img/thay-co/tc-36.webp', thumb: '/img/thay-co/tc-36-thumb.webp', name: 'Vũ Thang', role: 'Hiệu trưởng', tenure: '1984 - 1989' },
  { n: 37, src: '/img/thay-co/tc-37.webp', thumb: '/img/thay-co/tc-37-thumb.webp', name: 'Nguyễn Huy Bình', role: 'Hiệu trưởng', tenure: '1991 - 1995' },
  { n: 38, src: '/img/thay-co/tc-38.webp', thumb: '/img/thay-co/tc-38-thumb.webp', name: 'Trần Văn Dũng', role: 'Hiệu trưởng', tenure: '2013 - 2021' },
  { n: 46, src: '/img/thay-co/tc-46.webp', thumb: '/img/thay-co/tc-46-thumb.webp', name: 'Hoàng Thị Ngọc An', role: '', tenure: '' },
  { n: 47, src: '/img/thay-co/tc-47.webp', thumb: '/img/thay-co/tc-47-thumb.webp', name: 'Nguyễn Quốc Phong', role: '', tenure: '' },
  { n: 48, src: '/img/thay-co/tc-48.webp', thumb: '/img/thay-co/tc-48-thumb.webp', name: 'Nguyễn Quang Nghĩa', role: '', tenure: '' },
  { n: 49, src: '/img/thay-co/tc-49.webp', thumb: '/img/thay-co/tc-49-thumb.webp', name: 'Trần Thị Hồng Thu', role: '', tenure: '' },
  { n: 50, src: '/img/thay-co/tc-50.webp', thumb: '/img/thay-co/tc-50-thumb.webp', name: 'Hà Quang Khải', role: '', tenure: '' },
  { n: 51, src: '/img/thay-co/tc-51.webp', thumb: '/img/thay-co/tc-51-thumb.webp', name: 'Nguyễn Thị Cường Mai', role: '', tenure: '' },
  { n: 52, src: '/img/thay-co/tc-52.webp', thumb: '/img/thay-co/tc-52-thumb.webp', name: 'Bùi Thị Lý', role: '', tenure: '' },
  { n: 53, src: '/img/thay-co/tc-53.webp', thumb: '/img/thay-co/tc-53-thumb.webp', name: 'Nguyễn Khắc Hùng', role: '', tenure: '' },
  { n: 54, src: '/img/thay-co/tc-54.webp', thumb: '/img/thay-co/tc-54-thumb.webp', name: 'Trần Văn Dũng', role: '', tenure: '' },
  { n: 55, src: '/img/thay-co/tc-55.webp', thumb: '/img/thay-co/tc-55-thumb.webp', name: 'Trần Thị Mai', role: '', tenure: '' },
  { n: 56, src: '/img/thay-co/tc-56.webp', thumb: '/img/thay-co/tc-56-thumb.webp', name: 'Dương Thị Bích', role: '', tenure: '' },
  { n: 57, src: '/img/thay-co/tc-57.webp', thumb: '/img/thay-co/tc-57-thumb.webp', name: 'Nguyễn Anh Thìn', role: '', tenure: '' },
  { n: 58, src: '/img/thay-co/tc-58.webp', thumb: '/img/thay-co/tc-58-thumb.webp', name: 'Phạm Văn Danh', role: '', tenure: '' },
  { n: 59, src: '/img/thay-co/tc-59.webp', thumb: '/img/thay-co/tc-59-thumb.webp', name: 'Nguyễn Thị Quang', role: '', tenure: '' },
  { n: 60, src: '/img/thay-co/tc-60.webp', thumb: '/img/thay-co/tc-60-thumb.webp', name: 'Nguyễn Hữu Thành', role: '', tenure: '' },
  { n: 61, src: '/img/thay-co/tc-61.webp', thumb: '/img/thay-co/tc-61-thumb.webp', name: 'Ngô Thị Lan Phương', role: 'Giáo viên Công nghệ', tenure: '' },
];

/** Ban Giám hiệu qua các thời kỳ — thứ tự theo thời gian đảm nhiệm. */
export const PRINCIPALS = [
  { name: 'Vũ Thang', role: 'Hiệu trưởng', tenure: '1984 - 1989', src: '/img/thay-co/tc-36.webp', thumb: '/img/thay-co/tc-36-thumb.webp' },
  { name: 'Hà Huy Điệt', role: 'Hiệu trưởng', tenure: '1989 - 1991', src: '/img/thay-co/tc-35.webp', thumb: '/img/thay-co/tc-35-thumb.webp' },
  { name: 'Nguyễn Huy Bình', role: 'Hiệu trưởng', tenure: '1991 - 1995', src: '/img/thay-co/tc-37.webp', thumb: '/img/thay-co/tc-37-thumb.webp' },
  { name: 'Bùi Thị Lý', role: 'Hiệu trưởng', tenure: '1995 - 2013', src: '/img/thay-co/tc-34.webp', thumb: '/img/thay-co/tc-34-thumb.webp' },
  { name: 'Trần Văn Dũng', role: 'Hiệu trưởng', tenure: '2013 - 2021', src: '/img/thay-co/tc-38.webp', thumb: '/img/thay-co/tc-38-thumb.webp' },
  { name: 'Phạm Thị Nhàn', role: 'Hiệu trưởng', tenure: '2022 - Nay', src: '/img/thay-co/tc-33.webp', thumb: '/img/thay-co/tc-33-thumb.webp' },
];

/** Các trang lưu bút viết tay của học sinh các khóa gửi thầy cô. */
export const LUU_BUT_PAGES = [
  { n: 1, src: '/img/luu-but/lb-01.webp', thumb: '/img/luu-but/lb-01-thumb.webp' },
  { n: 2, src: '/img/luu-but/lb-02.webp', thumb: '/img/luu-but/lb-02-thumb.webp' },
  { n: 3, src: '/img/luu-but/lb-03.webp', thumb: '/img/luu-but/lb-03-thumb.webp' },
  { n: 4, src: '/img/luu-but/lb-04.webp', thumb: '/img/luu-but/lb-04-thumb.webp' },
  { n: 5, src: '/img/luu-but/lb-05.webp', thumb: '/img/luu-but/lb-05-thumb.webp' },
  { n: 6, src: '/img/luu-but/lb-06.webp', thumb: '/img/luu-but/lb-06-thumb.webp' },
  { n: 7, src: '/img/luu-but/lb-07.webp', thumb: '/img/luu-but/lb-07-thumb.webp' },
  { n: 8, src: '/img/luu-but/lb-08.webp', thumb: '/img/luu-but/lb-08-thumb.webp' },
  { n: 9, src: '/img/luu-but/lb-09.webp', thumb: '/img/luu-but/lb-09-thumb.webp' },
  { n: 10, src: '/img/luu-but/lb-10.webp', thumb: '/img/luu-but/lb-10-thumb.webp' },
  { n: 11, src: '/img/luu-but/lb-11.webp', thumb: '/img/luu-but/lb-11-thumb.webp' },
  { n: 12, src: '/img/luu-but/lb-12.webp', thumb: '/img/luu-but/lb-12-thumb.webp' },
  { n: 13, src: '/img/luu-but/lb-13.webp', thumb: '/img/luu-but/lb-13-thumb.webp' },
  { n: 14, src: '/img/luu-but/lb-14.webp', thumb: '/img/luu-but/lb-14-thumb.webp' },
  { n: 15, src: '/img/luu-but/lb-15.webp', thumb: '/img/luu-but/lb-15-thumb.webp' },
  { n: 16, src: '/img/luu-but/lb-16.webp', thumb: '/img/luu-but/lb-16-thumb.webp' },
  { n: 17, src: '/img/luu-but/lb-17.webp', thumb: '/img/luu-but/lb-17-thumb.webp' },
  { n: 18, src: '/img/luu-but/lb-18.webp', thumb: '/img/luu-but/lb-18-thumb.webp' },
  { n: 19, src: '/img/luu-but/lb-19.webp', thumb: '/img/luu-but/lb-19-thumb.webp' },
  { n: 20, src: '/img/luu-but/lb-20.webp', thumb: '/img/luu-but/lb-20-thumb.webp' },
  { n: 21, src: '/img/luu-but/lb-21.webp', thumb: '/img/luu-but/lb-21-thumb.webp' },
  { n: 22, src: '/img/luu-but/lb-22.webp', thumb: '/img/luu-but/lb-22-thumb.webp' },
  { n: 23, src: '/img/luu-but/lb-23.webp', thumb: '/img/luu-but/lb-23-thumb.webp' },
  { n: 24, src: '/img/luu-but/lb-24.webp', thumb: '/img/luu-but/lb-24-thumb.webp' },
  { n: 25, src: '/img/luu-but/lb-25.webp', thumb: '/img/luu-but/lb-25-thumb.webp' },
  { n: 26, src: '/img/luu-but/lb-26.webp', thumb: '/img/luu-but/lb-26-thumb.webp' },
  { n: 27, src: '/img/luu-but/lb-27.webp', thumb: '/img/luu-but/lb-27-thumb.webp' },
  { n: 28, src: '/img/luu-but/lb-28.webp', thumb: '/img/luu-but/lb-28-thumb.webp' },
  { n: 29, src: '/img/luu-but/lb-29.webp', thumb: '/img/luu-but/lb-29-thumb.webp' },
  { n: 30, src: '/img/luu-but/lb-30.webp', thumb: '/img/luu-but/lb-30-thumb.webp' },
  { n: 31, src: '/img/luu-but/lb-31.webp', thumb: '/img/luu-but/lb-31-thumb.webp' },
  { n: 32, src: '/img/luu-but/lb-32.webp', thumb: '/img/luu-but/lb-32-thumb.webp' },
  { n: 33, src: '/img/luu-but/lb-33.webp', thumb: '/img/luu-but/lb-33-thumb.webp' },
  { n: 34, src: '/img/luu-but/lb-34.webp', thumb: '/img/luu-but/lb-34-thumb.webp' },
  { n: 35, src: '/img/luu-but/lb-35.webp', thumb: '/img/luu-but/lb-35-thumb.webp' },
  { n: 36, src: '/img/luu-but/lb-36.webp', thumb: '/img/luu-but/lb-36-thumb.webp' },
  { n: 37, src: '/img/luu-but/lb-37.webp', thumb: '/img/luu-but/lb-37-thumb.webp' },
  { n: 38, src: '/img/luu-but/lb-38.webp', thumb: '/img/luu-but/lb-38-thumb.webp' },
  { n: 39, src: '/img/luu-but/lb-39.webp', thumb: '/img/luu-but/lb-39-thumb.webp' },
  { n: 40, src: '/img/luu-but/lb-40.webp', thumb: '/img/luu-but/lb-40-thumb.webp' },
  { n: 41, src: '/img/luu-but/lb-41.webp', thumb: '/img/luu-but/lb-41-thumb.webp' },
  { n: 42, src: '/img/luu-but/lb-42.webp', thumb: '/img/luu-but/lb-42-thumb.webp' },
  { n: 43, src: '/img/luu-but/lb-43.webp', thumb: '/img/luu-but/lb-43-thumb.webp' },
  { n: 44, src: '/img/luu-but/lb-44.webp', thumb: '/img/luu-but/lb-44-thumb.webp' },
  { n: 45, src: '/img/luu-but/lb-45.webp', thumb: '/img/luu-but/lb-45-thumb.webp' },
  { n: 46, src: '/img/luu-but/lb-46.webp', thumb: '/img/luu-but/lb-46-thumb.webp' },
  { n: 47, src: '/img/luu-but/lb-47.webp', thumb: '/img/luu-but/lb-47-thumb.webp' },
  { n: 48, src: '/img/luu-but/lb-48.webp', thumb: '/img/luu-but/lb-48-thumb.webp' },
  { n: 49, src: '/img/luu-but/lb-49.webp', thumb: '/img/luu-but/lb-49-thumb.webp' },
  { n: 50, src: '/img/luu-but/lb-50.webp', thumb: '/img/luu-but/lb-50-thumb.webp' },
  { n: 51, src: '/img/luu-but/lb-51.webp', thumb: '/img/luu-but/lb-51-thumb.webp' },
  { n: 52, src: '/img/luu-but/lb-52.webp', thumb: '/img/luu-but/lb-52-thumb.webp' },
  { n: 53, src: '/img/luu-but/lb-53.webp', thumb: '/img/luu-but/lb-53-thumb.webp' },
  { n: 54, src: '/img/luu-but/lb-54.webp', thumb: '/img/luu-but/lb-54-thumb.webp' },
  { n: 55, src: '/img/luu-but/lb-55.webp', thumb: '/img/luu-but/lb-55-thumb.webp' },
  { n: 56, src: '/img/luu-but/lb-56.webp', thumb: '/img/luu-but/lb-56-thumb.webp' },
  { n: 57, src: '/img/luu-but/lb-57.webp', thumb: '/img/luu-but/lb-57-thumb.webp' },
  { n: 58, src: '/img/luu-but/lb-58.webp', thumb: '/img/luu-but/lb-58-thumb.webp' },
  { n: 59, src: '/img/luu-but/lb-59.webp', thumb: '/img/luu-but/lb-59-thumb.webp' },
  { n: 60, src: '/img/luu-but/lb-60.webp', thumb: '/img/luu-but/lb-60-thumb.webp' },
  { n: 61, src: '/img/luu-but/lb-61.webp', thumb: '/img/luu-but/lb-61-thumb.webp' },
  { n: 62, src: '/img/luu-but/lb-62.webp', thumb: '/img/luu-but/lb-62-thumb.webp' },
  { n: 63, src: '/img/luu-but/lb-63.webp', thumb: '/img/luu-but/lb-63-thumb.webp' },
  { n: 64, src: '/img/luu-but/lb-64.webp', thumb: '/img/luu-but/lb-64-thumb.webp' },
  { n: 65, src: '/img/luu-but/lb-65.webp', thumb: '/img/luu-but/lb-65-thumb.webp' },
  { n: 66, src: '/img/luu-but/lb-66.webp', thumb: '/img/luu-but/lb-66-thumb.webp' },
  { n: 67, src: '/img/luu-but/lb-67.webp', thumb: '/img/luu-but/lb-67-thumb.webp' },
  { n: 68, src: '/img/luu-but/lb-68.webp', thumb: '/img/luu-but/lb-68-thumb.webp' },
  { n: 69, src: '/img/luu-but/lb-69.webp', thumb: '/img/luu-but/lb-69-thumb.webp' },
  { n: 70, src: '/img/luu-but/lb-70.webp', thumb: '/img/luu-but/lb-70-thumb.webp' },
  { n: 71, src: '/img/luu-but/lb-71.webp', thumb: '/img/luu-but/lb-71-thumb.webp' },
  { n: 72, src: '/img/luu-but/lb-72.webp', thumb: '/img/luu-but/lb-72-thumb.webp' },
  { n: 73, src: '/img/luu-but/lb-73.webp', thumb: '/img/luu-but/lb-73-thumb.webp' },
  { n: 74, src: '/img/luu-but/lb-74.webp', thumb: '/img/luu-but/lb-74-thumb.webp' },
  { n: 75, src: '/img/luu-but/lb-75.webp', thumb: '/img/luu-but/lb-75-thumb.webp' },
  { n: 76, src: '/img/luu-but/lb-76.webp', thumb: '/img/luu-but/lb-76-thumb.webp' },
  { n: 77, src: '/img/luu-but/lb-77.webp', thumb: '/img/luu-but/lb-77-thumb.webp' },
  { n: 78, src: '/img/luu-but/lb-78.webp', thumb: '/img/luu-but/lb-78-thumb.webp' },
  { n: 79, src: '/img/luu-but/lb-79.webp', thumb: '/img/luu-but/lb-79-thumb.webp' },
];

export const TEACHER_COUNT = 54;
export const LUU_BUT_COUNT = 79;
export const GALLERY_COUNT = 133;

/**
 * Nhóm hiển thị của một chân dung dựa trên chức danh đọc được từ ảnh.
 * Không có chức danh => 'Chưa có chú thích' (không suy đoán danh tính).
 */
export function teacherGroup(photo) {
  const role = (photo.role || '').toLowerCase();
  if (role.includes('hiệu trưởng') || role.includes('phó hiệu') || role.includes('bí thư')) {
    return 'Ban Giám hiệu';
  }
  if (role) return 'Giáo viên';
  // Có tên trên bảng tên nhưng chưa rõ chức danh vẫn là giáo viên/nhân viên nhà trường.
  if (photo.name && photo.name.trim()) return 'Giáo viên';
  return 'Chưa có chú thích';
}

/** Sắp xếp chân dung: Ban Giám hiệu trước (theo nhiệm kỳ), sau đó tới giáo viên. */
export function sortTeacherPhotos(photos) {
  const rank = (p) => (teacherGroup(p) === 'Ban Giám hiệu' ? 0 : teacherGroup(p) === 'Giáo viên' ? 1 : 2);
  const startYear = (p) => {
    const m = String(p.tenure || '').match(/(\d{4})/);
    return m ? Number(m[1]) : 9999;
  };
  return [...photos].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 0) return startYear(a) - startYear(b);
    return a.n - b.n;
  });
}
