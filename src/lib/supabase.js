import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Supabase chỉ bật khi có đủ URL + anon key trong biến môi trường.
 * Nếu thiếu, toàn bộ app tự quay về chế độ lưu cục bộ (localStorage/IndexedDB)
 * để không bao giờ trắng trang khi chưa cấu hình.
 */
export const supabase = url && key ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;

export const isSupabaseEnabled = Boolean(supabase);

/** Lấy visitor id ẩn danh, ổn định theo từng trình duyệt (dùng cho reaction). */
export function getVisitorId() {
  const KEY = 'hvt_visitor_id';
  let id = '';
  try {
    id = localStorage.getItem(KEY) || '';
  } catch {
    id = '';
  }
  if (!id) {
    id = 'v-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* trình duyệt chặn lưu trữ: dùng id tạm trong phiên */
    }
  }
  return id;
}
