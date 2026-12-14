import Icon from '../Icons.jsx';
import SmartImage from '../SmartImage.jsx';
import { PRINCIPALS } from '../../data/gallery.js';

/**
 * PrincipalTimeline — dải "Ban Giám hiệu qua các thời kỳ".
 * Thiết kế kiểu bảo tàng: nền navy, trục thời gian ngang trên desktop,
 * danh sách dọc có đường kẻ bên trái trên mobile.
 */
function portraitAlt(principal) {
  const name = principal.name?.trim();
  if (!name) return 'Chân dung Hiệu trưởng nhà trường';
  return principal.tenure
    ? `Chân dung ${name}, Hiệu trưởng nhiệm kỳ ${principal.tenure}`
    : `Chân dung ${name}`;
}

function displayRole(principal) {
  return principal.role?.trim() || 'Hiệu trưởng';
}

/** Khung chân dung: viền trắng, ring vàng, mở ảnh gốc ở tab mới. */
function Portrait({ principal, className = '', sizes }) {
  return (
    <a
      href={typeof principal.src === 'string' && !principal.src.startsWith('idb:') ? principal.src : undefined}
      target="_blank"
      rel="noreferrer"
      title={`Xem ảnh lớn: ${principal.name || 'chân dung'}`}
      className={`group relative z-10 block shrink-0 rounded-[3px] border-2 border-white bg-white p-1 shadow-lift ring-1 ring-accent/50 outline-none motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 hover:ring-2 hover:ring-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary ${className}`}
    >
      <SmartImage
        src={principal.thumb || principal.src}
        alt={portraitAlt(principal)}
        size="thumb"
        className="aspect-[3/4] w-full bg-primary-dark"
        imgClassName="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.06]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-sm bg-primary-dark/85 text-white opacity-0 shadow-sm motion-safe:transition-opacity motion-safe:duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Icon name="external" size={12} />
      </span>
    </a>
  );
}

/** Nhiệm kỳ + tên + chức danh, dùng chung cho cả hai bố cục. */
function Meta({ principal, align = 'center' }) {
  const alignment = align === 'left' ? 'items-start text-left' : 'items-center text-center';
  return (
    <div className={`flex flex-col gap-1.5 ${alignment}`}>
      {principal.tenure && (
        <span className="inline-flex rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-accent">
          {principal.tenure}
        </span>
      )}
      <p className="text-sm font-bold leading-snug text-white">{principal.name}</p>
      <p className="text-xs leading-snug text-white/60">{displayRole(principal)}</p>
    </div>
  );
}

export default function PrincipalTimeline({ principals = PRINCIPALS, className = '' }) {
  const items = Array.isArray(principals) ? principals.filter(Boolean) : [];

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-accent/40 bg-primary px-5 py-9 text-white shadow-card sm:px-8 sm:py-12 lg:px-12 lg:py-14 ${className}`}
      aria-labelledby="principal-timeline-title"
    >
      {/* Họa tiết trang trí rất nhẹ, không ảnh hưởng nội dung */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 hidden h-72 w-72 rounded-full border border-accent/10 lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 hidden h-80 w-80 rounded-full border border-white/5 lg:block"
      />

      <div className="relative">
        {/* Tiêu đề */}
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
            Ban Giám hiệu qua các thời kỳ
          </p>
          <h2
            id="principal-timeline-title"
            className="mt-4 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2.1rem] lg:leading-tight"
          >
            Những người giữ ngọn lửa truyền thống
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
            Chân dung các thầy cô Hiệu trưởng được số hóa từ phòng truyền thống, nối tiếp nhau
            qua từng nhiệm kỳ và cùng gìn giữ truyền thống của nhà trường.
          </p>
        </div>

        {items.length === 0 ? (
          <p className="mt-8 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-6 text-sm text-white/70">
            <Icon name="info" size={18} className="shrink-0 text-accent" />
            Tư liệu chân dung đang được cập nhật.
          </p>
        ) : (
          <>
            {/* Desktop / tablet: trục thời gian ngang, cuộn snap khi hẹp */}
            <div className="mt-10 hidden md:block">
              <ul
                className="no-scrollbar flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-1 pb-4 pt-1 lg:justify-center lg:gap-6"
                aria-label="Trục thời gian Ban Giám hiệu qua các thời kỳ"
              >
                {items.map((principal, i) => (
                  <li
                    key={`${principal.name}-${principal.tenure || i}`}
                    className="relative flex w-[8.25rem] shrink-0 snap-center flex-col items-center"
                  >
                    <Portrait
                      principal={principal}
                      className="w-full"
                      sizes="132px"
                    />
                    {/* Đường kẻ vàng nối tới mốc kế tiếp, nằm sau khung ảnh */}
                    {i < items.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-[5.375rem] h-px w-[calc(100%+1.5rem)] -translate-y-1/2 bg-gradient-to-r from-accent/50 to-accent/25"
                      />
                    )}
                    <div className="mt-4 w-full">
                      <Meta principal={principal} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mobile: danh sách dọc với đường kẻ bên trái */}
            <ul className="relative mt-8 space-y-6 pl-6 md:hidden">
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-[3px] top-3 w-px bg-gradient-to-b from-accent/60 via-accent/30 to-accent/10"
              />
              {items.map((principal, i) => (
                <li
                  key={`${principal.name}-${principal.tenure || i}`}
                  className="relative flex items-center gap-4"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-accent ring-2 ring-primary"
                  />
                  <Portrait
                    principal={principal}
                    className="w-[4.25rem]"
                    sizes="68px"
                  />
                  <div className="min-w-0">
                    <Meta principal={principal} align="left" />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Dòng kết */}
        <div className="mt-8 flex items-center gap-2.5 border-t border-white/10 pt-5 text-sm font-medium text-white/80">
          <Icon name="timeline" size={18} className="shrink-0 text-accent" />
          <span>Từ năm 1984 đến nay</span>
        </div>
      </div>
    </section>
  );
}
