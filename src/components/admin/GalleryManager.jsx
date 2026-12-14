import { useRef, useState } from 'react';
import Icon from '../Icons.jsx';
import SmartImage from '../SmartImage.jsx';
import { AVAILABLE_IMAGE_KEYS } from '../../assets/images.js';

const META = {
  teachers: {
    title: 'Chân dung thầy cô',
    hint: 'Sửa tên, chức danh, nhiệm kỳ hoặc thay ảnh cho từng chân dung.',
    confirmRemove: 'Xóa chân dung này khỏi bộ sưu tập?',
  },
  principals: {
    title: 'Ban Giám hiệu qua các thời kỳ',
    hint: 'Sắp xếp theo thứ tự nhiệm kỳ.',
    confirmRemove: 'Xóa chân dung này khỏi bộ sưu tập?',
  },
  luuBut: {
    title: 'Trang lưu bút',
    hint: 'Thay ảnh hoặc thêm trang mới; số trang dùng để chia nhóm hiển thị.',
    confirmRemove: 'Xóa trang lưu bút này?',
  },
};

const BLANK_IMAGE = '/img/logo-hvt.png';

const BTN =
  'inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 focus-ring disabled:cursor-not-allowed disabled:opacity-50';
const BTN_PRIMARY =
  'inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-dark focus-ring disabled:cursor-not-allowed disabled:opacity-50';
const BTN_ICON =
  'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-600 transition hover:bg-stone-100 focus-ring disabled:cursor-not-allowed disabled:opacity-40';

function nextNumber(list) {
  return list.reduce((max, item) => Math.max(max, Number(item?.n) || 0), 0) + 1;
}

function makeItem(kind, list, ref) {
  if (kind === 'principals') {
    return { name: '', role: '', tenure: '', src: ref, thumb: ref };
  }
  if (kind === 'teachers') {
    return { n: nextNumber(list), src: ref, thumb: ref, name: '', role: '', tenure: '' };
  }
  return { n: nextNumber(list), src: ref, thumb: ref };
}

export default function GalleryManager({ kind, items, onChange, onUpload, busy = false }) {
  const list = Array.isArray(items) ? items : [];
  const meta = META[kind] || META.teachers;
  const addInput = useRef(null);

  const patchAt = (index, patch) => {
    onChange(list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const removeAt = (index) => {
    if (!window.confirm(meta.confirmRemove)) return;
    onChange(list.filter((_, i) => i !== index));
  };

  const addUploaded = async (fileList) => {
    if (!fileList?.length) return;
    const refs = await onUpload(fileList);
    if (!Array.isArray(refs) || refs.length === 0) return;
    const next = [...list];
    refs.forEach((ref) => next.push(makeItem(kind, next, ref)));
    onChange(next);
  };

  const addBlank = () => {
    onChange([...list, makeItem(kind, list, BLANK_IMAGE)]);
  };

  const addBar = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => addInput.current?.click()}
        className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:border-accent hover:bg-paper focus-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon name="plus" size={18} /> Thêm ảnh
      </button>
      <input
        ref={addInput}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = '';
          addUploaded(files);
        }}
      />
      <button type="button" disabled={busy} onClick={addBlank} className={`${BTN} px-3 py-2.5`}>
        <Icon name="image" size={15} /> Thêm trống
      </button>
    </div>
  );

  return (
    <section>
      <header className="mb-4">
        <span aria-hidden="true" className="mb-2 block h-1 w-10 rounded-full bg-accent" />
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-serif text-lg font-bold text-primary">{meta.title}</h3>
          <p
            role="status"
            className={`text-xs font-semibold ${busy ? 'text-accent-dark' : 'text-stone-500'}`}
          >
            {busy ? 'Đang xử lý…' : `${list.length} mục`}
          </p>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">{meta.hint}</p>
      </header>

      {list.length > 0 && <div className="mb-4">{addBar}</div>}

      {list.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-stone-300 bg-white px-4 py-10 text-center">
          <Icon name="image" size={30} className="mx-auto text-stone-400" />
          <p className="mt-2 text-sm text-stone-600">Chưa có ảnh trong bộ sưu tập này.</p>
          <div className="mt-4 flex justify-center">{addBar}</div>
        </div>
      )}

      {list.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((item, index) => (
            <GalleryCard
              key={index}
              kind={kind}
              item={item}
              index={index}
              count={list.length}
              busy={busy}
              onPatch={(patch) => patchAt(index, patch)}
              onMove={(delta) => move(index, delta)}
              onRemove={() => removeAt(index)}
              onUpload={onUpload}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function GalleryCard({ kind, item, index, count, busy, onPatch, onMove, onRemove, onUpload }) {
  const fileRef = useRef(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState('');
  const people = kind === 'teachers' || kind === 'principals';
  const number = item.n ?? index + 1;
  const fid = (field) => `gallery-${kind}-${index}-${field}`;

  const alt = kind === 'luuBut'
    ? `Trang lưu bút số ${number}`
    : item.name?.trim()
      ? `Chân dung ${item.name}`
      : `Chân dung số ${number}`;

  const replaceWith = (ref) => onPatch({ src: ref, thumb: ref });

  const replaceFromUpload = async (fileList) => {
    if (!fileList?.length) return;
    const refs = await onUpload(fileList);
    if (Array.isArray(refs) && refs.length > 0) replaceWith(refs[0]);
  };

  const applyLink = () => {
    const value = link.trim();
    if (!value) return;
    replaceWith(value);
    setLink('');
    setLinkOpen(false);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="relative">
        <SmartImage
          src={item.thumb || item.src}
          alt={alt}
          size="thumb"
          className="aspect-[3/4] w-full"
        />
        <span className="absolute left-2 top-2 rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-primary shadow-sm">
          {number}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {people ? (
          <div className="space-y-2.5">
            <div>
              <label htmlFor={fid('name')} className="field-label">Họ và tên</label>
              <input
                id={fid('name')}
                value={item.name ?? ''}
                onChange={(e) => onPatch({ name: e.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor={fid('role')} className="field-label">Chức danh</label>
              <input
                id={fid('role')}
                value={item.role ?? ''}
                onChange={(e) => onPatch({ role: e.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor={fid('tenure')} className="field-label">Nhiệm kỳ</label>
              <input
                id={fid('tenure')}
                value={item.tenure ?? ''}
                onChange={(e) => onPatch({ tenure: e.target.value })}
                className="field-input"
              />
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor={fid('n')} className="field-label">Số trang</label>
            <input
              id={fid('n')}
              type="number"
              min={1}
              value={item.n ?? ''}
              onChange={(e) => onPatch({ n: Math.max(1, Math.floor(Number(e.target.value) || 1)) })}
              className="field-input"
            />
          </div>
        )}

        <div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className={BTN_PRIMARY}
            >
              <Icon name="upload" size={14} /> Thay ảnh
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = '';
                replaceFromUpload(files);
              }}
            />
            <button type="button" disabled={busy} onClick={() => setLinkOpen((v) => !v)} className={BTN}>
              <Icon name={linkOpen ? 'close' : 'external'} size={14} /> Dán link
            </button>
          </div>

          <select
            value=""
            disabled={busy}
            onChange={(e) => {
              const ref = e.target.value;
              if (ref) replaceWith(ref);
            }}
            aria-label="Chọn ảnh có sẵn cho mục này"
            className="field-input mt-2 text-xs"
          >
            <option value="">Ảnh có sẵn…</option>
            {AVAILABLE_IMAGE_KEYS.map((key) => (
              <option key={key} value={key}>{key}</option>
            ))}
          </select>

          {linkOpen && (
            <div className="mt-2 flex gap-2">
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLink();
                  }
                }}
                placeholder="https://…"
                aria-label="Link ảnh"
                className="field-input text-xs"
              />
              <button type="button" disabled={busy} onClick={applyLink} className={`${BTN_PRIMARY} shrink-0`}>
                <Icon name="check" size={14} /> Áp dụng
              </button>
            </div>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-200 pt-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={busy || index === 0}
              onClick={() => onMove(-1)}
              title="Chuyển lên"
              aria-label="Chuyển lên"
              className={BTN_ICON}
            >
              <Icon name="arrowDown" size={14} className="rotate-180" />
            </button>
            <button
              type="button"
              disabled={busy || index === count - 1}
              onClick={() => onMove(1)}
              title="Chuyển xuống"
              aria-label="Chuyển xuống"
              className={BTN_ICON}
            >
              <Icon name="arrowDown" size={14} />
            </button>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onRemove}
            title="Xóa mục"
            aria-label="Xóa mục"
            className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
