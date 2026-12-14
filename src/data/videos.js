// ---------------------------------------------------------------------------
// src/data/videos.js — Kho video tư liệu của nhà trường
// ---------------------------------------------------------------------------
// Video được nhúng trực tiếp từ Google Drive (không tải về máy chủ), nên dung
// lượng website không tăng. Mỗi video chỉ cần ID file Drive là đủ để phát và
// lấy ảnh đại diện.
//
// Thêm video mới: thêm một object { id, driveId, title, className, group } vào
// đúng bộ sưu tập bên dưới. driveId lấy từ link chia sẻ của Drive.
// ---------------------------------------------------------------------------

/** Video tổng kết thành tích nhà trường (do giáo viên chia sẻ). */
const ACHIEVEMENT_VIDEOS = [
  {
    id: 'thanh-tich-2026',
    driveId: '1Qi6AeZRAdW-8C8sckyHCODAzU6TE6G6E',
    title: '10 thành tích nổi bật của nhà trường — năm học 2026–2027',
    note: 'Video tổng kết được trình chiếu tại Hội nghị viên chức nhà trường.',
  },
  {
    id: 'thanh-tich-2024',
    driveId: '1yzdWoSEZmCz7oQ_Gz-iT4NNtsstrW53b',
    title: '10 thành tích của trường — năm học 2024–2025',
    note: 'Tư liệu tổng kết thành tích và hoạt động tiêu biểu của nhà trường.',
  },
];

/** Cuộc thi "Người giới thiệu hay nhất về di sản thế giới Yên Tử" năm 2026. */
const YEN_TU_VIDEOS = [
  { id: 'yt-10a1', driveId: '1eca-KIaZY46E2wrzH2M9MM7Fhn1o2xMA', className: '10A1', title: 'Bài dự thi lớp 10A1' },
  { id: 'yt-10a2', driveId: '1ScTT-nW5JOmE0Q_6c05C3a1Bnze737V5', className: '10A2', title: 'Bài dự thi lớp 10A2' },
  { id: 'yt-11a2', driveId: '17cA4Me8zfJVkeS6JOaWZXe5P2qd2UzNd', className: '11A2', title: 'Bài dự thi lớp 11A2' },
  { id: 'yt-12a1', driveId: '1aE-cpiNXZdAHM1TEIpXIll-D9CFG2luI', className: '12A1', title: 'Bài dự thi lớp 12A1' },
  { id: 'yt-12a3', driveId: '1cyDsjJirFZbXG5thy1vCN3pZSQY_5CdN', className: '12A3', title: 'Bài dự thi lớp 12A3' },
  { id: 'yt-12a4-1', driveId: '1zcdcELwyq3pJeYX0lngU2M_GXakauHKa', className: '12A4', title: 'Bài dự thi lớp 12A4' },
  { id: 'yt-12a4-2', driveId: '1AtvBf0Pex6aOoDryfANhfCEuAKOThHE-', className: '12A4', title: 'Bài dự thi lớp 12A4 — tiết mục hai' },
  { id: 'yt-thuy-trang', driveId: '1z9xZ-l8JDkzNvRsjLL9sh39MJAlWQnBn', className: '11A1', title: 'Lê Thuỳ Trang — lớp 11A1' },
  { id: 'yt-quynh-chi', driveId: '14vww_nEpNZKOXTiVwpLS7Wl0rHiR6wQa', className: '10A3', title: 'Nguyễn Quỳnh Chi — lớp 10A3' },
  { id: 'yt-thanh-xuan', driveId: '1xrF6Q8koitxnwvI2r9r_1OGUEKmAWjZO', className: '10A3', title: 'Trương Thị Thanh Xuân — lớp 10A3' },
  { id: 'yt-lam-anh', driveId: '1cqZccHMAzOJ5bzQe7AV3kgjZgh-gss28', className: '10A3', title: 'Tô Lam Anh — lớp 10A3' },
  { id: 'yt-ngoc-mai', driveId: '124LkgKnCS0QnI01K-TKN9js-PAQd1sya', className: '11A1', title: 'Đào Ngọc Mai — lớp 11A1' },
  { id: 'yt-10a5', driveId: '1klOCQelEyH0WjRLAYpyVeELSHRtgFf4W', className: '10A5', title: 'Bài dự thi lớp 10A5' },
  { id: 'yt-10a6', driveId: '1Rd2c1kRuQV79IEppFvQwkpue1rF1l1cK', className: '10A6', title: 'Bài dự thi lớp 10A6' },
  { id: 'yt-10a7', driveId: '1ejUk4rkJQ1M_PVVOEuia_N-E19gIoCNQ', className: '10A7', title: 'Bài dự thi lớp 10A7' },
  { id: 'yt-11a3', driveId: '1kzSRsFp2v6WMbvO9f0ykfurKSP8MdHRv', className: '11A3', title: 'Bài dự thi lớp 11A3' },
  { id: 'yt-11a5', driveId: '1x7EDjLUZZtiqwY_4ZJYjklG4n3Mh5zJG', className: '11A5', title: 'Bài dự thi lớp 11A5' },
  { id: 'yt-11a6', driveId: '11eK6vOL6PbG4Fj_InCSfM9CoPnH5T_Em', className: '11A6', title: 'Bài dự thi lớp 11A6' },
  { id: 'yt-12a2', driveId: '1KgJFRhHL2LKuQru3xL30HWmn88b5DfJS', className: '12A2', title: 'Bài dự thi lớp 12A2' },
  { id: 'yt-12a6', driveId: '16-fn-cT2EZHQs2uYVBT1aKMLe9OQdLql', className: '12A6', title: 'Bài dự thi lớp 12A6' },
  { id: 'yt-ngan', driveId: '1HqHLIJhlbCjBvmWxbu5gHBP4a28BIkek', title: 'Video ngắn giới thiệu về Yên Tử' },
];

/** Bài giảng Giáo dục địa phương của các lớp 10A1 – 10A7. */
const GDDP_VIDEOS = [
  { id: 'gddp-10a1-1', driveId: '1lU2gC6TPeIb3w7iNWI83YyAqbjXHyyHu', className: '10A1', group: 'Nhóm 1' },
  { id: 'gddp-10a1-2', driveId: '1OAwQ9D8zaA37YL8Z2-g5lIP2brkJbW7U', className: '10A1', group: 'Nhóm 2' },
  { id: 'gddp-10a1-3', driveId: '15wXVVT4LdqGOTxi4_CGp3KdsVP5Icx4B', className: '10A1', group: 'Nhóm 3' },
  { id: 'gddp-10a1-4', driveId: '1O13C650ke37XPfED2Z5fsf4pTZ5H1Qly', className: '10A1', group: 'Nhóm 4' },
  { id: 'gddp-10a1-5', driveId: '1mXWilYVaEjy0GXiw9Ad8ZjoBhn4jQkJO', className: '10A1', group: 'Nhóm 5' },
  { id: 'gddp-10a1-6', driveId: '1eFt9CjHWbcKb7ePq-uFG_cP46y0rfDYk', className: '10A1', group: 'Nhóm 6' },

  { id: 'gddp-10a2-1', driveId: '1_PDkxHYxC1x9QjALBM2HDtFX8eZZwf6Y', className: '10A2', group: 'Tổ 1 — Nhóm 1' },
  { id: 'gddp-10a2-2', driveId: '1872tog9S9hBF7gZ-1UXWoEb6XhgknnQJ', className: '10A2', group: 'Nhóm 2' },
  { id: 'gddp-10a2-4', driveId: '1OF1OkWuZwRf4VQqz0J6RaxRZuvEzxoL7', className: '10A2', group: 'Tổ 2 — Nhóm 4' },
  { id: 'gddp-10a2-5', driveId: '1zZI5A4UH4pN_YH6Hw1OSF66qXP1vXGnz', className: '10A2', group: 'Nhóm 5' },
  { id: 'gddp-10a2-6', driveId: '1l600iQhfAsR-ghzAInuArTC07iT5u-EI', className: '10A2', group: 'Nhóm 6' },

  { id: 'gddp-10a3-1', driveId: '11uab_ktPgY6SChiPJ0WZh5OSAKe5y5bX', className: '10A3', group: 'Tổ 1 — Nhóm 1' },
  { id: 'gddp-10a3-2', driveId: '1VNqxy9fVOt0mRnhPQnZY1RfH27ZA4V0z', className: '10A3', group: 'Nhóm 2' },
  { id: 'gddp-10a3-3', driveId: '1QTNs81R3lfp09k0u2BRTK11Z3qQmWQOA', className: '10A3', group: 'Nhóm 3' },
  { id: 'gddp-10a3-4a', driveId: '1FB5MlItyBzHF27T3MdM2TdxRdVVKi-zy', className: '10A3', group: 'Nhóm 4' },
  { id: 'gddp-10a3-4b', driveId: '1xk_c27iA4S9F_gVoTwdASfMTfnjgM87_', className: '10A3', group: 'Nhóm 4 — tiết mục hai' },
  { id: 'gddp-10a3-5', driveId: '1ZkxL34BwGXyRBNBp8mBiVBDP0tyZl7V_', className: '10A3', group: 'Nhóm 5' },
  { id: 'gddp-10a3-6', driveId: '1p9VpGd0e0ZEzak3iKq3un0t_cO98aIc_', className: '10A3', group: 'Nhóm 6' },

  { id: 'gddp-10a4-1', driveId: '1h8x9f9kTdZfHNwNWCN8g46W54zOhJ0JE', className: '10A4', group: 'Nhóm 1' },
  { id: 'gddp-10a4-2', driveId: '1WbjxaxKDVhxCKMq46VY7h6ZdhaJ1lpBi', className: '10A4', group: 'Nhóm 2' },
  { id: 'gddp-10a4-3', driveId: '1MDRF3WRXYiOQaQNXKkJDMayZKrq5F1_x', className: '10A4', group: 'Nhóm 3' },
  { id: 'gddp-10a4-4', driveId: '1hjQ4TLGmor3_8DUkPTwbTVRG3T3paESt', className: '10A4', group: 'Tổ 2 — Nhóm 4' },
  { id: 'gddp-10a4-6', driveId: '1VjkT66NgB4ijDm-Ppz5c9-BcWt3sNH6Y', className: '10A4', group: 'Nhóm 6' },

  { id: 'gddp-10a5-1', driveId: '1POl3OvBXatrM2qsTDtZrhNLZd0zFjTcN', className: '10A5', group: 'Nhóm 1' },
  { id: 'gddp-10a5-2', driveId: '1rdEcMnzj-Bmqo96eFWEgDR2PeWfPF4Vl', className: '10A5', group: 'Nhóm 2' },
  { id: 'gddp-10a5-3', driveId: '1kPegPAKbg7uVQ9LmOe_dx6ebJqQhbYAc', className: '10A5', group: 'Nhóm 3' },
  { id: 'gddp-10a5-4', driveId: '1TcSMhztAFIe2OtIKuB6DJLaO57_OWou5', className: '10A5', group: 'Nhóm 4' },
  { id: 'gddp-10a5-5', driveId: '1F9RdPTttqEXHpAK2gdVP0foG_Lj3nL98', className: '10A5', group: 'Nhóm 5' },
  { id: 'gddp-10a5-6', driveId: '1uny00pEncA6VyRumDlPgHSBVd-c5t7sc', className: '10A5', group: 'Nhóm 6' },

  { id: 'gddp-10a6-1', driveId: '1_ZQubjvqqOFhya72I2i-H8GbjIKdpim5', className: '10A6', group: 'Nhóm 1' },
  { id: 'gddp-10a6-2', driveId: '1TXfuJjo6bCUqxSGfFcMhhcDRZuMt2mNs', className: '10A6', group: 'Nhóm 2 — dân tộc Tày' },
  { id: 'gddp-10a6-3', driveId: '1urfQyNvaLtXJOYANM7UtCaXgFzeKLtCV', className: '10A6', group: 'Nhóm 3' },
  { id: 'gddp-10a6-4', driveId: '1zUid7pQ1WwHXjM3dDeCJfqXSB8BnNt15', className: '10A6', group: 'Nhóm 4' },
  { id: 'gddp-10a6-5', driveId: '1Yon6Gg7Ucfksu8yMvSQ8BnC4b6d7CU7Q', className: '10A6', group: 'Nhóm 5' },
  { id: 'gddp-10a6-6', driveId: '19J9Q3kxKF0dm7vHcDj-ixGRIf4Qhsflv', className: '10A6', group: 'Nhóm 6' },

  { id: 'gddp-10a7-2', driveId: '1_jWKfgT9yguhkNbLD8FfSOs88hMnTDiR', className: '10A7', group: 'Nhóm 2' },
  { id: 'gddp-10a7-3', driveId: '1_SmD56_dp2fKGlxehul_R1ZHIFCQgqY4', className: '10A7', group: 'Nhóm 3' },
  { id: 'gddp-10a7-4', driveId: '1ww2OuKe9HOgtiuNvhqe1fmKerSf0u70v', className: '10A7', group: 'Nhóm 4' },
  { id: 'gddp-10a7-5', driveId: '1n5JoXT2MK_QDriLqgg-JY01_DMY-ZgVK', className: '10A7', group: 'Nhóm 5 — dân tộc Kinh' },
];

/** Bỏ tên lớp khỏi tiêu đề hiển thị vì lớp đã có nhãn riêng trên ảnh và trong modal. */
function withoutClassName(title, className) {
  if (!className) return title;
  return title
    .replace(new RegExp(`\\s*[—–-]?\\s*Lớp\\s+${className}\\b`, 'gi'), '')
    .replace(/\s*[—–-]\s*$/, '')
    .trim();
}

function makeVideos(list, collectionId) {
  return list.map((v) => {
    const title = v.title || `${v.group || 'Bài dự thi'} — Lớp ${v.className}`;
    return {
      ...v,
      collection: collectionId,
      title,
      displayTitle: withoutClassName(title, v.className),
      // Lớp đã hiển thị ở nhãn trên ảnh và trong modal, không lặp lại ở dòng mô tả.
      subtitle: v.title ? v.group || '' : '',
    };
  });
}

export const VIDEO_COLLECTIONS = [
  {
    id: 'thanh-tich',
    title: 'Thành tích & Khen thưởng',
    shortTitle: 'Thành tích',
    description:
      'Các video tổng kết 10 thành tích nổi bật của nhà trường qua từng năm học, ghi lại những dấu ấn tiêu biểu của thầy và trò Hoàng Văn Thụ.',
    videos: makeVideos(ACHIEVEMENT_VIDEOS, 'thanh-tich'),
  },
  {
    id: 'yen-tu',
    title: 'Người giới thiệu về Yên Tử 2026',
    shortTitle: 'Yên Tử 2026',
    description:
      'Các bài dự thi của học sinh toàn trường trong cuộc thi giới thiệu di sản thế giới Yên Tử năm 2026.',
    videos: makeVideos(YEN_TU_VIDEOS, 'yen-tu'),
  },
  {
    id: 'gddp',
    title: 'Bài giảng Giáo dục địa phương',
    shortTitle: 'Giáo dục địa phương',
    description:
      'Sản phẩm học tập môn Giáo dục địa phương của học sinh các lớp 10A1 – 10A7, ghi lại những hiểu biết và tình cảm với quê hương Quảng Ninh.',
    videos: makeVideos(GDDP_VIDEOS, 'gddp'),
  },
];

/**
 * Phân loại video theo hai chuyên mục nội dung của website.
 * Video & Tư Liệu vẫn hiển thị toàn bộ kho; hai chuyên mục dưới đây chỉ
 * trích ra phần phù hợp để người xem không phải tự lọc.
 */
export const VIDEO_SECTION_IDS = {
  thanhTich: ['thanh-tich'],
  hoatDong: ['yen-tu', 'gddp'],
};

function countVideosIn(ids) {
  return VIDEO_COLLECTIONS.filter((collection) => ids.includes(collection.id)).reduce(
    (sum, collection) => sum + collection.videos.length,
    0,
  );
}

export const VIDEO_SECTION_COUNTS = {
  thanhTich: countVideosIn(VIDEO_SECTION_IDS.thanhTich),
  hoatDong: countVideosIn(VIDEO_SECTION_IDS.hoatDong),
};

export const VIDEO_COUNT = VIDEO_COLLECTIONS.reduce((sum, c) => sum + c.videos.length, 0);
