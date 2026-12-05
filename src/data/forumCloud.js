import { supabase, getVisitorId } from '../lib/supabase.js';

/**
 * Lớp dữ liệu Supabase cho diễn đàn "Ký ức trường xưa".
 * Cùng hình dạng dữ liệu với lớp localStorage để UI không phải biết
 * dữ liệu đang nằm ở đâu: { version, threads, myReactions }.
 */

const KINDS = ['heart', 'spark', 'smile'];
const THREAD_SELECT =
  'id,title,body,author,cohort,tag,image_url,pinned,created_at,' +
  'replies(id,author,cohort,body,official,created_at),' +
  'reactions(thread_id,visitor_id,kind)';

function fail(error, fallback) {
  const message = error?.message || '';
  if (/row-level security|permission denied|JWT/i.test(message)) {
    throw new Error('Bạn cần đăng nhập quản trị để thực hiện thao tác này.');
  }
  throw new Error(fallback || message || 'Không kết nối được máy chủ dữ liệu.');
}

function mapReply(row) {
  return {
    id: row.id,
    author: row.author || 'Cựu học sinh',
    cohort: row.cohort || '',
    body: row.body,
    official: Boolean(row.official),
    createdAt: row.created_at,
  };
}

function mapThread(row, visitorId) {
  const reactions = { heart: 0, spark: 0, smile: 0 };
  const mine = {};
  for (const r of row.reactions || []) {
    if (KINDS.includes(r.kind)) {
      reactions[r.kind] += 1;
      if (r.visitor_id === visitorId) mine[r.kind] = true;
    }
  }
  return {
    thread: {
      id: row.id,
      title: row.title,
      body: row.body,
      author: row.author || 'Cựu học sinh',
      cohort: row.cohort || '',
      tag: row.tag,
      image: row.image_url || '',
      official: false,
      pinned: Boolean(row.pinned),
      createdAt: row.created_at,
      reactions,
      replies: (row.replies || [])
        .slice()
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        .map(mapReply),
    },
    mine,
  };
}

/** Tải toàn bộ diễn đàn từ Supabase. */
export async function fetchForumCloud() {
  const { data, error } = await supabase
    .from('threads')
    .select(THREAD_SELECT)
    .order('created_at', { ascending: false });
  if (error) fail(error, 'Không tải được diễn đàn từ máy chủ.');

  const visitorId = getVisitorId();
  const threads = [];
  const myReactions = {};
  for (const row of data || []) {
    const { thread, mine } = mapThread(row, visitorId);
    threads.push(thread);
    if (Object.keys(mine).length) myReactions[thread.id] = mine;
  }
  return { version: 1, threads, myReactions };
}

/** Upload ảnh lên Storage, trả về URL công khai. */
export async function uploadImageCloud(file) {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `threads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || 'jpg'}`;
  const { error } = await supabase.storage.from('site-images').upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type || 'image/jpeg',
  });
  if (error) fail(error, 'Không tải được ảnh lên máy chủ.');
  const { data } = supabase.storage.from('site-images').getPublicUrl(path);
  return data.publicUrl;
}

/** Đăng câu chuyện mới, trả về id vừa tạo. */
export async function createThreadCloud(payload) {
  const { data, error } = await supabase
    .from('threads')
    .insert({
      title: payload.title,
      body: payload.body,
      author: payload.author || 'Cựu học sinh',
      cohort: payload.cohort || '',
      tag: payload.tag || 'ngoi-truong',
      image_url: payload.image || '',
    })
    .select('id')
    .single();
  if (error) fail(error, 'Không gửi được câu chuyện. Vui lòng thử lại.');
  return data.id;
}

export async function createReplyCloud(threadId, payload) {
  const { error } = await supabase.from('replies').insert({
    thread_id: threadId,
    author: payload.author || 'Cựu học sinh',
    cohort: payload.cohort || '',
    body: payload.body,
    official: Boolean(payload.official),
  });
  if (error) fail(error, 'Không gửi được hồi âm. Vui lòng thử lại.');
}

export async function deleteThreadCloud(threadId) {
  const { error } = await supabase.from('threads').delete().eq('id', threadId);
  if (error) fail(error, 'Không gỡ được bài. Vui lòng thử lại.');
}

export async function deleteReplyCloud(replyId) {
  const { error } = await supabase.from('replies').delete().eq('id', replyId);
  if (error) fail(error, 'Không gỡ được hồi âm. Vui lòng thử lại.');
}

export async function setPinnedCloud(threadId, pinned) {
  const { error } = await supabase.from('threads').update({ pinned }).eq('id', threadId);
  if (error) fail(error, 'Không ghim được bài. Vui lòng thử lại.');
}

/** Bật/tắt một cảm xúc của khách hiện tại. */
export async function toggleReactionCloud(threadId, kind) {
  const visitorId = getVisitorId();
  const { data, error } = await supabase
    .from('reactions')
    .select('kind')
    .eq('thread_id', threadId)
    .eq('visitor_id', visitorId)
    .eq('kind', kind)
    .maybeSingle();
  if (error) fail(error, 'Không cập nhật được cảm xúc.');

  if (data) {
    const { error: delError } = await supabase
      .from('reactions')
      .delete()
      .eq('thread_id', threadId)
      .eq('visitor_id', visitorId)
      .eq('kind', kind);
    if (delError) fail(delError, 'Không bỏ được cảm xúc.');
    return false;
  }
  const { error: insError } = await supabase
    .from('reactions')
    .insert({ thread_id: threadId, visitor_id: visitorId, kind });
  if (insError) fail(insError, 'Không thả được cảm xúc.');
  return true;
}

/** Lắng nghe thay đổi realtime; trả về hàm huỷ đăng ký. */
export function subscribeForumCloud(onChange) {
  const channel = supabase
    .channel('hvt-forum')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'threads' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'replies' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reactions' }, onChange)
    .subscribe();
  return () => supabase.removeChannel(channel);
}
