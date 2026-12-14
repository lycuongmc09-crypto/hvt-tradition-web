import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../Icons.jsx';
import SmartImage from '../SmartImage.jsx';
import { TEACHER_PHOTOS, teacherGroup, sortTeacherPhotos } from '../../data/gallery.js';
import PhotoLightbox from './PhotoLightbox.jsx';

/** Bỏ dấu tiếng Việt để tìm kiếm không dấu vẫn khớp có dấu. */
function normalize(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

const GROUP_ORDER = ['Ban Giám hiệu', 'Giáo viên', 'Chưa có chú thích'];

function displayName(photo) {
  return photo.name?.trim() || `Chân dung số ${photo.n}`;
}

function displayMeta(photo) {
  return [photo.role, photo.tenure].filter((v) => v && v.trim()).join(' · ');
}

export default function TeacherGallery({ photos = TEACHER_PHOTOS, className = '' }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('Tất cả');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const gridRef = useRef(null);

  // Ban Giám hiệu trước, rồi giáo viên có tên, cuối cùng là ảnh chưa chú thích.
  const sorted = useMemo(() => sortTeacherPhotos(photos), [photos]);
  const total = sorted.length;

  const groups = useMemo(() => {
    const counts = new Map();
    sorted.forEach((photo) => {
      const g = teacherGroup(photo);
      counts.set(g, (counts.get(g) || 0) + 1);
    });
    const ordered = GROUP_ORDER.filter((g) => counts.has(g)).map((g) => ({ name: g, count: counts.get(g) }));
    // Nhóm lạ (nếu dữ liệu thay đổi) vẫn được hiển thị, không bị bỏ sót.
    counts.forEach((count, name) => {
      if (!GROUP_ORDER.includes(name)) ordered.push({ name, count });
    });
    return ordered;
  }, [sorted]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return sorted.filter((photo) => {
      if (group !== 'Tất cả' && teacherGroup(photo) !== group) return false;
      if (!q) return true;
      return normalize(photo.name).includes(q);
    });
  }, [sorted, query, group]);

  const isFiltered = query.trim() !== '' || group !== 'Tất cả';

  const resetFilters = () => {
    setQuery('');
    setGroup('Tất cả');
  };

  const items = useMemo(
    () =>
      filtered.map((photo) => ({
        src: photo.src,
        thumb: photo.thumb || photo.src,
        alt: photo.name?.trim() ? `Chân dung ${photo.name}` : `Chân dung thầy cô số ${photo.n}`,
        title: displayName(photo),
        meta: displayMeta(photo) || teacherGroup(photo),
      })),
    [filtered],
  );

  // Reveal nhẹ khi cuộn. `.reveal` mặc định đã hiển thị nên ảnh không bao giờ
  // bị vô hình nếu JS lỗi; chỉ cần IntersectionObserver để thêm hiệu ứng.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.04 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openAt = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  return (
    <section className={`bg-paper ${className}`} aria-labelledby="teacher-gallery-title">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Tiêu đề */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Tư liệu số hóa
            </p>
            <h2
              id="teacher-gallery-title"
              className="mt-2 font-serif text-2xl font-bold tracking-tight text-primary sm:text-3xl"
            >
              Chân dung thầy cô
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Tuyển tập ảnh chân dung các thầy cô được số hóa từ những khung hình trưng bày tại
              phòng truyền thống nhà trường. Mỗi bức ảnh là một phần ký ức được gìn giữ qua nhiều
              thế hệ.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-sm font-semibold text-primary sm:self-auto">
            <Icon name="image" size={16} />
            {total} chân dung
          </span>
        </div>

        {/* Tìm kiếm + lọc */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-sm">
              <Icon
                name="search"
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên thầy cô…"
                aria-label="Tìm kiếm chân dung thầy cô theo tên"
                className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-primary focus:ring-2 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Xoá nội dung tìm kiếm"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Icon name="close" size={15} />
                </button>
              )}
            </div>

            <p className="text-sm text-muted sm:ml-auto" aria-live="polite">
              {filtered.length === total
                ? `${total} chân dung`
                : `${filtered.length} / ${total} chân dung`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo nhóm chân dung">
            <button
              type="button"
              onClick={() => setGroup('Tất cả')}
              aria-pressed={group === 'Tất cả'}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition ${
                group === 'Tất cả'
                  ? 'border-primary bg-primary text-white shadow-sm'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-primary/40 hover:bg-stone-50'
              }`}
            >
              Tất cả
              <span className={group === 'Tất cả' ? 'text-white/70' : 'text-stone-400'}>{total}</span>
            </button>
            {groups.map(({ name, count }) => {
              const active = group === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setGroup(name)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition ${
                    active
                      ? 'border-primary bg-primary text-white shadow-sm'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-primary/40 hover:bg-stone-50'
                  }`}
                >
                  {name}
                  <span className={active ? 'text-white/70' : 'text-stone-400'}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lưới ảnh */}
        {filtered.length > 0 ? (
          <>
            <ul
              ref={gridRef}
              className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5"
            >
              {filtered.map((photo, index) => {
                const name = displayName(photo);
                const meta = displayMeta(photo);
                return (
                  <li
                    key={photo.n ?? photo.src}
                    className={`reveal ${revealed ? 'is-visible' : ''}`}
                    style={revealed ? { animationDelay: `${Math.min(index, 15) * 35}ms` } : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => openAt(index)}
                      aria-label={`Xem ảnh: ${name}`}
                      className="group block w-full rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                    >
                      <div className="rounded-sm border border-stone-200/80 bg-white p-1.5 shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
                        <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
                          <SmartImage
                            src={photo.thumb || photo.src}
                            alt={photo.name?.trim() ? `Chân dung ${photo.name}` : `Chân dung thầy cô số ${photo.n}`}
                            size="thumb"
                            className="h-full w-full"
                            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/95 via-stone-950/55 to-transparent px-2.5 pb-2.5 pt-10">
                            <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-white">
                              {name}
                            </p>
                            {meta && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/80">
                                {meta}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {isFiltered && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-primary/25 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Icon name="grid" size={16} />
                  Xem tất cả {total} ảnh
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/70 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-stone-400">
              <Icon name="search" size={22} />
            </span>
            <p className="mt-4 font-semibold text-primary">Không tìm thấy chân dung phù hợp</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {query.trim()
                ? `Không có kết quả cho “${query.trim()}”. Thử tên khác hoặc xoá bộ lọc.`
                : 'Nhóm này hiện chưa có ảnh. Hãy chọn nhóm khác hoặc xem toàn bộ bộ sưu tập.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Icon name="close" size={16} />
              Xoá bộ lọc
            </button>
          </div>
        )}
      </div>

      {lightboxIndex !== null && items[lightboxIndex] && (
        <PhotoLightbox
          items={items}
          index={lightboxIndex}
          onClose={closeLightbox}
          onIndexChange={setLightboxIndex}
          label="Chân dung thầy cô"
        />
      )}
    </section>
  );
}
