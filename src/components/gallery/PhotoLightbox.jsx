import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../Icons.jsx';
import { getObjectUrl } from '../../storage.js';

/**
 * PhotoLightbox — trình xem ảnh toàn màn hình dùng chung cho các thư viện ảnh.
 *
 * Điều khiển hoàn toàn từ bên ngoài (controlled):
 *   <PhotoLightbox
 *     items={[{ src, thumb, alt, title, meta }]}
 *     index={number|null}          // null = đóng
 *     onClose={() => {}}
 *     onIndexChange={(i) => {}}
 *     label="Thư viện ảnh"
 *   />
 */

const FALLBACK_SRC = '/img/logo-hvt.png';
const SWIPE_THRESHOLD = 50;
const ZOOM_SCALE = 1.8;
const DRAG_TOLERANCE = 6;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const fileNameFrom = (src = '') => {
  const clean = src.split('?')[0].split('#')[0];
  return clean.split('/').pop() || 'anh-hvt.jpg';
};

/** Nút tròn trên thanh công cụ phía trên. */
function ToolbarButton({ label, pressed, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={typeof pressed === 'boolean' ? pressed : undefined}
      className="grid h-10 w-10 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-95"
    >
      {children}
    </button>
  );
}

/** Nút chuyển ảnh trước / sau, nằm hai bên vùng ảnh. */
function NavButton({ direction, label, disabled, onClick }) {
  const isPrev = direction === 'prev';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`absolute top-1/2 z-20 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-black/35 text-white/85 backdrop-blur-sm transition hover:bg-black/60 hover:text-white disabled:pointer-events-none disabled:opacity-25 ${
        isPrev ? 'left-2 sm:left-4' : 'right-2 sm:right-4'
      }`}
    >
      <Icon name={isPrev ? 'chevronLeft' : 'chevronRight'} size={26} />
    </button>
  );
}

/** Chú thích dưới ảnh: tiêu đề + dòng phụ trên nền đen mờ. */
function CaptionBar({ title, meta }) {
  return (
    <div className="shrink-0 border-t border-white/10 bg-black/55 px-4 py-3 text-center backdrop-blur-sm">
      {title && <p className="text-sm font-semibold text-white sm:text-base">{title}</p>}
      {meta && <p className="mt-0.5 text-xs text-white/60 sm:text-sm">{meta}</p>}
    </div>
  );
}

export default function PhotoLightbox({
  items = [],
  index = null,
  onClose,
  onIndexChange,
  label = 'Thư viện ảnh',
}) {
  const count = items.length;
  const isOpen = index !== null && index !== undefined && index >= 0 && Boolean(items[index]);
  const item = isOpen ? items[index] : null;
  const itemSrc = item ? item.src : null;

  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const restoreFocusRef = useRef(null);
  const pointerRef = useRef(null);
  const suppressClickRef = useRef(false);

  const [zoom, setZoom] = useState(false);
  const [captionVisible, setCaptionVisible] = useState(true);
  const [brokenLevel, setBrokenLevel] = useState(0); // 0 = src, 1 = thumb, 2 = logo
  const [storedSrc, setStoredSrc] = useState(null);

  // Ảnh upload nằm trong IndexedDB — đổi ref thành blob URL trước khi hiển thị.
  useEffect(() => {
    let alive = true;
    setStoredSrc(null);
    const ref = item?.src;
    if (typeof ref === 'string' && ref.startsWith('idb:')) {
      getObjectUrl(ref).then((url) => {
        if (alive && url) setStoredSrc(url);
      });
    }
    return () => {
      alive = false;
    };
  }, [item?.src]);

  // Ảnh hiển thị theo chuỗi dự phòng: src -> thumb -> logo trường
  const imageSrc =
    storedSrc ||
    (brokenLevel === 0 ? item?.src : brokenLevel === 1 && item?.thumb ? item.thumb : FALLBACK_SRC);

  const goTo = useCallback(
    (next) => {
      if (!count) return;
      const target = clamp(next, 0, count - 1);
      if (target !== index) onIndexChange?.(target);
    },
    [count, index, onIndexChange],
  );

  // Đổi ảnh: đặt lại trạng thái phóng to và chuỗi dự phòng ảnh
  useEffect(() => {
    setZoom(false);
    setBrokenLevel(0);
  }, [itemSrc]);

  // Khoá cuộn nền + nhớ & trả focus về phần tử đã mở hộp xem ảnh
  useEffect(() => {
    if (!isOpen) return undefined;

    restoreFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    if (dialog) dialog.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      const previous = restoreFocusRef.current;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  // Bàn phím: Esc / mũi tên / Home / End / +/- và nhốt focus trong dialog
  useEffect(() => {
    if (!isOpen) return undefined;

    const trapFocus = (event) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (!focusables.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === dialog || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    const onKeyDown = (event) => {
      switch (event.key) {
        case 'Escape':
          event.preventDefault();
          event.stopPropagation();
          onClose?.();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          goTo(index - 1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          goTo(index + 1);
          break;
        case 'Home':
          event.preventDefault();
          goTo(0);
          break;
        case 'End':
          event.preventDefault();
          goTo(count - 1);
          break;
        case '+':
        case '=':
          event.preventDefault();
          setZoom(true);
          break;
        case '-':
          event.preventDefault();
          setZoom(false);
          break;
        case 'Tab':
          trapFocus(event);
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, index, count, goTo, onClose]);

  const toggleZoom = () => setZoom((value) => !value);

  const handleImageError = () => {
    setBrokenLevel((level) => (level === 0 && item?.thumb ? 1 : 2));
  };

  // ----- Vuốt ngang (mobile) + kéo ảnh khi đang phóng to -----
  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const stage = stageRef.current;
    pointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scrollLeft: stage ? stage.scrollLeft : 0,
      scrollTop: stage ? stage.scrollTop : 0,
      moved: false,
      zoomed: zoom,
    };
    if (stage) {
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        /* trình duyệt không hỗ trợ pointer capture — bỏ qua */
      }
    }
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;

    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) > DRAG_TOLERANCE || Math.abs(dy) > DRAG_TOLERANCE) pointer.moved = true;

    if (!pointer.zoomed) return;
    const stage = stageRef.current;
    if (!stage) return;
    stage.scrollLeft = pointer.scrollLeft - dx;
    stage.scrollTop = pointer.scrollTop - dy;
  };

  const handlePointerUp = (event) => {
    const pointer = pointerRef.current;
    pointerRef.current = null;
    if (!pointer || pointer.id !== event.pointerId) return;

    if (pointer.zoomed) {
      if (pointer.moved) suppressClickRef.current = true;
      return;
    }

    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;

    suppressClickRef.current = true;
    if (dx < 0) goTo(index + 1);
    else goTo(index - 1);
  };

  const handlePointerCancel = () => {
    pointerRef.current = null;
  };

  const handleStageClick = (event) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (event.target === event.currentTarget) onClose?.();
  };

  if (!isOpen) return null;

  const dialogLabel = label || 'Thư viện ảnh';
  const canGoPrev = index > 0;
  const canGoNext = index < count - 1;

  const overlay = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      tabIndex={-1}
      className="fixed inset-0 z-[100] flex flex-col bg-stone-950/95 text-white outline-none backdrop-blur-md animate-rise"
    >
      {/* Thanh trên: nhãn, bộ đếm, công cụ */}
      <div className="relative z-20 flex shrink-0 items-center gap-2 border-b border-white/10 bg-stone-950/60 px-3 py-2 sm:gap-3 sm:px-5">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold tracking-wide text-white/90">
          {dialogLabel}
        </p>
        <p className="shrink-0 text-xs tabular-nums text-white/55" aria-live="polite">
          <span className="text-sm font-semibold text-white">{index + 1}</span> / {count}
        </p>
        <div className="flex shrink-0 items-center">
          <ToolbarButton
            label={zoom ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'}
            pressed={zoom}
            onClick={toggleZoom}
          >
            <Icon name="search" size={19} />
          </ToolbarButton>
          <ToolbarButton
            label={captionVisible ? 'Ẩn chú thích' : 'Hiện chú thích'}
            pressed={captionVisible}
            onClick={() => setCaptionVisible((value) => !value)}
          >
            <Icon name="eye" size={19} />
          </ToolbarButton>
          <a
            href={item.src}
            download={fileNameFrom(item.src)}
            aria-label="Mở ảnh gốc và tải về"
            title="Mở ảnh gốc / tải về"
            className="grid h-10 w-10 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-95"
          >
            <Icon name="download" size={19} />
          </a>
          <ToolbarButton label="Đóng hộp xem ảnh" onClick={onClose}>
            <Icon name="close" size={20} />
          </ToolbarButton>
        </div>
      </div>

      {/* Vùng ảnh */}
      <div className="relative min-h-0 flex-1">
        <div
          ref={stageRef}
          className={`h-full w-full overscroll-contain ${
            zoom ? 'cursor-grab overflow-auto active:cursor-grabbing' : 'overflow-hidden'
          }`}
          style={{ touchAction: zoom ? 'auto' : 'pan-y' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onClick={handleStageClick}
        >
          <div
            className={`pointer-events-none flex items-center justify-center ${
              zoom ? '' : 'h-full w-full p-3 sm:p-6'
            }`}
            style={zoom ? { width: `${ZOOM_SCALE * 100}%`, height: `${ZOOM_SCALE * 100}%` } : undefined}
          >
            <img
              key={imageSrc}
              src={imageSrc}
              alt={item.alt || item.title || `Ảnh ${index + 1}`}
              loading="eager"
              decoding="async"
              draggable={false}
              onError={handleImageError}
              onDoubleClick={toggleZoom}
              className={`pointer-events-auto select-none object-contain shadow-2xl transition-opacity duration-200 ${
                zoom ? 'h-full w-full cursor-zoom-out' : 'max-h-[88vh] max-w-full cursor-zoom-in'
              }`}
            />
          </div>
        </div>

        <NavButton
          direction="prev"
          label="Ảnh trước"
          disabled={!canGoPrev}
          onClick={() => goTo(index - 1)}
        />
        <NavButton
          direction="next"
          label="Ảnh sau"
          disabled={!canGoNext}
          onClick={() => goTo(index + 1)}
        />
      </div>

      {captionVisible && <CaptionBar title={item.title} meta={item.meta} />}
    </div>
  );

  return createPortal(overlay, document.body);
}
