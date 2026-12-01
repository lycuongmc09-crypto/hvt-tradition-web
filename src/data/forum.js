// ---------------------------------------------------------------------------
// src/data/forum.js – Diễn đàn nhỏ "Ký ức trường xưa"
// ---------------------------------------------------------------------------
// Lưu trữ local-first (localStorage) để web tĩnh vẫn chạy được ngay khi chưa
// có máy chủ. Khi triển khai chính thức, có thể thay các hàm load/save bằng
// API (Supabase, Firebase, Vercel KV...) mà không phải sửa giao diện.
//
// Nội dung mẫu do Ban biên tập sưu tầm/biên tập để góc ký ức không bị trống.
// ---------------------------------------------------------------------------

const FORUM_KEY = 'hvt_forum_v1';
const FORUM_VERSION = 1;

export const REACTIONS = [
  { type: 'heart', label: 'Yêu thương', icon: 'heart' },
  { type: 'spark', label: 'Xúc động', icon: 'spark' },
  { type: 'smile', label: 'Tự hào', icon: 'smile' },
];

export const FORUM_TAGS = [
  { id: 'ngoi-truong', label: 'Ngôi trường' },
  { id: 'thay-co', label: 'Thầy cô' },
  { id: 'ban-be', label: 'Bạn bè' },
  { id: 'ngay-ra-truong', label: 'Ngày ra trường' },
  { id: 'hoi-ngo', label: 'Hội ngộ' },
  { id: 'tri-an', label: 'Góc tri ân' },
];

const TAG_LABEL = Object.fromEntries(FORUM_TAGS.map((t) => [t.id, t.label]));

/** Nhãn hiển thị của một tag. */
export function tagLabel(id) {
  return TAG_LABEL[id] || 'Ký ức';
}

const SEED_THREADS = [
  {
    id: 'ky-uc-1984',
    title: 'Ngày đầu tiên dưới mái trường năm 1984',
    author: 'Phòng truyền thống',
    cohort: '1984',
    tag: 'ngoi-truong',
    official: true,
    pinned: true,
    image: 'a1',
    createdAt: '2026-11-15T08:30:00+07:00',
    reactions: { heart: 48, spark: 12, smile: 9 },
    body:
      'Trường THPT Hoàng Văn Thụ được thành lập năm 1984, giữa vùng mỏ Vàng Danh. Những lớp học đầu tiên còn thiếu thốn đủ thứ: bàn ghế chắp vá, bảng gỗ, mái tôn mùa hè nóng như rang và mùa đông gió lùa qua khe cửa.\n\n' +
      'Thế nhưng, trong ký ức của nhiều thế hệ, đó lại là những ngày đẹp nhất. Thầy trò cùng san đất, dựng lớp, cùng chia nhau củ khoai, ấm nước chè giữa giờ ra chơi. Cái nghèo không làm ngọn lửa hiếu học vơi đi, mà ngược lại, càng làm nó sáng hơn.\n\n' +
      'Hơn bốn mươi năm đã trôi qua, mái trường đã nhiều lần đổi thay. Nhưng tinh thần ấy — tôn sư trọng đạo, đoàn kết, sáng tạo — vẫn là sợi chỉ đỏ nối các thế hệ thầy và trò Hoàng Văn Thụ.',
    replies: [
      {
        id: 'r-1984-1',
        author: 'Cựu học sinh K1',
        cohort: '1981–1984',
        createdAt: '2026-11-16T19:10:00+07:00',
        body:
          'Đọc lại thấy rưng rưng. Ngày ấy trường chưa có cổng, học sinh đi học phải gửi xe ở nhà dân. Vậy mà chẳng ai kêu khổ, chỉ mong đến lớp để gặp bạn, gặp thầy.',
      },
      {
        id: 'r-1984-2',
        author: 'Một người con Vàng Danh',
        cohort: '1984–1987',
        createdAt: '2026-11-18T07:45:00+07:00',
        body:
          'Cảm ơn Ban biên tập đã lưu lại những điều tưởng như đã ngủ quên. Mong phòng truyền thống tiếp tục sưu tầm thêm ảnh và kỷ vật của những năm đầu thành lập.',
      },
    ],
  },
  {
    id: 'ky-uc-thay-co',
    title: 'Những người giữ ngọn lửa truyền thống',
    author: 'Ban biên tập',
    cohort: '1984–2026',
    tag: 'thay-co',
    official: true,
    image: '/img/thay-co/tc-33.webp',
    createdAt: '2026-11-02T09:00:00+07:00',
    reactions: { heart: 37, spark: 21, smile: 6 },
    body:
      'Từ năm 1984 đến hôm nay, sáu thầy cô đã lần lượt đứng trên cương vị Hiệu trưởng, cùng hàng trăm giáo viên, nhân viên nối tiếp nhau giữ ngọn lửa của nhà trường.\n\n' +
      'Mỗi người đến với Hoàng Văn Thụ bằng một hành trình riêng, nhưng đều để lại một dấu ấn chung: sự tận tâm với học trò, sự chỉn chu trong công việc và niềm tin rằng giáo dục có thể đổi thay số phận con người.\n\n' +
      'Góc "Thầy cô tiêu biểu" đã số hóa 54 chân dung thầy cô qua các thời kỳ. Đó không chỉ là một bộ sưu tập ảnh, mà là lời tri ân gửi tới những người đã dành cả thanh xuân cho sự nghiệp trồng người.',
    replies: [
      {
        id: 'r-thayco-1',
        author: 'Cựu học sinh K20',
        cohort: '2003–2006',
        createdAt: '2026-11-03T21:20:00+07:00',
        body:
          'Nhìn lại ảnh thầy cô, nhớ từng nét chữ trên bảng, nhớ cả những lần bị nhắc vì nói chuyện riêng. Sau này đi làm mới hiểu, những lời nhắc ấy quý đến nhường nào.',
      },
      {
        id: 'r-thayco-2',
        author: 'Cựu học sinh K38',
        cohort: '2021–2024',
        createdAt: '2026-11-05T10:05:00+07:00',
        body:
          'Em là thế hệ sau, không được học nhiều thầy cô trong ảnh, nhưng vẫn thấy tự hào vì được là học sinh của trường. Mong các thầy cô luôn mạnh khỏe.',
      },
      {
        id: 'r-thayco-3',
        author: 'Phòng truyền thống',
        cohort: '1984–2026',
        official: true,
        createdAt: '2026-11-06T08:15:00+07:00',
        body:
          'Cảm ơn các bạn đã gửi lời tri ân. Nếu còn ảnh hoặc kỷ vật của thầy cô, các bạn có thể gửi về địa chỉ liên hệ ở chân trang để phòng truyền thống bổ sung vào bộ sưu tập.',
      },
    ],
  },
  {
    id: 'ky-uc-tieng-trong',
    title: 'Tiếng trống trường và mùa phượng cuối cùng',
    author: 'Cựu học sinh K18',
    cohort: '2001–2004',
    tag: 'ngay-ra-truong',
    image: 'a7',
    createdAt: '2026-10-28T15:40:00+07:00',
    reactions: { heart: 29, spark: 18, smile: 11 },
    body:
      'Ngày cuối cùng của lớp 12, không ai bảo ai, cả lớp đến sớm. Sân trường hôm ấy nắng vàng như mật, mấy cây phượng đỏ rực một góc trời.\n\n' +
      'Tiếng trống tan học cuối cùng vang lên, bọn mình đứng lại rất lâu trước cửa lớp. Đứa nào cũng cười, nhưng mắt đứa nào cũng đỏ. Sau này mỗi lần nghe tiếng trống trường ở đâu đó, mình lại nhớ buổi chiều ấy.\n\n' +
      'Có những thứ tưởng như rất bình thường khi còn ngồi trên ghế nhà trường, để đến khi mất đi mới biết đó là cả một bầu trời.',
    replies: [
      {
        id: 'r-trong-1',
        author: 'Cựu học sinh K18',
        cohort: '2001–2004',
        createdAt: '2026-10-29T08:12:00+07:00',
        body:
          'Cùng khóa đây! Nhớ nhất là giờ sinh hoạt lớp, cả lớp cãi nhau về tiết mục văn nghệ rồi cuối cùng vẫn cùng nhau lên sân khấu.',
      },
      {
        id: 'r-trong-2',
        author: 'Một người anh khóa trước',
        cohort: '1998–2001',
        createdAt: '2026-10-30T22:05:00+07:00',
        body:
          'Mùa phượng nào rồi cũng qua, nhưng ký ức thì ở lại. Chúc các em khóa sau luôn giữ được sự trong trẻo ấy.',
      },
    ],
  },
  {
    id: 'ky-uc-bep-than',
    title: 'Cái lạnh Vàng Danh và bếp than giữa giờ ra chơi',
    author: 'Cựu học sinh K12',
    cohort: '1995–1998',
    tag: 'ban-be',
    image: 'a5',
    createdAt: '2026-10-12T11:25:00+07:00',
    reactions: { heart: 24, spark: 16, smile: 13 },
    body:
      'Mùa đông ở Vàng Danh lạnh cắt da. Lớp mình có một cái bếp than nhỏ đặt ở góc lớp, mỗi sáng đến sớm là cả nhóm lại quây quanh, vừa sưởi tay vừa tranh nhau miếng khoai nướng.\n\n' +
      'Có hôm than ướt, khói mù cả phòng, cô giáo vừa giảng bài vừa ho. Bọn mình cười khúc khích, rồi bị cô nhắc. Nhưng sau giờ học, cô lại lặng lẽ gom than ướt ra ngoài, thay bằng than khô để chiều lớp ấm hơn.\n\n' +
      'Ngày ấy chẳng có điện thoại, chẳng có mạng xã hội. Vậy mà bạn bè hiểu nhau đến lạ. Có lẽ vì thế mà ký ức về những ngày ấy vẫn còn ấm mãi.',
    replies: [
      {
        id: 'r-than-1',
        author: 'Cựu học sinh K12',
        cohort: '1995–1998',
        createdAt: '2026-10-13T18:30:00+07:00',
        body:
          'Nhắc đến bếp than lại nhớ cái hôm cả lớp bị cô bắt viết bản kiểm điểm vì... nướng khoai trong giờ. Giờ nghĩ lại thấy thương cô vô cùng.',
      },
    ],
  },
  {
    id: 'ky-uc-hoi-ngo',
    title: 'Hẹn gặp lại ở hành lang cũ',
    author: 'Cựu học sinh K25',
    cohort: '2008–2011',
    tag: 'hoi-ngo',
    image: 'a2',
    createdAt: '2026-09-25T16:00:00+07:00',
    reactions: { heart: 31, spark: 20, smile: 15 },
    body:
      'Mười lăm năm sau ngày ra trường, lớp mình mới có dịp tụ họp đông đủ. Người ở Hà Nội, người ở Quảng Ninh, người đi làm xa, có bạn lần đầu tiên quay lại trường sau bao năm.\n\n' +
      'Hành lang cũ vẫn thế, chỉ có hàng cây là cao hơn. Cả bọn đứng trước cửa lớp cũ, cố tìm lại chỗ ngồi của mình. Rồi ai đó bật cười: "Hồi ấy mình ngồi bàn cuối, chuyên bị cô gọi lên bảng."\n\n' +
      'Một buổi chiều ngắn ngủi, nhưng đủ để thấy rằng có những tình bạn không cần gặp thường xuyên vẫn không hề phai.',
    replies: [
      {
        id: 'r-hoingo-1',
        author: 'Cựu học sinh K25',
        cohort: '2008–2011',
        createdAt: '2026-09-26T09:10:00+07:00',
        body:
          'Tiếc là hôm ấy mình không về được. Nhìn ảnh lớp mình đăng mà nhớ da diết. Hẹn lần tới nhất định phải có mặt!',
      },
      {
        id: 'r-hoingo-2',
        author: 'Cựu học sinh K24',
        cohort: '2007–2010',
        createdAt: '2026-09-27T20:45:00+07:00',
        body:
          'Nhìn các em mà nhớ lớp mình ngày trước. Có dịp mời các em về giao lưu với khóa sau, kể chuyện ngày xưa cho các em nghe.',
      },
    ],
  },
  {
    id: 'ky-uc-tri-an',
    title: 'Lời cảm ơn muộn màng gửi thầy cô',
    author: 'Một cựu học sinh',
    cohort: '2014–2017',
    tag: 'tri-an',
    image: 'a4',
    createdAt: '2026-09-08T20:15:00+07:00',
    reactions: { heart: 42, spark: 19, smile: 8 },
    body:
      'Ngày còn đi học, mình là đứa học trò nhút nhát, ít nói. Có lần mình làm bài kiểm tra kém, cô giáo không mắng mà chỉ hỏi: "Em có chuyện gì à?" Hôm ấy mình đã khóc.\n\n' +
      'Sau này mình mới hiểu, thầy cô không chỉ dạy kiến thức. Thầy cô còn dạy cách đứng lên sau một lần vấp ngã, cách tử tế với người khác và cách tin vào chính mình.\n\n' +
      'Con cảm ơn thầy cô vì đã kiên nhẫn với một đứa học trò chậm hiểu như con. Có thể thầy cô không nhớ con, nhưng con sẽ nhớ ơn này rất lâu.',
    replies: [
      {
        id: 'r-trian-1',
        author: 'Cựu học sinh K31',
        cohort: '2014–2017',
        createdAt: '2026-09-09T12:25:00+07:00',
        body:
          'Đọc bài của bạn mà mình cũng muốn viết một lá thư gửi cô chủ nhiệm cũ. Cảm ơn bạn đã dũng cảm nói ra những điều này.',
      },
    ],
  },
  {
    id: 'ky-uc-luu-but',
    title: 'Trang lưu bút hai mươi năm vẫn còn mực tím',
    author: 'Phòng truyền thống',
    cohort: '2004–2006',
    tag: 'ngoi-truong',
    official: true,
    image: '/img/luu-but/lb-01.webp',
    createdAt: '2026-08-30T10:00:00+07:00',
    reactions: { heart: 35, spark: 14, smile: 10 },
    body:
      'Trong kho tư liệu của phòng truyền thống có những trang lưu bút đã ố vàng, nét mực tím nhòe đi theo năm tháng. Người viết khi ấy mới mười tám, người đọc bây giờ đã có con lớn hơn tuổi ấy.\n\n' +
      'Có trang chỉ vỏn vẹn vài dòng: "Chúc bạn thi tốt. Nhớ gửi thư cho mình." Có trang dán kín ảnh thẻ, hoa ép khô và những lời hẹn gặp lại. Tất cả đều là những mảnh ghép của một thời áo trắng.\n\n' +
      '73 trang lưu bút đã được số hóa và lưu tại chuyên mục "Lưu bút". Mời các thế hệ cùng đọc lại, để thấy rằng tuổi học trò chưa bao giờ thực sự rời xa.',
    replies: [
      {
        id: 'r-luubut-1',
        author: 'Cựu học sinh K16',
        cohort: '1999–2002',
        createdAt: '2026-08-31T19:40:00+07:00',
        body:
          'Mình còn giữ một cuốn lưu bút của cả lớp. Nếu phòng truyền thống cần, mình sẵn sàng mang đến để số hóa.',
      },
      {
        id: 'r-luubut-2',
        author: 'Phòng truyền thống',
        cohort: '1984–2026',
        official: true,
        createdAt: '2026-09-01T08:20:00+07:00',
        body:
          'Rất mong nhận được cuốn lưu bút của bạn. Bạn vui lòng liên hệ số điện thoại ở chân trang để Ban biên tập sắp xếp thời gian tiếp nhận và bảo quản.',
      },
    ],
  },
  {
    id: 'ky-uc-mua-thi',
    title: 'Mùa thi dưới chân núi và lời hẹn tháng Bảy',
    author: 'Cựu học sinh K30',
    cohort: '2013–2016',
    tag: 'ngay-ra-truong',
    image: 'a3',
    createdAt: '2026-08-12T14:10:00+07:00',
    reactions: { heart: 22, spark: 11, smile: 17 },
    body:
      'Những ngày ôn thi tốt nghiệp, cả khối 12 học như chạy nước rút. Buổi tối, phòng học vẫn sáng đèn, tiếng quạt trần kêu cót két lẫn vào tiếng giảng bài của thầy cô.\n\n' +
      'Có hôm mất điện, cả lớp kéo nhau ra hành lang học nhờ ánh đèn pin. Không ai bảo ai, mỗi người cầm một quyển vở, ngồi thành vòng tròn, vừa học vừa... kể chuyện ma.\n\n' +
      'Tháng Bảy năm ấy, bọn mình chia tay nhau bằng một bữa liên hoan nhỏ ở sân trường. Ai cũng hẹn: "Sau này có đi đâu cũng phải nhớ về đây." Nhiều năm rồi, mình vẫn giữ lời hẹn ấy.',
    replies: [
      {
        id: 'r-muathi-1',
        author: 'Cựu học sinh K30',
        cohort: '2013–2016',
        createdAt: '2026-08-13T21:00:00+07:00',
        body:
          'Nhớ cô chủ nhiệm quá. Cô luôn là người đến sớm nhất và về muộn nhất trong những ngày ôn thi. Mong cô thật nhiều sức khỏe.',
      },
    ],
  },
];

function cloneSeed() {
  return SEED_THREADS.map((t) => ({ ...t, reactions: { ...t.reactions }, replies: t.replies.map((r) => ({ ...r })) }));
}

function asText(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function asInt(value) {
  return Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;
}

function normalizeReply(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const body = asText(raw.body, 3000);
  if (!body) return null;
  return {
    id: asText(raw.id, 80) || makeId('r'),
    author: asText(raw.author, 60) || 'Cựu học sinh',
    cohort: asText(raw.cohort, 40),
    body,
    official: Boolean(raw.official),
    createdAt: validDate(raw.createdAt) ? raw.createdAt : new Date().toISOString(),
  };
}

function normalizeThread(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = asText(raw.title, 160);
  const body = asText(raw.body, 8000);
  if (!title || !body) return null;
  return {
    id: asText(raw.id, 80) || makeId('t'),
    title,
    body,
    author: asText(raw.author, 60) || 'Cựu học sinh',
    cohort: asText(raw.cohort, 40),
    tag: FORUM_TAGS.some((t) => t.id === raw.tag) ? raw.tag : 'ngoi-truong',
    image: asText(raw.image, 500),
    official: Boolean(raw.official),
    pinned: Boolean(raw.pinned),
    createdAt: validDate(raw.createdAt) ? raw.createdAt : new Date().toISOString(),
    reactions: {
      heart: asInt(raw.reactions?.heart),
      spark: asInt(raw.reactions?.spark),
      smile: asInt(raw.reactions?.smile),
    },
    replies: Array.isArray(raw.replies) ? raw.replies.map(normalizeReply).filter(Boolean) : [],
  };
}

function validDate(value) {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
}

function normalize(raw) {
  if (!raw || typeof raw !== 'object') {
    return { version: FORUM_VERSION, threads: cloneSeed(), myReactions: {} };
  }
  const threads = Array.isArray(raw.threads)
    ? raw.threads.map(normalizeThread).filter(Boolean)
    : cloneSeed();
  const myReactions =
    raw.myReactions && typeof raw.myReactions === 'object' ? { ...raw.myReactions } : {};
  return { version: FORUM_VERSION, threads, myReactions };
}

let cache = null;

export function loadForum({ fresh = false } = {}) {
  if (cache && !fresh) return cache;
  let parsed = null;
  try {
    parsed = JSON.parse(localStorage.getItem(FORUM_KEY));
  } catch {
    parsed = null;
  }
  cache = normalize(parsed);
  if (!parsed) {
    // Trình duyệt chặn localStorage (chế độ riêng tư) thì vẫn cho đọc seed,
    // nhưng không làm hỏng trang.
    try {
      saveForum(cache);
    } catch {
      /* bỏ qua */
    }
  }
  return cache;
}

export function saveForum(next) {
  const previous = cache;
  cache = normalize(next);
  try {
    localStorage.setItem(FORUM_KEY, JSON.stringify(cache));
  } catch (e) {
    cache = previous;
    throw new Error(
      'Không lưu được vào bộ nhớ trình duyệt. Có thể dung lượng đã đầy hoặc trình duyệt đang chặn lưu trữ.',
    );
  }
  return cache;
}

export function resetForum() {
  cache = null;
  return saveForum({ version: FORUM_VERSION, threads: cloneSeed(), myReactions: {} });
}

export function makeId(prefix = 't') {
  const rnd =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return prefix + '-' + Date.now().toString(36) + '-' + rnd;
}

export function addThread(forum, payload) {
  const thread = normalizeThread({
    ...payload,
    id: makeId('t'),
    createdAt: new Date().toISOString(),
    reactions: { heart: 0, spark: 0, smile: 0 },
    replies: [],
    official: false,
    pinned: false,
  });
  if (!thread) throw new Error('Nội dung ký ức chưa hợp lệ.');
  return { ...forum, threads: [thread, ...forum.threads] };
}

export function addReply(forum, threadId, payload) {
  if (!forum.threads.some((t) => t.id === threadId)) {
    throw new Error('Câu chuyện không còn tồn tại. Có thể Ban quản trị đã gỡ bài.');
  }
  const reply = normalizeReply({
    ...payload,
    id: makeId('r'),
    createdAt: new Date().toISOString(),
  });
  if (!reply) throw new Error('Nội dung hồi âm chưa hợp lệ.');
  return {
    ...forum,
    threads: forum.threads.map((t) =>
      t.id === threadId ? { ...t, replies: [...t.replies, reply] } : t,
    ),
  };
}

export function deleteThread(forum, threadId) {
  const myReactions = { ...forum.myReactions };
  delete myReactions[threadId];
  return {
    ...forum,
    myReactions,
    threads: forum.threads.filter((t) => t.id !== threadId),
  };
}

export function deleteReply(forum, threadId, replyId) {
  return {
    ...forum,
    threads: forum.threads.map((t) =>
      t.id === threadId
        ? { ...t, replies: t.replies.filter((r) => r.id !== replyId) }
        : t,
    ),
  };
}

export function togglePin(forum, threadId) {
  return {
    ...forum,
    threads: forum.threads.map((t) =>
      t.id === threadId ? { ...t, pinned: !t.pinned } : t,
    ),
  };
}

export function toggleReaction(forum, threadId, type) {
  const thread = forum.threads.find((t) => t.id === threadId);
  if (!thread) return forum;
  const mine = { ...(forum.myReactions[threadId] || {}) };
  const active = Boolean(mine[type]);
  if (active) delete mine[type];
  else mine[type] = true;
  const current = asInt(thread.reactions?.[type]);
  return {
    ...forum,
    myReactions: { ...forum.myReactions, [threadId]: mine },
    threads: forum.threads.map((t) =>
      t.id === threadId
        ? {
            ...t,
            reactions: {
              ...t.reactions,
              [type]: Math.max(0, current + (active ? -1 : 1)),
            },
          }
        : t,
    ),
  };
}

export function getThread(forum, threadId) {
  return forum.threads.find((t) => t.id === threadId) || null;
}

export function reactionTotal(thread) {
  return REACTIONS.reduce((sum, r) => sum + asInt(thread.reactions?.[r.type]), 0);
}

export function forumStats(forum) {
  const threads = forum.threads;
  const replies = threads.reduce((sum, t) => sum + t.replies.length, 0);
  const reactions = threads.reduce((sum, t) => sum + reactionTotal(t), 0);
  const decades = new Set(threads.map((t) => decadeOf(t.cohort)).filter(Boolean));
  return { threads: threads.length, replies, reactions, decades: decades.size };
}

/** Lấy thập niên từ chuỗi khóa/năm, ví dụ "2001–2004" -> "2000". */
export function decadeOf(cohort) {
  const match = String(cohort || '').match(/(19|20)\d{2}/);
  return match ? match[0].slice(0, 4).replace(/\d$/, '0') : null;
}

export function decadeLabel(decade) {
  if (!decade) return 'Khác';
  return decade + ' – ' + (Number(decade) + 9);
}

export function threadExcerpt(body, max = 190) {
  const clean = String(body || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max).trimEnd() + '…' : clean;
}

export function normalizeSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function matchesQuery(thread, query) {
  const q = normalizeSearch(query);
  if (!q) return true;
  return normalizeSearch(
    thread.title + ' ' + thread.body + ' ' + thread.author + ' ' + thread.cohort + ' ' + tagLabel(thread.tag),
  ).includes(q);
}

export function sortThreads(threads, sort = 'new', { pinnedFirst = true } = {}) {
  const score = (t) => t.replies.length * 2 + reactionTotal(t);
  const sorted = [...threads].sort((a, b) => {
    if (sort === 'hot') return score(b) - score(a);
    if (sort === 'loved') return reactionTotal(b) - reactionTotal(a);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  if (!pinnedFirst) return sorted;
  // Ghim lên đầu, sau đó giữ nguyên thứ tự đã sắp xếp.
  return [
    ...sorted.filter((t) => t.pinned),
    ...sorted.filter((t) => !t.pinned),
  ];
}

export function relativeTime(iso) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diff = Date.now() - time;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < 0) {
    return new Date(time).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  if (diff < minute) return 'Vừa xong';
  if (diff < hour) return Math.floor(diff / minute) + ' phút trước';
  if (diff < day) return Math.floor(diff / hour) + ' giờ trước';
  if (diff < 7 * day) return Math.floor(diff / day) + ' ngày trước';
  return new Date(time).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function initials(name) {
  const parts = String(name || '')
    .replace(/[^\p{L}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'HVT';
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}
