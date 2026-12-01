import { useMemo, useState } from 'react';
import SmartImage from '../SmartImage.jsx';
import Icon from '../Icons.jsx';
import {
  FORUM_TAGS,
  decadeLabel,
  decadeOf,
  forumStats,
  initials,
  matchesQuery,
  reactionTotal,
  relativeTime,
  sortThreads,
  tagLabel,
  threadExcerpt,
} from '../../data/forum.js';

const SORTS = [
  { id: 'new', label: 'Mới nhất', icon: 'timeline' },
  { id: 'hot', label: 'Sôi nổi', icon: 'spark' },
  { id: 'loved', label: 'Được yêu', icon: 'heart' },
];

function ThreadCard({ thread, isAdmin, onOpen, onDelete, onPin, myReaction, eager }) {
  const hearted = Boolean(myReaction && myReaction.heart);
  return (
    <article
      className={
        'group relative overflow-hidden rounded-xl border bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift ' +
        (thread.pinned ? 'border-accent/45' : 'border-stone-200')
      }
    >
      {thread.pinned && <div className="absolute inset-x-0 top-0 h-1 bg-accent" aria-hidden="true" />}
      <div className="flex gap-4 p-4 sm:p-5">
        <div className="hidden shrink-0 sm:block">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-primary text-sm font-bold text-white ring-2 ring-accent/30">
            {initials(thread.author)}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-full bg-primary/5 px-2.5 py-1 font-semibold text-primary ring-1 ring-inset ring-primary/15">
              {tagLabel(thread.tag)}
            </span>
            {thread.official && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 font-bold text-accent-dark ring-1 ring-inset ring-accent/25">
                <Icon name="check" size={11} /> Ban biên tập
              </span>
            )}
            {thread.pinned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 font-bold text-primary">
                <Icon name="pin" size={11} /> Ghim
              </span>
            )}
            <time dateTime={thread.createdAt} className="ml-auto text-stone-500">
              {relativeTime(thread.createdAt)}
            </time>
          </div>

          <a
            href={'/ky-uc/' + thread.id}
            onClick={(event) => {
              event.preventDefault();
              onOpen(thread.id);
            }}
            className="mt-2 block text-lg font-bold leading-snug text-primary transition hover:text-accent-dark sm:text-xl"
          >
            {thread.title}
          </a>

          <p className="mt-1.5 line-clamp-3 text-[14.5px] leading-relaxed text-stone-700">
            {threadExcerpt(thread.body)}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
            <span className="font-semibold text-stone-800">{thread.author}</span>
            {thread.cohort && <span aria-hidden="true">·</span>}
            {thread.cohort && <span>Khóa {thread.cohort}</span>}
            <span className="ml-auto inline-flex items-center gap-1">
              <Icon name="chat" size={14} className="text-primary/70" />
              {thread.replies.length} hồi âm
            </span>
            <span className="inline-flex items-center gap-1">
              <Icon name="heart" size={14} className={hearted ? 'text-red-600' : 'text-primary/70'} filled={hearted} />
              {reactionTotal(thread)} cảm xúc
            </span>
          </div>

          {isAdmin && (
            <div className="mt-3 flex gap-2 border-t border-dashed border-stone-200 pt-3">
              <button
                type="button"
                onClick={() => onPin(thread.id)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-stone-300 px-2 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Icon name="pin" size={12} /> {thread.pinned ? 'Bỏ ghim' : 'Ghim bài'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Gỡ câu chuyện này khỏi diễn đàn?')) onDelete(thread.id);
                }}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-red-200 px-2 text-[11px] font-semibold text-red-700 hover:bg-red-50"
              >
                <Icon name="trash" size={12} /> Gỡ bài
              </button>
            </div>
          )}
        </div>

        {thread.image && (
          <a
            href={'/ky-uc/' + thread.id}
            onClick={(event) => {
              event.preventDefault();
              onOpen(thread.id);
            }}
            className="order-first h-24 w-24 shrink-0 self-start overflow-hidden rounded-lg border border-stone-200 bg-stone-50 sm:order-none sm:h-28 sm:w-28 lg:h-auto lg:w-36 xl:w-44"
            aria-label={'Đọc ' + thread.title}
          >
            <SmartImage
              src={thread.image}
              size="thumb"
              alt={thread.title}
              eager={eager}
              className="h-full w-full"
              imgClassName="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          </a>
        )}
      </div>
    </article>
  );
}

/**
 * Diễn đàn nhỏ "Ký ức trường xưa": đọc, tìm theo khóa, bày tỏ cảm xúc và hồi âm.
 * Dữ liệu local-first; phần giao diện không phụ thuộc backend.
 */
export default function ForumView({
  forum,
  onOpenThread,
  onCompose,
  isAdmin = false,
  onDeleteThread,
  onPinThread,
}) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('all');
  const [decade, setDecade] = useState('all');
  const [sort, setSort] = useState('new');
  const [visible, setVisible] = useState(6);

  const stats = useMemo(() => forumStats(forum), [forum]);
  const decades = useMemo(
    () =>
      Array.from(new Set(forum.threads.map((t) => decadeOf(t.cohort)).filter(Boolean))).sort(),
    [forum],
  );

  const tagCounts = useMemo(() => {
    const counts = {};
    forum.threads.forEach((t) => {
      counts[t.tag] = (counts[t.tag] || 0) + 1;
    });
    return counts;
  }, [forum]);

  const filtered = useMemo(() => {
    const list = forum.threads.filter((thread) => {
      if (tag !== 'all' && thread.tag !== tag) return false;
      if (decade !== 'all' && decadeOf(thread.cohort) !== decade) return false;
      return matchesQuery(thread, query);
    });
    return sortThreads(list, sort);
  }, [forum, tag, decade, query, sort]);

  const shown = filtered.slice(0, visible);
  const isForumEmpty = forum.threads.length === 0;
  const latest = sortThreads(forum.threads, 'new', { pinnedFirst: false }).slice(0, 3);

  const resetVisible = () => setVisible(6);

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-2xl bg-primary px-5 py-7 text-white shadow-card sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[24px] border-white/5" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-accent/10 blur-2xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            <Icon name="letter" size={14} /> Góc kết nối cựu học sinh
          </p>
          <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
            Mỗi câu chuyện, một mảnh thanh xuân
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-[15px]">
            Nơi các thế hệ thầy trò cùng kể lại chuyện lớp, chuyện trường và những người đã đi qua
            thanh xuân của mình. Bạn có thể đọc mà không cần đăng ký, gửi ký ức bằng một biểu mẫu
            ngắn và hồi âm với những câu chuyện khác.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onCompose} className="btn-accent">
              <Icon name="edit" size={16} /> Viết ký ức của bạn
            </button>
            <span className="text-xs text-blue-100/80">Không cần tài khoản · Có thể ẩn danh</span>
          </div>
        </div>

        <dl className="relative mt-6 grid max-w-xl grid-cols-3 gap-3 border-t border-white/15 pt-5">
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-blue-200">Câu chuyện</dt>
            <dd className="mt-0.5 text-2xl font-bold text-white">{stats.threads}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-blue-200">Hồi âm</dt>
            <dd className="mt-0.5 text-2xl font-bold text-white">{stats.replies}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-blue-200">Thập niên</dt>
            <dd className="mt-0.5 text-2xl font-bold text-white">{stats.decades}</dd>
          </div>
        </dl>
      </section>

      <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
        <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
        <span>
          <strong>Đang thử nghiệm:</strong> bài viết và hồi âm hiện được lưu trên trình duyệt của
          bạn. Khi nhà trường bật máy chủ, toàn bộ ký ức sẽ được chia sẻ cho mọi người.
        </span>
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-card sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    resetVisible();
                  }}
                  placeholder="Tìm theo tên, khóa học hoặc nội dung…"
                  aria-label="Tìm ký ức"
                  className="field-input pl-10 pr-9"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      resetVisible();
                    }}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-stone-500 hover:bg-stone-100"
                    aria-label="Xoá từ khoá"
                  >
                    <Icon name="close" size={15} />
                  </button>
                )}
              </div>

              <label className="sr-only" htmlFor="forum-decade">
                Lọc theo thập niên
              </label>
              <select
                id="forum-decade"
                value={decade}
                onChange={(event) => {
                  setDecade(event.target.value);
                  resetVisible();
                }}
                className="field-input sm:w-44"
              >
                <option value="all">Mọi thập niên</option>
                {decades.map((d) => (
                  <option key={d} value={d}>
                    {decadeLabel(d)}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTag('all');
                    resetVisible();
                  }}
                  aria-pressed={tag === 'all'}
                  className={
                    'min-h-[36px] flex-none rounded-full px-3 text-xs font-semibold transition ' +
                    (tag === 'all' ? 'bg-primary text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200')
                  }
                >
                  Tất cả · {forum.threads.length}
                </button>
                {FORUM_TAGS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTag(item.id);
                      resetVisible();
                    }}
                    aria-pressed={tag === item.id}
                    className={
                      'min-h-[36px] flex-none rounded-full px-3 text-xs font-semibold transition ' +
                      (tag === item.id ? 'bg-primary text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200')
                    }
                  >
                    {item.label} · {tagCounts[item.id] || 0}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-0.5 rounded-lg bg-stone-100 p-0.5" role="group" aria-label="Sắp xếp ký ức">
                {SORTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSort(item.id);
                      resetVisible();
                    }}
                    aria-pressed={sort === item.id}
                    className={
                      'inline-flex min-h-[40px] items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold transition ' +
                      (sort === item.id ? 'bg-white text-primary shadow-sm' : 'text-stone-600 hover:text-primary')
                    }
                  >
                    <Icon name={item.icon} size={12} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-stone-600" role="status" aria-live="polite">
              <strong className="text-primary">{filtered.length}</strong> câu chuyện phù hợp
            </p>
            {isAdmin && (
              <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-bold text-accent-dark">
                Chế độ quản trị
              </span>
            )}
          </div>

          {shown.length ? (
            <div className="space-y-4">
              {shown.map((thread, index) => (
                <ThreadCard
                  key={thread.id}
                  thread={thread}
                  isAdmin={isAdmin}
                  onOpen={onOpenThread}
                  onDelete={onDeleteThread}
                  onPin={onPinThread}
                  myReaction={forum.myReactions[thread.id]}
                  eager={index < 3}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white/70 px-6 py-14 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/5 text-primary">
                <Icon name="search" size={22} />
              </span>
              <p className="mt-3 font-bold text-primary">
                {isForumEmpty ? 'Diễn đàn chưa có câu chuyện nào' : 'Chưa tìm thấy câu chuyện phù hợp'}
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-stone-600">
                {isForumEmpty
                  ? 'Hãy là người đầu tiên kể lại một kỷ niệm dưới mái trường Hoàng Văn Thụ.'
                  : 'Thử một từ khoá khác, chọn thập niên khác — hoặc chính bạn có thể là người mở đầu câu chuyện cho khóa của mình.'}
              </p>
              <button type="button" onClick={onCompose} className="btn-primary mt-4">
                <Icon name="edit" size={16} /> Viết ký ức đầu tiên
              </button>
            </div>
          )}

          {visible < filtered.length && (
            <div className="pt-1 text-center">
              <button type="button" onClick={() => setVisible((v) => v + 6)} className="btn-ghost">
                Xem thêm {Math.min(6, filtered.length - visible)} câu chuyện
                <Icon name="arrowDown" size={16} />
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-accent/30 bg-gradient-to-br from-white to-amber-50/60 p-5 shadow-card">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-dark">
              <Icon name="spark" size={13} /> Góc tri ân
            </p>
            <h3 className="mt-2 font-bold leading-snug text-primary">
              Câu chuyện của bạn xứng đáng được kể
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Một kỷ niệm về thầy cô, một trò nghịch ngợm, một mùa thi — tất cả đều có chỗ ở đây.
            </p>
            <button type="button" onClick={onCompose} className="btn-primary mt-4 w-full">
              <Icon name="edit" size={16} /> Gửi ký ức
            </button>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold uppercase tracking-wide text-primary">Nội quy góc ký ức</h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-600">
              <li className="flex gap-2">
                <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent-dark" />
                Tôn trọng thầy cô, bạn bè và các thế hệ đi trước.
              </li>
              <li className="flex gap-2">
                <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent-dark" />
                Không đăng số điện thoại, địa chỉ hay thông tin riêng tư của người khác.
              </li>
              <li className="flex gap-2">
                <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent-dark" />
                Ban quản trị có thể biên tập, ghim hoặc gỡ bài để giữ không gian an toàn.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold uppercase tracking-wide text-primary">Ký ức mới nhất</h3>
            <ul className="mt-3 space-y-3">
              {latest.map((thread) => (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => onOpenThread(thread.id)}
                    className="group block w-full text-left"
                  >
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-stone-800 group-hover:text-primary">
                      {thread.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-stone-500">
                      {thread.author} · {relativeTime(thread.createdAt)}
                    </span>
                  </button>
                </li>
              ))}
              {!latest.length && (
                <li className="text-sm text-stone-600">Chưa có câu chuyện nào.</li>
              )}
            </ul>
          </section>

          <p className="px-1 text-[11px] leading-relaxed text-stone-500">
            Một số câu chuyện mở đầu do Ban biên tập sưu tầm và biên tập. Nội dung do bạn đọc gửi
            được lưu trên trình duyệt này.
          </p>
        </aside>
      </div>
    </div>
  );
}
