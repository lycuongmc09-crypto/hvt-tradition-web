import { useMemo, useState } from 'react';
import { LUU_BUT_PAGES } from '../../data/gallery.js';
import Icon from '../Icons.jsx';
import SmartImage from '../SmartImage.jsx';
import PhotoLightbox from './PhotoLightbox.jsx';

/**
 * Lưu bút tuổi xanh — 73 trang viết tay của học sinh các khóa gửi thầy cô.
 * Giao diện "sổ lưu bút giấy cũ": thẻ giấy hơi nghiêng, viền stone, ấm và trang trọng.
 */

const FILTER_SIZE = 3;

/** Chia dải trang theo danh sách thực tế để thêm bớt ảnh không phải sửa nhãn. */
function makeFilters(list) {
  const sorted = (Array.isArray(list) ? list : [])
    .filter((p) => p && Number.isFinite(Number(p.n)))
    .sort((a, b) => Number(a.n) - Number(b.n));
  if (!sorted.length) {
    return [{ id: 'all', label: 'Tất cả', from: 1, to: Number.POSITIVE_INFINITY }];
  }
  const chunk = Math.ceil(sorted.length / FILTER_SIZE);
  const filters = [{ id: 'all', label: 'Tất cả', from: 1, to: Number.POSITIVE_INFINITY }];
  for (let i = 0; i < FILTER_SIZE; i += 1) {
    const slice = sorted.slice(i * chunk, (i + 1) * chunk);
    if (!slice.length) break;
    const from = Number(slice[0].n);
    const to = Number(slice[slice.length - 1].n);
    filters.push({
      id: `p${i + 1}`,
      label: from === to ? `Trang ${from}` : `Trang ${from}–${to}`,
      from,
      to,
    });
  }
  return filters;
}

/** Độ nghiêng xen kẽ của từng "trang giấy" trong lưới. */
const TILTS = ['motion-safe:-rotate-[1.2deg]', 'motion-safe:rotate-[0.8deg]', ''];

const LIGHTBOX_LABEL = 'Lưu bút tuổi xanh';

export default function LuuButGallery({ pages = LUU_BUT_PAGES, className = '' }) {
  const [filterId, setFilterId] = useState('all');
  const [view, setView] = useState('grid');
  const [index, setIndex] = useState(-1);

  const list = Array.isArray(pages) ? pages : [];
  const total = list.length;
  const filters = useMemo(() => makeFilters(list), [list]);

  const filtered = useMemo(() => {
    const range = filters.find((f) => f.id === filterId) || filters[0];
    return list.filter((p) => p && p.n >= range.from && p.n <= range.to);
  }, [list, filterId, filters]);

  const items = useMemo(
    () =>
      filtered.map((p) => ({
        src: p.src,
        thumb: p.thumb || p.src,
        alt: `Trang lưu bút số ${p.n} — chữ viết tay của học sinh gửi thầy cô`,
        title: `Trang ${p.n}`,
        meta: 'Lưu bút tuổi xanh',
      })),
    [filtered]
  );

  const firstPage = filtered.length ? filtered[0].n : 0;
  const lastPage = filtered.length ? filtered[filtered.length - 1].n : 0;

  const chooseFilter = (id) => {
    setFilterId(id);
    setIndex(-1);
  };

  const openAt = (i) => setIndex(i);
  const close = () => setIndex(-1);

  return (
    <section className={className} aria-labelledby="luu-but-title">
      {/* ── Tiêu đề ─────────────────────────────────────────────── */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
          Lưu bút tuổi xanh
          <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
        </p>
        <h2
          id="luu-but-title"
          className="mt-3 font-serif text-2xl font-bold leading-tight text-primary sm:text-3xl lg:text-4xl"
        >
          Những trang lưu bút gửi thầy cô
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Từng trang giấy kẻ dòng, từng nét chữ viết tay của học sinh các khóa đã được số hóa và
          lưu giữ tại Phòng Truyền Thống — món quà nhỏ gửi lại mái trường và những người thầy, người cô.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white/80 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
            <Icon name="letter" size={14} />
            {total} trang
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-paper px-3 py-1 text-xs font-medium text-muted">
            <Icon name="image" size={14} />
            Ảnh số hóa từ bản gốc
          </span>
        </div>
      </div>

      {/* ── Bộ lọc nhanh ────────────────────────────────────────── */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Lọc theo nhóm trang">
        {filters.map((f) => {
          const active = f.id === filterId;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => chooseFilter(f.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? 'border-primary bg-primary text-white shadow-card'
                  : 'border-stone-300 bg-white/70 text-ink hover:border-primary/50 hover:text-primary'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* ── Thanh công cụ ───────────────────────────────────────── */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/70 px-4 py-3 shadow-sm backdrop-blur-sm sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => openAt(0)}
            disabled={!filtered.length}
            className="btn-primary inline-flex items-center gap-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="play" size={16} filled />
            Đọc từ trang đầu
          </button>
          <p className="text-sm text-muted">
            {filtered.length ? (
              <>
                Trang <span className="font-semibold text-ink">{firstPage}</span>
                {' – '}
                <span className="font-semibold text-ink">{lastPage}</span>
                <span className="ml-1 text-xs">({filtered.length} trang)</span>
              </>
            ) : (
              'Không có trang nào'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-stone-200 bg-paper p-1" role="group" aria-label="Kiểu hiển thị">
          <button
            type="button"
            aria-pressed={view === 'grid'}
            onClick={() => setView('grid')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
              view === 'grid' ? 'bg-white font-semibold text-primary shadow-sm' : 'text-muted hover:text-primary'
            }`}
          >
            <Icon name="grid" size={15} />
            Lưới
          </button>
          <button
            type="button"
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
              view === 'list' ? 'bg-white font-semibold text-primary shadow-sm' : 'text-muted hover:text-primary'
            }`}
          >
            <Icon name="list" size={15} />
            Danh sách
          </button>
        </div>
      </div>

      {/* ── Nội dung ────────────────────────────────────────────── */}
      {!filtered.length ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-paper text-primary">
            <Icon name="letter" size={26} />
          </span>
          <p className="mt-4 font-semibold text-ink">Chưa có trang lưu bút nào</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Hiện chưa có trang lưu bút trong nhóm này. Hãy chọn &ldquo;Tất cả&rdquo; để xem toàn bộ {total} trang.
          </p>
        </div>
      ) : view === 'grid' ? (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {filtered.map((p, i) => (
            <li
              key={p.n}
              className={`${TILTS[i % 3]} motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:rotate-0`}
            >
              <button
                type="button"
                onClick={() => openAt(i)}
                aria-label={`Mở trang lưu bút số ${p.n}`}
                className="group relative block w-full overflow-hidden rounded-lg border border-stone-300 bg-white p-2 text-left shadow-card transition-shadow duration-300 hover:shadow-lift motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-stone-100">
                  <SmartImage
                    src={p.thumb || p.src}
                    alt={`Trang lưu bút số ${p.n}`}
                    size="thumb"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-2 top-2 rounded-sm bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary shadow-sm ring-1 ring-stone-200">
                    Trang {p.n}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center bg-primary/0 opacity-0 transition-opacity duration-300 group-hover:bg-primary/20 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-primary shadow-lift">
                      <Icon name="eye" size={14} />
                      Đọc
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-1 pb-0.5 pt-2 text-[11px] font-medium uppercase tracking-wide text-muted">
                  <Icon name="letter" size={12} className="text-accent" />
                  Lưu bút tuổi xanh
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-8 divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white/80 shadow-card">
          {filtered.map((p, i) => (
            <li key={p.n}>
              <div className="flex items-center gap-3 px-3 py-3 sm:gap-4 sm:px-5">
                <button
                  type="button"
                  onClick={() => openAt(i)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-4"
                  aria-label={`Mở trang lưu bút số ${p.n}`}
                >
                  <SmartImage
                    src={p.thumb || p.src}
                    alt=""
                    size="thumb"
                    className="h-[72px] w-[54px] flex-none rounded border border-stone-200 bg-stone-100 sm:h-20 sm:w-[60px]"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink sm:text-base">Trang {p.n}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      Lưu bút tuổi xanh · ảnh số hóa từ bản gốc
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openAt(i)}
                  className="btn-ghost flex-none text-xs sm:text-sm"
                >
                  <Icon name="eye" size={15} />
                  <span className="hidden sm:inline">Đọc trang này</span>
                  <span className="sm:hidden">Đọc</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {index >= 0 && index < items.length ? (
        <PhotoLightbox
          items={items}
          index={index}
          onClose={close}
          onIndexChange={setIndex}
          label={LIGHTBOX_LABEL}
        />
      ) : null}
    </section>
  );
}
