import { useEffect, useRef, useState } from 'react';
import SmartImage from '../SmartImage.jsx';
import Icon from '../Icons.jsx';
import {
  REACTIONS,
  initials,
  reactionTotal,
  relativeTime,
  tagLabel,
} from '../../data/forum.js';

function ReplyCard({ reply, canDelete, onDelete }) {
  return (
    <li className="flex gap-3">
      <div className="hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-stone-100 text-[11px] font-bold text-primary ring-1 ring-stone-200 sm:grid">
        {initials(reply.author)}
      </div>
      <div className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="font-bold text-stone-800">{reply.author}</span>
          {reply.cohort && <span className="text-stone-500">· Khóa {reply.cohort}</span>}
          {reply.official && (
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent-dark ring-1 ring-inset ring-accent/25">
              Ban biên tập
            </span>
          )}
          <time dateTime={reply.createdAt} className="ml-auto text-stone-500">
            {relativeTime(reply.createdAt)}
          </time>
        </div>
        <p className="mt-1.5 whitespace-pre-line text-[14.5px] leading-relaxed text-stone-700">
          {reply.body}
        </p>
        {canDelete && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Gỡ hồi âm này?')) onDelete(reply.id);
            }}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
          >
            <Icon name="trash" size={12} /> Gỡ hồi âm
          </button>
        )}
      </div>
    </li>
  );
}

/**
 * Trang chi tiết một câu chuyện ký ức: nội dung, cảm xúc, hồi âm và các bài liên quan.
 */
export default function ThreadView({
  thread,
  forum,
  isAdmin = false,
  onBack,
  onOpenThread,
  onReply,
  onDeleteReply,
  onDeleteThread,
  onPinThread,
  onReact,
  onCompose,
}) {
  const [author, setAuthor] = useState('');
  const [cohort, setCohort] = useState(thread.cohort || '');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);

  useEffect(() => {
    setCohort(thread.cohort || '');
    setBody('');
    setStatus('');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [thread.id]);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const myReaction = forum.myReactions[thread.id] || {};

  const submitReply = async (event) => {
    event.preventDefault();
    const clean = body.trim();
    if (clean.length < 10) {
      setStatus('Hồi âm cần ít nhất 10 ký tự.');
      return;
    }
    try {
      await onReply(thread.id, {
        author: author.trim() || 'Cựu học sinh',
        cohort: cohort.trim(),
        body: clean,
        official: isAdmin,
      });
      setBody('');
      setStatus('Đã gửi hồi âm. Cảm ơn bạn đã góp thêm một mảnh ký ức!');
    } catch (err) {
      setStatus(err && err.message ? err.message : 'Không gửi được hồi âm. Vui lòng thử lại.');
    }
  };

  const share = async () => {
    const url = window.location.origin + '/ky-uc/' + thread.id;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setStatus('Không sao chép được liên kết. Bạn có thể copy địa chỉ trên thanh trình duyệt.');
    }
  };

  const related = forum.threads
    .filter((t) => t.id !== thread.id)
    .sort((a, b) => {
      const sameA = a.tag === thread.tag ? 1 : 0;
      const sameB = b.tag === thread.tag ? 1 : 0;
      if (sameA !== sameB) return sameB - sameA;
      return new Date(b.createdAt) - new Date(a.createdAt);
    })
    .slice(0, 3);

  const paragraphs = thread.body.split(/\n{2,}/).filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary transition hover:bg-primary/5"
        >
          <Icon name="arrowLeft" size={17} /> Về diễn đàn ký ức
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCompose}
            className="btn-accent min-h-[40px] px-3 text-xs sm:text-sm"
          >
            <Icon name="edit" size={15} /> Viết ký ức
          </button>
          {isAdmin && (
            <>
              <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-bold text-accent-dark">
                Chế độ quản trị
              </span>
              <button
                type="button"
                onClick={() => onPinThread(thread.id)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Icon name="pin" size={13} /> {thread.pinned ? 'Bỏ ghim' : 'Ghim bài'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Gỡ câu chuyện này khỏi diễn đàn?')) onDeleteThread(thread.id);
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 text-[11px] font-semibold text-red-700 hover:bg-red-50"
              >
                <Icon name="trash" size={13} /> Gỡ bài
              </button>
            </>
          )}
        </div>
      </div>

      <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card">
        <header className="border-b border-stone-200 bg-paper px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-full bg-primary px-2.5 py-1 font-semibold text-white">
              {tagLabel(thread.tag)}
            </span>
            {thread.official && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 font-bold text-accent-dark ring-1 ring-inset ring-accent/25">
                <Icon name="check" size={11} /> Ban biên tập
              </span>
            )}
            {thread.pinned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 font-bold text-primary">
                <Icon name="pin" size={11} /> Câu chuyện được ghim
              </span>
            )}
            <time dateTime={thread.createdAt} className="ml-auto text-stone-500">
              {relativeTime(thread.createdAt)}
            </time>
          </div>

          <h2 className="mt-3 text-2xl font-bold leading-tight text-primary sm:text-3xl">
            {thread.title}
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-stone-600">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-xs font-bold text-white ring-2 ring-accent/30">
              {initials(thread.author)}
            </span>
            <span>
              <span className="block font-bold text-stone-800">{thread.author}</span>
              <span className="block text-xs">
                {thread.cohort ? 'Khóa ' + thread.cohort + ' · ' : ''}
                {thread.replies.length} hồi âm
              </span>
            </span>
          </div>
        </header>

        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <div className="max-w-[68ch] space-y-4 text-[15.5px] leading-[1.8] text-stone-800 sm:text-base">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>

          {thread.image && (
            <figure className="mt-6">
              <SmartImage
                src={thread.image}
                size="full"
                alt={thread.title}
                className="max-h-[560px] rounded-lg border border-stone-200 bg-stone-100"
                imgClassName="max-h-[560px] object-contain"
                eager
              />
              <figcaption className="mt-2 text-center text-xs text-stone-500">
                {thread.image.startsWith('idb:')
                  ? 'Ảnh do tác giả gửi.'
                  : 'Ảnh minh họa từ kho tư liệu phòng truyền thống.'}
              </figcaption>
            </figure>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
              Bạn cảm thấy thế nào?
            </span>
            {REACTIONS.map((reaction) => {
              const active = Boolean(myReaction[reaction.type]);
              const count = thread.reactions[reaction.type] || 0;
              return (
                <button
                  key={reaction.type}
                  type="button"
                  onClick={() => onReact(thread.id, reaction.type)}
                  aria-pressed={active}
                  className={
                    'inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ' +
                    (active
                      ? 'border-primary bg-primary text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-primary/40 hover:text-primary')
                  }
                >
                  <Icon name={reaction.icon} size={15} filled={active} />
                  {reaction.label}
                  <span className={active ? 'text-white/80' : 'text-stone-500'}>{count}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={share}
              className="ml-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 transition hover:border-primary/40 hover:text-primary"
            >
              <Icon name="share" size={15} /> {copied ? 'Đã sao chép' : 'Chia sẻ'}
            </button>
          </div>
        </div>
      </article>

      <section aria-labelledby="replies-title" className="rounded-2xl border border-stone-200 bg-paper p-5 shadow-card sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h3 id="replies-title" className="text-lg font-bold text-primary">
            {thread.replies.length} hồi âm
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-stone-500">
            <Icon name="heart" size={13} /> {reactionTotal(thread)} cảm xúc
          </span>
        </div>

        {thread.replies.length ? (
          <ul className="mt-4 space-y-3">
            {thread.replies.map((reply) => (
              <ReplyCard
                key={reply.id}
                reply={reply}
                canDelete={isAdmin}
                onDelete={(replyId) => onDeleteReply(thread.id, replyId)}
              />
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-lg border border-dashed border-stone-300 bg-white/70 px-4 py-8 text-center">
            <p className="font-semibold text-primary">Chưa có hồi âm nào</p>
            <p className="mt-1 text-sm text-stone-600">Hãy là người đầu tiên nối tiếp câu chuyện này.</p>
          </div>
        )}

        <form onSubmit={submitReply} className="mt-6 rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
          <h4 className="font-bold text-primary">Để lại hồi âm</h4>
          <p className="mt-0.5 text-xs text-stone-500">
            Bạn có thể dùng tên thật hoặc ẩn danh. Không đăng thông tin liên hệ riêng tư.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reply-author" className="field-label">Tên của bạn</label>
              <input
                id="reply-author"
                type="text"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                maxLength={60}
                placeholder="Có thể để trống"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="reply-cohort" className="field-label">Khóa học</label>
              <input
                id="reply-cohort"
                type="text"
                value={cohort}
                onChange={(event) => setCohort(event.target.value)}
                maxLength={40}
                placeholder="VD: K18 (2001–2004)"
                className="field-input"
              />
            </div>
          </div>

          <div className="mt-3">
            <label htmlFor="reply-body" className="field-label">Nội dung hồi âm</label>
            <textarea
              id="reply-body"
              value={body}
              onChange={(event) => {
                setBody(event.target.value);
                setStatus('');
              }}
              rows={4}
              maxLength={2000}
              placeholder="Chia sẻ điều câu chuyện này gợi nhớ trong bạn…"
              className="field-input resize-y leading-relaxed"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-stone-500" role="status" aria-live="polite">
              {status}
            </p>
            <button type="submit" className="btn-primary">
              <Icon name="send" size={15} /> Gửi hồi âm
            </button>
          </div>
        </form>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <div className="flex items-center justify-between gap-3">
            <h3 id="related-title" className="text-lg font-bold text-primary">Có thể bạn cũng muốn đọc</h3>
            <button type="button" onClick={onCompose} className="text-sm font-semibold text-primary hover:underline">
              Viết ký ức mới
            </button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenThread(item.id)}
                className="group rounded-xl border border-stone-200 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="text-[10px] font-bold uppercase tracking-wide text-accent-dark">
                  {tagLabel(item.tag)}
                </span>
                <span className="mt-1 line-clamp-2 block font-bold leading-snug text-primary group-hover:text-accent-dark">
                  {item.title}
                </span>
                <span className="mt-1.5 block text-xs text-stone-500">
                  {item.replies.length} hồi âm · {relativeTime(item.createdAt)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
