import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { VIDEO_COLLECTIONS } from '../data/videos.js';
import { drivePreviewUrl, driveThumbnailUrl, driveViewUrl } from '../lib/drive.js';
import Icon from './Icons.jsx';

const ALL_ID = 'all';

/** Video chỉ lưu id bộ sưu tập, nên cần tra ngược để lấy tiêu đề/mô tả đầy đủ. */
function collectionOf(video) {
  return VIDEO_COLLECTIONS.find((collection) => collection.id === video.collection) || null;
}

/** Trình phát Drive dạng modal: Esc, bấm nền để đóng, khóa cuộn trang khi mở. */
function PlayerModal({ video, onClose }) {
  const closeRef = useRef(null);
  const collection = collectionOf(video);
  const displayTitle = video.displayTitle || video.title;
  const meta = [video.className && `Lớp ${video.className}`, video.group, collection?.title]
    .filter(Boolean)
    .join(' · ');

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-stone-950/90 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-player-title"
      onClick={onClose}
    >
      <div className="w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-4 text-white">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              {collection?.shortTitle || 'Kho video tư liệu'}
            </p>
            <h3 id="video-player-title" className="mt-1 text-base font-semibold leading-snug sm:text-lg">
              {displayTitle}
            </h3>
            {meta && <p className="mt-1 text-xs text-blue-100/80">{meta}</p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="btn-ghost shrink-0 !border-white/25 !bg-white/10 !text-white"
          >
            <Icon name="close" size={18} /> Đóng
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black shadow-lift">
          <iframe
            src={drivePreviewUrl(video.driveId)}
            title={`Video: ${displayTitle}`}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="h-full w-full"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-blue-100/80">
            <Icon name="video" size={14} />
            Phát trực tiếp từ kho lưu trữ Google Drive của nhà trường
          </span>
          <a
            href={driveViewUrl(video.driveId)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent px-3 py-1.5 text-xs"
          >
            Mở trong Drive <Icon name="external" size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}

/** Thẻ video: ảnh đại diện lấy từ chính file Drive, toàn bộ thẻ là một nút. */
function VideoCard({ video, showCollection, onOpen }) {
  const collection = collectionOf(video);
  const meta = video.subtitle || video.note;
  const displayTitle = video.displayTitle || video.title;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Xem video: ${displayTitle}${video.className ? ` — Lớp ${video.className}` : ''}`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift focus-ring"
    >
      <span className="relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-dark">
        <img
          src={driveThumbnailUrl(video.driveId, 1000)}
          alt={displayTitle}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-primary-dark/80 via-primary-dark/20 to-transparent"
        />
        {video.className && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary shadow-sm">
            Lớp {video.className}
          </span>
        )}
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <span className="grid h-14 w-14 place-items-center rounded-full border border-white/60 bg-white/15 text-white backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-primary">
            <Icon name="play" size={26} filled />
          </span>
        </span>
      </span>

      <span className="flex flex-1 flex-col p-4 sm:p-5">
        {showCollection && collection && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-dark">
            {collection.shortTitle}
          </span>
        )}
        <span className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-ink">
          {displayTitle}
        </span>
        {meta && <span className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{meta}</span>}
        <span className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] font-medium uppercase tracking-wide text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="folder" size={13} />
            Google Drive
          </span>
          <Icon
            name="chevronRight"
            size={14}
            className="transition group-hover:translate-x-1 group-hover:text-primary"
          />
        </span>
      </span>
    </button>
  );
}

export default function VideoLibrary({
  className = '',
  collectionIds = null,
  title = 'Kho video tư liệu',
  eyebrow = 'Kho tư liệu số',
  description = 'Các thước phim, bài dự thi và bài giảng của nhà trường được nhúng trực tiếp từ kho lưu trữ Google Drive, xem ngay trên trình duyệt mà không cần tải về máy.',
  showFilters = true,
  limit = 0,
  onSeeAll = null,
  seeAllLabel = 'Xem tất cả video',
}) {
  const [activeId, setActiveId] = useState(ALL_ID);
  const [playing, setPlaying] = useState(null);
  const headingId = useId();

  const collections = useMemo(
    () =>
      collectionIds
        ? VIDEO_COLLECTIONS.filter((collection) => collectionIds.includes(collection.id))
        : VIDEO_COLLECTIONS,
    [collectionIds],
  );

  const activeCollection = useMemo(
    () => collections.find((collection) => collection.id === activeId) || null,
    [activeId, collections],
  );

  const allVideos = useMemo(
    () => collections.flatMap((collection) => collection.videos),
    [collections],
  );

  const videos = useMemo(() => {
    if (activeCollection) {
      return limit > 0 ? activeCollection.videos.slice(0, limit) : activeCollection.videos;
    }
    if (limit > 0 && limit < allVideos.length) {
      // Bản xem nhanh ưu tiên mỗi lớp một video, chia đều giữa các bộ sưu tập,
      // để trang chuyên mục không bị dồn toàn ảnh của một lớp.
      const picked = [];
      const seenClasses = new Set();
      const perCollection = Math.max(1, Math.ceil(limit / collections.length));
      for (const collection of collections) {
        let taken = 0;
        for (const video of collection.videos) {
          if (taken >= perCollection) break;
          const key = video.className || video.id;
          if (seenClasses.has(key)) continue;
          picked.push(video);
          seenClasses.add(key);
          taken += 1;
          if (picked.length >= limit) return picked;
        }
      }
      for (const collection of collections) {
        for (const video of collection.videos) {
          if (picked.includes(video)) continue;
          picked.push(video);
          if (picked.length >= limit) return picked;
        }
      }
      return picked;
    }
    return allVideos;
  }, [activeCollection, allVideos, collections, limit]);

  const closePlayer = useCallback(() => setPlaying(null), []);

  return (
    <section
      className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-card sm:p-7 lg:p-9 ${className}`}
      aria-labelledby={headingId}
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
          {eyebrow}
          <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
        </p>
        <h2
          id={headingId}
          className="mt-3 font-serif text-2xl font-bold leading-tight text-primary sm:text-3xl lg:text-4xl"
        >
          {title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{description}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-primary shadow-sm">
            <Icon name="video" size={14} />
            {allVideos.length} video
          </span>
          {collections.length > 1 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-paper px-3 py-1 text-xs font-medium text-muted">
              <Icon name="folder" size={14} />
              {collections.length} bộ sưu tập
            </span>
          )}
        </div>
      </div>

      {showFilters && collections.length > 1 && (
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
          role="group"
          aria-label="Lọc video theo bộ sưu tập"
        >
          {[{ id: ALL_ID, shortTitle: 'Tất cả' }, ...collections].map((collection) => {
            const active = collection.id === activeId;
            return (
              <button
                key={collection.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveId(collection.id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-ring ${
                  active
                    ? 'border-primary bg-primary text-white shadow-card'
                    : 'border-stone-300 bg-white text-ink hover:border-primary/50 hover:text-primary'
                }`}
              >
                {collection.shortTitle}
              </button>
            );
          })}
        </div>
      )}

      <p className="mx-auto mt-4 max-w-3xl text-center text-sm leading-relaxed text-muted">
        {activeCollection
          ? activeCollection.description
          : limit > 0
            ? `Một số video tiêu biểu trong ${allVideos.length} video của chuyên mục này.`
            : 'Chọn một bộ sưu tập để xem theo chủ đề, hoặc xem toàn bộ video của nhà trường trong cùng một danh sách.'}
      </p>

      {videos.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-stone-300 bg-paper px-4 py-8 text-center text-sm text-muted">
          Chuyên mục này chưa có video nào được đăng tải.
        </p>
      ) : (
        <ul className="mt-8 grid list-none grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {videos.map((video) => (
            <li key={video.id} className="flex">
              <VideoCard
                video={video}
                showCollection={!activeCollection && collections.length > 1}
                onOpen={() => setPlaying(video)}
              />
            </li>
          ))}
        </ul>
      )}

      {onSeeAll && (
        <div className="mt-7 text-center">
          <button
            type="button"
            onClick={onSeeAll}
            className="btn-ghost focus-ring inline-flex items-center gap-2"
          >
            {seeAllLabel}
            <Icon name="chevronRight" size={16} />
          </button>
        </div>
      )}

      {playing && <PlayerModal video={playing} onClose={closePlayer} />}
    </section>
  );
}
