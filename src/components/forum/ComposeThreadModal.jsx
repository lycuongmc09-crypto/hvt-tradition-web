import { useEffect, useRef, useState } from 'react';
import Modal, { ModalCloseButton } from '../Modal.jsx';
import Icon from '../Icons.jsx';
import { FORUM_TAGS } from '../../data/forum.js';
import { addUploadedImage } from '../../storage.js';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const EMPTY_FORM = {
  title: '',
  author: '',
  cohort: '',
  tag: 'ngoi-truong',
  body: '',
};

/**
 * Form gửi ký ức mới. Không cần tài khoản — chỉ cần tên (hoặc ẩn danh),
 * khóa học và câu chuyện. Ảnh tuỳ chọn được lưu vào IndexedDB.
 */
export default function ComposeThreadModal({ onClose, onSubmit, uploadImage = addUploadedImage }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef(null);
  const errorRef = useRef(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  /** Hiện lỗi và cuộn tới để người dùng không bấm gửi trong im lặng. */
  const fail = (message) => {
    setError(message);
    requestAnimationFrame(() => {
      if (errorRef.current) {
        errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  };

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError('');
  };

  const chooseImage = (event) => {
    const next = event.target.files && event.target.files[0];
    if (!next) return;
    if (!ALLOWED_IMAGE_TYPES.includes(next.type)) {
      fail('Vui lòng chọn ảnh JPG, PNG hoặc WebP.');
      return;
    }
    if (next.size > MAX_IMAGE_BYTES) {
      fail('Ảnh quá lớn. Vui lòng chọn ảnh dưới 8 MB.');
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setError('');
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const body = form.body.trim();
    if (title.length < 8) {
      fail('Tiêu đề cần ít nhất 8 ký tự để mọi người dễ nhận ra câu chuyện.');
      return;
    }
    if (body.length < 40) {
      fail('Hãy viết thêm một chút (ít nhất 40 ký tự) để câu chuyện có ngữ cảnh nhé.');
      return;
    }
    if (!consent) {
      fail('Vui lòng xác nhận nội dung là ký ức thật và đồng ý để Ban quản trị biên tập.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      let image = '';
      if (file) image = await uploadImage(file);
      // Người dùng có thể đã đóng modal trong lúc ảnh đang được xử lý.
      if (!aliveRef.current) return;
      await onSubmit({
        title,
        body,
        author: form.author.trim() || 'Cựu học sinh',
        cohort: form.cohort.trim(),
        tag: form.tag,
        image,
      });
    } catch (err) {
      if (aliveRef.current) {
        setError(err && err.message ? err.message : 'Không gửi được ký ức. Vui lòng thử lại.');
      }
    } finally {
      if (aliveRef.current) setBusy(false);
    }
  };

  return (
    <Modal labelledBy="compose-thread-title" onClose={onClose} panelClassName="max-w-2xl">
      <ModalCloseButton onClick={onClose} />

      <div className="border-b border-stone-200 bg-paper px-5 py-5 sm:px-7">
        <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
          <Icon name="letter" size={14} /> Góc ký ức
        </p>
        <h2 id="compose-thread-title" className="mt-2 text-xl font-bold text-primary sm:text-2xl">
          Viết ký ức của bạn
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
          Một câu chuyện nhỏ cũng có thể làm sống lại cả một thời học trò. Không cần tài khoản.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 px-5 py-5 sm:px-7">
        {error && (
          <div
            ref={errorRef}
            role="alert"
            aria-live="assertive"
            tabIndex={-1}
            className="flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 outline-none"
          >
            <Icon name="warning" size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="thread-title" className="field-label">
            Tiêu đề câu chuyện <span className="text-red-600">*</span>
          </label>
          <input
            id="thread-title"
            type="text"
            value={form.title}
            onChange={update('title')}
            maxLength={120}
            placeholder="VD: Mùa đông năm ấy, cả lớp quây quần bên bếp than"
            className="field-input"
            required
          />
          <p className="mt-1 text-right text-[11px] text-stone-500">{form.title.length}/120</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="thread-author" className="field-label">
              Tên của bạn
            </label>
            <input
              id="thread-author"
              type="text"
              value={form.author}
              onChange={update('author')}
              maxLength={60}
              placeholder="Có thể để trống để ẩn danh"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="thread-cohort" className="field-label">
              Khóa học / năm ra trường
            </label>
            <input
              id="thread-cohort"
              type="text"
              value={form.cohort}
              onChange={update('cohort')}
              maxLength={40}
              placeholder="VD: K18 (2001–2004)"
              className="field-input"
            />
          </div>
        </div>

        <fieldset>
          <legend className="field-label">Câu chuyện thuộc về</legend>
          <div className="flex flex-wrap gap-2">
            {FORUM_TAGS.map((tag) => {
              const active = form.tag === tag.id;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, tag: tag.id }))}
                  aria-pressed={active}
                  className={
                    'inline-flex min-h-[40px] items-center rounded-full border px-3.5 text-sm font-medium transition ' +
                    (active
                      ? 'border-primary bg-primary text-white shadow-sm'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-primary/40 hover:text-primary')
                  }
                >
                  {tag.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="thread-body" className="field-label">
            Nội dung ký ức <span className="text-red-600">*</span>
          </label>
          <textarea
            id="thread-body"
            value={form.body}
            onChange={update('body')}
            maxLength={4000}
            rows={7}
            placeholder="Kể lại câu chuyện theo cách của bạn: chuyện gì đã xảy ra, ở đâu, ai cùng tham gia và vì sao bạn vẫn nhớ đến hôm nay..."
            className="field-input resize-y leading-relaxed"
            required
          />
          <p className="mt-1 text-right text-[11px] text-stone-500">{form.body.length}/4000</p>
        </div>

        <div>
          <span className="field-label">Ảnh kèm theo (không bắt buộc)</span>
          {preview ? (
            <div className="relative overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
              <img src={preview} alt="Ảnh xem trước" className="max-h-64 w-full object-contain" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute right-2 top-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-stone-950/75 px-2.5 text-xs font-semibold text-white backdrop-blur hover:bg-stone-950"
              >
                <Icon name="close" size={14} /> Bỏ ảnh
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="flex min-h-[92px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-stone-300 bg-stone-50 px-4 py-4 text-sm text-stone-600 transition hover:border-primary/50 hover:bg-white hover:text-primary"
            >
              <Icon name="image" size={22} />
              <span className="font-semibold">Chọn ảnh từ máy</span>
              <span className="text-xs text-stone-500">JPG, PNG hoặc WebP — tối đa 8 MB</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={chooseImage}
            className="sr-only"
            tabIndex={-1}
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-stone-200 bg-paper px-3.5 py-3 text-sm leading-relaxed text-stone-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              setError('');
            }}
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
          />
          <span>
            Tôi xác nhận đây là ký ức có thật của mình và đồng ý để Ban quản trị biên tập, ghim
            hoặc gỡ bài nếu cần. Tôi không gửi thông tin liên hệ riêng tư của người khác.
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-stone-500">
            Bài viết được lưu trên thiết bị này và hiển thị ngay sau khi gửi.
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 sm:flex-none">
              Huỷ
            </button>
            <button type="submit" disabled={busy} className="btn-accent flex-1 sm:flex-none">
              <Icon name="send" size={16} />
              {busy ? 'Đang gửi…' : 'Gửi ký ức'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
