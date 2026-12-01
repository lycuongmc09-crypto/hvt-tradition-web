import Icon from '../Icons.jsx';
import {
  initials,
  relativeTime,
  sortThreads,
  tagLabel,
  threadExcerpt,
} from '../../data/forum.js';

/** Khối giới thiệu diễn đàn ký ức trên trang chủ — dẫn người đọc vào câu chuyện mới. */
export default function ForumTeaser({ forum, onSelectTab, onOpenThread, onCompose }) {
  const latest = sortThreads(forum.threads, 'new', { pinnedFirst: false }).slice(0, 3);
  if (!latest.length) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card">
      <div className="flex flex-col gap-4 border-b border-stone-200 bg-gradient-to-r from-paper to-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-dark">
            <Icon name="letter" size={14} /> Góc kết nối cựu học sinh
          </p>
          <h2 className="mt-1.5 text-xl font-bold text-primary sm:text-2xl">
            Ký ức trường xưa đang được viết tiếp
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onCompose} className="btn-accent">
            <Icon name="edit" size={15} /> Viết ký ức
          </button>
          <button type="button" onClick={() => onSelectTab('Ký ức trường xưa')} className="btn-ghost">
            Vào diễn đàn <Icon name="chevronRight" size={15} />
          </button>
        </div>
      </div>

      <div className="grid gap-0 sm:grid-cols-3">
        {latest.map((thread) => (
          <button
            key={thread.id}
            type="button"
            onClick={() => onOpenThread(thread.id)}
            className="group flex h-full flex-col border-b border-stone-200 p-5 text-left transition last:border-b-0 hover:bg-paper sm:border-b-0 sm:border-r sm:last:border-r-0"
          >
            <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-accent-dark">
              {tagLabel(thread.tag)}
              {thread.pinned && <Icon name="pin" size={11} />}
            </span>
            <span className="mt-2 line-clamp-2 font-bold leading-snug text-primary group-hover:text-accent-dark">
              {thread.title}
            </span>
            <span className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-stone-600">
              {threadExcerpt(thread.body, 130)}
            </span>
            <span className="mt-3 flex items-center gap-2 text-[11px] text-stone-600">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-[9px] font-bold text-white">
                {initials(thread.author)}
              </span>
              <span className="font-semibold text-stone-700">{thread.author}</span>
              <span aria-hidden="true">·</span>
              <span>{thread.replies.length} hồi âm</span>
              <span className="ml-auto">{relativeTime(thread.createdAt)}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
