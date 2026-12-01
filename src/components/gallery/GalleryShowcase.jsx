import { TEACHER_PHOTOS, LUU_BUT_PAGES, TEACHER_COUNT, LUU_BUT_COUNT } from '../../data/gallery.js';
import Icon from '../Icons.jsx';

/**
 * GalleryShowcase — khối giới thiệu thư viện ảnh số hóa trên trang chủ.
 * Hai bộ sưu tập: chân dung thầy cô và các trang lưu bút viết tay.
 * Toàn bộ thẻ đều bấm được và điều hướng qua onSelectTab.
 */
const TEACHER_TAB = 'Thầy Cô Tiêu Biểu';
const LUU_BUT_TAB = 'Lưu bút';

const STRIP_ROTATIONS = [
  '-rotate-6',
  'rotate-2',
  '-rotate-3',
  'rotate-6',
  '-rotate-2',
  'rotate-3',
  '-rotate-6',
  'rotate-2',
];

const STRIP_OFFSETS = [
  'translate-y-0',
  'translate-y-2',
  '-translate-y-1',
  'translate-y-3',
  'translate-y-0',
  'translate-y-2',
  '-translate-y-1',
  'translate-y-1',
];

/** Trộn 2 ảnh thầy cô + 1 trang lưu bút, giữ thứ tự ổn định giữa các lần render. */
function buildStrip() {
  const t = TEACHER_PHOTOS;
  const l = LUU_BUT_PAGES;
  return [
    { photo: t[1] ?? t[0], kind: 'teacher' },
    { photo: t[2] ?? t[0], kind: 'teacher' },
    { photo: l[1] ?? l[0], kind: 'letter' },
    { photo: t[3] ?? t[0], kind: 'teacher' },
    { photo: l[2] ?? l[0], kind: 'letter' },
    { photo: t[4] ?? t[0], kind: 'teacher' },
    { photo: l[3] ?? l[0], kind: 'letter' },
    { photo: l[4] ?? l[0], kind: 'letter' },
  ].filter((item) => item.photo && item.photo.thumb);
}

function stripAlt(item) {
  if (item.kind === 'teacher') {
    return item.photo.name ? `Chân dung ${item.photo.name}` : `Chân dung thầy cô số ${item.photo.n}`;
  }
  return `Trang lưu bút số ${item.photo.n}`;
}

/** Một thẻ bộ sưu tập lớn: ảnh bìa 16/9 + overlay + nội dung + CTA. */
function CollectionCard({
  eyebrow,
  title,
  count,
  unit,
  description,
  photo,
  alt,
  icon,
  badge,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative block w-full overflow-hidden rounded-xl border border-white/15 bg-primary-dark text-left shadow-card outline-none transition-colors duration-300 hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-primary motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lift"
    >
      <span className="relative block aspect-[16/9] overflow-hidden bg-primary-dark">
        {photo ? (
          <img
            src={photo.src}
            srcSet={photo.thumb ? `${photo.thumb} 480w, ${photo.src} 1400w` : undefined}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-white/40">
            <Icon name="image" size={40} />
          </span>
        )}

        {/* Overlay navy đậm dần từ dưới lên, đủ tương phản cho chữ trắng. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-primary-dark via-primary-dark/80 to-primary-dark/10"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-primary-dark/50 via-transparent to-transparent"
        />

        {/* Nhãn số thứ tự bộ sưu tập */}
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-primary-dark/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm sm:left-5 sm:top-5">
          <Icon name={icon} size={13} className="text-accent" />
          {badge}
        </span>

        <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-accent sm:text-xs">
            {eyebrow}
          </span>

          <span className="mt-1.5 block text-lg font-semibold leading-snug text-white sm:mt-2 sm:text-2xl">
            {title}
          </span>

          <span className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl font-bold tabular-nums text-white sm:text-3xl">
              {count}
            </span>
            <span className="text-xs font-medium text-white/80 sm:text-sm">{unit}</span>
          </span>

          <span className="mt-2 hidden max-w-md text-sm leading-relaxed text-white/75 sm:block">
            {description}
          </span>

          <span className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-primary-dark sm:mt-4 sm:px-4 sm:py-2 sm:text-sm">
            Khám phá
            <Icon
              name="chevronRight"
              size={16}
              className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-0.5"
            />
          </span>
        </span>
      </span>
    </button>
  );
}

export default function GalleryShowcase({ onSelectTab = () => {} }) {
  const strip = buildStrip();
  const teacherCover = TEACHER_PHOTOS.find((p) => p && p.src && (p.name || '').trim()) || TEACHER_PHOTOS[0];
  const letterCover = LUU_BUT_PAGES[0];

  return (
    <section
      aria-labelledby="gallery-showcase-title"
      className="relative overflow-hidden rounded-2xl border border-accent/70 bg-primary px-5 py-10 text-white shadow-lift sm:px-8 sm:py-12 lg:px-12 lg:py-16"
    >
      {/* Hoa văn nền kiểu "bảo tàng số": lưới mảnh + khung kép + vòng trang trí. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 0%, rgba(201,162,39,0.18), transparent 45%), radial-gradient(circle at 100% 100%, rgba(255,255,255,0.08), transparent 40%)',
          }}
        />
        <div className="absolute inset-x-4 top-4 bottom-4 rounded-xl border border-white/10 sm:inset-x-6 sm:top-6 sm:bottom-6" />
        <div className="absolute -right-28 -top-28 h-72 w-72 rounded-full border border-accent/25" />
        <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full border border-white/10" />
        <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
      </div>

      <div className="relative">
        {/* Đầu khối */}
        <div className="max-w-3xl">
          <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent sm:text-xs">
            <span aria-hidden="true" className="h-px w-8 bg-accent/80" />
            Thư viện ảnh số hóa
          </p>

          <h2
            id="gallery-showcase-title"
            className="mt-3 text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl"
          >
            Hai bộ sưu tập vừa được đưa lên thư viện số
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Từ những khung ảnh và trang giấy đã ngả màu trong phòng truyền thống, nhà trường đã số hóa
            trọn vẹn hai bộ tư liệu quý. Mỗi bức chân dung và mỗi trang lưu bút giờ đây đều có thể được
            tra cứu, gìn giữ và chia sẻ tới các thế hệ học sinh hôm nay.
          </p>
        </div>

        {/* Hai thẻ bộ sưu tập */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:mt-10 lg:grid-cols-2 lg:gap-6">
          <CollectionCard
            eyebrow="Bộ sưu tập 01"
            badge="Chân dung"
            icon="teacher"
            title="Chân dung thầy cô"
            count={TEACHER_COUNT}
            unit="chân dung"
            description="Những người thầy, người cô đã đứng trên bục giảng và dìu dắt bao thế hệ học trò của nhà trường."
            photo={teacherCover}
            alt={teacherCover && teacherCover.name ? `Chân dung ${teacherCover.name}` : 'Chân dung thầy cô trong phòng truyền thống'}
            onClick={() => onSelectTab(TEACHER_TAB)}
          />

          <CollectionCard
            eyebrow="Bộ sưu tập 02"
            badge="Tư liệu viết tay"
            icon="letter"
            title="Trang lưu bút"
            count={LUU_BUT_COUNT}
            unit="trang lưu bút"
            description="Nét chữ còn vương mực tím, ghi lại lời dặn dò, kỷ niệm và tình cảm của thầy trò qua nhiều năm tháng."
            photo={letterCover}
            alt={letterCover ? `Trang lưu bút số ${letterCover.n}` : 'Trang lưu bút viết tay của nhà trường'}
            onClick={() => onSelectTab(LUU_BUT_TAB)}
          />
        </div>

        {/* Dải ảnh nhỏ kiểu băng dán ảnh */}
        {strip.length > 0 && (
          <div className="mt-9 border-t border-white/10 pt-7 sm:mt-10 sm:pt-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/65 sm:text-xs">
                Một thoáng trong kho tư liệu
              </p>
              <Icon name="image" size={16} className="shrink-0 text-accent/70" />
            </div>

            <div className="overflow-hidden">
              <ul
                aria-label="Một số ảnh tiêu biểu trong thư viện"
                className="flex items-center justify-center py-4"
              >
                {strip.map((item, index) => (
                  <li
                    key={`${item.kind}-${item.photo.n}`}
                    className={`group relative -ml-1.5 shrink-0 first:ml-0 sm:-ml-3 ${
                      index >= 5 ? 'hidden md:block' : ''
                    }`}
                  >
                    <figure
                      className={`w-[4.25rem] overflow-hidden rounded-sm border-2 border-white bg-white p-1 shadow-lift motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:z-10 motion-safe:hover:scale-105 motion-safe:hover:rotate-0 sm:w-24 lg:w-28 ${
                        STRIP_ROTATIONS[index % STRIP_ROTATIONS.length]
                      } ${STRIP_OFFSETS[index % STRIP_OFFSETS.length]}`}
                    >
                      <img
                        src={item.photo.thumb}
                        alt={stripAlt(item)}
                        loading="lazy"
                        decoding="async"
                        width={480}
                        height={480}
                        className="aspect-[3/4] w-full rounded-[2px] object-cover"
                      />
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Chân khối */}
        <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-white/70 sm:mt-3 sm:items-center sm:text-sm">
          <Icon name="info" size={15} className="mt-0.5 shrink-0 text-accent/80 sm:mt-0" />
          Ảnh được số hóa từ phòng truyền thống nhà trường.
        </p>
      </div>
    </section>
  );
}
