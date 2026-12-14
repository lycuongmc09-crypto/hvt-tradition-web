import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import Banner from './components/Banner.jsx';
import Filters from './components/Filters.jsx';
import { TimelineView, PostCard, HomeIntro } from './components/PostViews.jsx';
import LoginModal from './components/LoginModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import PostFormModal from './components/PostFormModal.jsx';
import TeacherGallery from './components/gallery/TeacherGallery.jsx';
import LuuButGallery from './components/gallery/LuuButGallery.jsx';
import PrincipalTimeline from './components/gallery/PrincipalTimeline.jsx';
import GalleryShowcase from './components/gallery/GalleryShowcase.jsx';
import VideoLibrary from './components/VideoLibrary.jsx';
import { VIDEO_SECTION_COUNTS, VIDEO_SECTION_IDS } from './data/videos.js';
import ForumView from './components/forum/ForumView.jsx';
import ThreadView from './components/forum/ThreadView.jsx';
import ForumTeaser from './components/forum/ForumTeaser.jsx';
import ComposeThreadModal from './components/forum/ComposeThreadModal.jsx';
import usePageSeo from './hooks/usePageSeo.js';
import { normalizeYear, SCHOOL } from './data.js';
import { resolveGalleries, isGalleryCustomized } from './data/galleries.js';
import { imageSrc } from './assets/images.js';
import {
  loadForum,
  saveForum,
  addThread,
  addReply,
  deleteThread,
  deleteReply,
  togglePin,
  toggleReaction,
  getThread,
  threadExcerpt,
} from './data/forum.js';
import {
  SEED_DATA,
  loadSiteData,
  saveSiteData,
  replaceSiteData,
  addUploadedImage,
} from './storage.js';
import { isSupabaseEnabled } from './lib/supabase.js';
import {
  fetchForumCloud,
  createThreadCloud,
  createReplyCloud,
  deleteThreadCloud,
  deleteReplyCloud,
  setPinnedCloud,
  toggleReactionCloud,
  uploadImageCloud,
  subscribeForumCloud,
} from './data/forumCloud.js';

const NO_YEAR_FILTER_TABS = ['Lịch Sử Hình Thành', 'Ký ức trường xưa', 'Lưu bút'];

/** Mô tả ngắn cho từng chuyên mục (hiển thị trên banner phụ). */
const TAB_INFO = {
  'Lịch Sử Hình Thành':
    'Dòng thời gian các mốc quan trọng từ ngày thành lập đến hôm nay — nơi lịch sử được kể bằng tư liệu thật.',
  'Thầy Cô Tiêu Biểu':
    'Những người đã dành cả thanh xuân cho sự nghiệp trồng người và để lại dấu ấn sâu đậm.',
  'Thành Tích & Khen Thưởng':
    'Các danh hiệu, thành tích và phần thưởng của nhà trường, thầy cô và học sinh qua các năm học.',
  'Hoạt Động & CLB':
    'Hoạt động Đoàn, ngoại khóa, câu lạc bộ và những khoảnh khắc sôi nổi của tuổi trẻ Hoàng Văn Thụ.',
  'Video & Tư Liệu':
    'Video, phóng sự và bộ sưu tập tư liệu được lưu giữ cho các thế hệ thầy trò.',
  'Lưu bút':
    'Những trang lưu bút viết tay của học sinh các khóa gửi thầy cô — nguyên bản, chưa qua chỉnh sửa.',
  'Ký ức trường xưa':
    'Diễn đàn nhỏ để các thế hệ thầy trò kể lại chuyện lớp, chuyện trường, gửi lời tri ân và hồi âm cho nhau.',
};

/** Khối hiển thị khi một chuyên mục chưa có bài viết. */
function EmptyState({ tab }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center"
    >
      <p className="font-serif text-xl font-bold text-primary">Tư liệu đang được hoàn thiện</p>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-stone-600">
        Chuyên mục “{tab}” sẽ tiếp tục được bổ sung trong thời gian tới. Trong lúc chờ những tư
        liệu tiếp theo, mời bạn ghé thăm thư viện ảnh và diễn đàn Ký ức trường xưa.
      </p>
    </div>
  );
}

/** Khối hiển thị khi đường dẫn tới một câu chuyện không tồn tại. */
function ThreadNotFound({ onBack }) {
  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-dashed border-stone-300 bg-white/80 px-6 py-16 text-center">
      <p className="font-serif text-xl font-bold text-primary">Không tìm thấy câu chuyện này</p>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-stone-600">
        Có thể câu chuyện đã được Ban quản trị gỡ hoặc đường dẫn không còn đúng. Bạn quay lại
        diễn đàn để đọc những ký ức khác nhé.
      </p>
      <button type="button" onClick={onBack} className="btn-primary mt-5">
        Về diễn đàn ký ức
      </button>
    </div>
  );
}

const TAB_SLUG = {
  'Trang Chủ': '/',
  'Lịch Sử Hình Thành': '/lich-su',
  'Thầy Cô Tiêu Biểu': '/thay-co',
  'Thành Tích & Khen Thưởng': '/thanh-tich',
  'Hoạt Động & CLB': '/hoat-dong',
  'Video & Tư Liệu': '/video',
  'Lưu bút': '/luu-but',
  'Ký ức trường xưa': '/ky-uc',
};
const SLUG_TAB = Object.fromEntries(Object.entries(TAB_SLUG).map(([k, v]) => [v, k]));

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [site, setSite] = useState(loadSiteData);
  const posts = site.posts;
  const bannerImage = site.banner;
  const galleries = useMemo(() => resolveGalleries(site), [site]);
  const galleryCustomized = useMemo(
    () => ({
      teachers: isGalleryCustomized(site, 'teachers'),
      principals: isGalleryCustomized(site, 'principals'),
      luuBut: isGalleryCustomized(site, 'luuBut'),
    }),
    [site],
  );
  const [forum, setForum] = useState(loadForum);
  const [composeOpen, setComposeOpen] = useState(false);
  // Có cấu hình Supabase thì diễn đàn dùng dữ liệu máy chủ; ngược lại chạy local.
  const cloudMode = isSupabaseEnabled;
  const [forumSyncError, setForumSyncError] = useState('');

  // Đồng bộ khi một tab khác ghi vào localStorage (chế độ local).
  useEffect(() => {
    if (cloudMode) return undefined;
    const sync = (event) => {
      if (event.key === 'hvt_forum_v1' || event.key === null) {
        setForum(loadForum({ fresh: true }));
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [cloudMode]);

  // Chế độ máy chủ: tải dữ liệu thật + lắng nghe thay đổi realtime.
  useEffect(() => {
    if (!cloudMode) return undefined;
    let alive = true;
    const load = () => {
      fetchForumCloud()
        .then((data) => {
          if (!alive) return;
          setForum(data);
          setForumSyncError('');
        })
        .catch((err) => {
          if (alive) setForumSyncError(err?.message || 'Không tải được diễn đàn.');
        });
    };
    load();
    const unsubscribe = subscribeForumCloud(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [cloudMode]);
  // Bỏ dấu "/" cuối để "/ky-uc/" và "/ky-uc" được xử lý như nhau.
  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const forumThreadId = useMemo(() => {
    const match = normalizedPath.match(/^\/ky-uc\/([^/]+)$/);
    if (!match) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      // URL hỏng (ví dụ "/ky-uc/%") không được làm trắng cả trang.
      return match[1];
    }
  }, [normalizedPath]);
  const activeThread = forumThreadId ? getThread(forum, forumThreadId) : null;
  const isAdmin =
    typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hvt_logged') === 'true';
  // URL là nguồn duy nhất cho tab hiện tại. Không giữ state tab riêng để
  // tránh hai effect điều hướng ngược nhau (tab -> URL và URL -> tab).
  const currentTab = forumThreadId
    ? 'Ký ức trường xưa'
    : SLUG_TAB[normalizedPath] || 'Trang Chủ';
  const [currentYearFilter, setCurrentYearFilter] = useState('Tất cả');
  const [showLogin, setShowLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [addingPost, setAddingPost] = useState(false);

  // Nút menu trên header (dispatch event) -> điều hướng bằng URL.
  useEffect(() => {
    const handler = (e) => {
      const slug = TAB_SLUG[e.detail] || '/';
      if (normalizedPath !== slug) navigate(slug);
    };
    window.addEventListener('hvt:filter-tab', handler);
    return () => window.removeEventListener('hvt:filter-tab', handler);
  }, [normalizedPath, navigate]);

  // Phím tắt CTRL+Z (hoặc Cmd+Z trên macOS) mở cổng Quản trị Admin
  useEffect(() => {
    const handler = (e) => {
      // Không cướp Ctrl/Cmd+Z khi người dùng đang gõ trong ô nhập.
      if (
        e.target &&
        e.target.closest &&
        e.target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        openAdminPortal();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Đường dẫn không tồn tại -> về trang chủ (không đụng tới route ký ức).
  useEffect(() => {
    if (forumThreadId || SLUG_TAB[normalizedPath]) return;
    navigate('/', { replace: true });
  }, [normalizedPath, forumThreadId, navigate]);

  /** Điều hướng tab bằng URL; route ký ức chi tiết tự trả về danh sách. */
  const handleNavigate = (tab) => {
    const slug = TAB_SLUG[tab] || '/';
    if (normalizedPath !== slug) navigate(slug);
  };

  // Lọc & sắp xếp bài viết theo tab + năm học
  const filteredPosts = useMemo(() => {
    let filtered = posts.filter((p) => {
      const matchCat = p.category === currentTab;
      const matchYear =
        currentYearFilter === 'Tất cả' ||
        normalizeYear(p.year) === normalizeYear(currentYearFilter);
      return (
        matchCat &&
        (NO_YEAR_FILTER_TABS.includes(currentTab) || matchYear)
      );
    });

    if (currentTab === 'Lịch Sử Hình Thành') {
      filtered = [...filtered].sort((a, b) =>
        String(a.year).localeCompare(String(b.year), undefined, { numeric: true }),
      );
    } else {
      filtered = [...filtered].sort(
        (a, b) => String(b.year).localeCompare(String(a.year)) || b.id - a.id,
      );
    }
    return filtered;
  }, [posts, currentTab, currentYearFilter]);

  // ===== Admin actions (mọi thay đổi đều lưu tập trung qua storage.js) =====
  const commit = (next) => {
    const saved = saveSiteData(next);
    setSite(saved);
    return saved;
  };

  const commitForum = (updater) => {
    // Đọc lại bản mới nhất trước khi ghi để không đè mất thay đổi từ tab khác.
    const baseForum = loadForum({ fresh: true });
    const next = typeof updater === 'function' ? updater(baseForum) : updater;
    const saved = saveForum(next);
    setForum(saved);
    return saved;
  };

  const openAdminPortal = () => {
    if (sessionStorage.getItem('hvt_logged') === 'true') setShowDashboard(true);
    else setShowLogin(true);
  };

  const handleUpdateBanner = (url) => commit({ ...site, banner: url });

  const handleUpdateLogo = (ref) => commit({ ...site, logo: ref || 'logo' });

  /** items = null để quay về bộ ảnh gốc trong src/data/gallery.js. */
  const handleChangeGallery = (key, items) =>
    commit({ ...site, galleries: { ...site.galleries, [key]: items } });

  const handleUploadImages = async (files) => {
    const list = Array.from(files || []);
    if (!list.length) return [];
    const refs = [];
    for (const file of list) {
      refs.push(await addUploadedImage(file));
    }
    return refs;
  };

  const handleAddPost = () => {
    setShowDashboard(false);
    setAddingPost(true);
  };

  const handleSaveNewPost = (post) => {
    commit({ ...site, posts: [post, ...site.posts] });
    setAddingPost(false);
    setShowDashboard(true);
  };

  const handleUpdatePost = (updated) =>
    commit({ ...site, posts: site.posts.map((p) => (p.id === updated.id ? updated : p)) });

  const handleDeletePost = (id) =>
    commit({ ...site, posts: site.posts.filter((p) => p.id !== id) });

  // ===== Diễn đàn Ký ức =====
  const openThread = (id) => navigate('/ky-uc/' + encodeURIComponent(id));

  /** Tải lại diễn đàn từ máy chủ sau mỗi thay đổi. */
  const refreshForum = async () => {
    const data = await fetchForumCloud();
    setForum(data);
    setForumSyncError('');
    return data;
  };

  const handleCreateThread = async (payload) => {
    if (cloudMode) {
      const created = await createThreadCloud(payload);
      await refreshForum();
      setComposeOpen(false);
      navigate('/ky-uc/' + encodeURIComponent(created));
      return created;
    }
    const saved = commitForum((current) => addThread(current, payload));
    const created = saved.threads[0];
    setComposeOpen(false);
    navigate('/ky-uc/' + encodeURIComponent(created.id));
    return created;
  };

  const handleAddReply = async (threadId, payload) => {
    if (cloudMode) {
      await createReplyCloud(threadId, payload);
      await refreshForum();
      return;
    }
    commitForum((current) => addReply(current, threadId, payload));
  };

  const handleDeleteThread = async (threadId) => {
    if (cloudMode) {
      await deleteThreadCloud(threadId);
      await refreshForum();
    } else {
      commitForum((current) => deleteThread(current, threadId));
    }
    if (forumThreadId === threadId) navigate('/ky-uc');
  };

  const handleDeleteReply = async (threadId, replyId) => {
    if (cloudMode) {
      await deleteReplyCloud(replyId);
      await refreshForum();
      return;
    }
    commitForum((current) => deleteReply(current, threadId, replyId));
  };

  const handlePinThread = async (threadId) => {
    if (cloudMode) {
      const thread = getThread(forum, threadId);
      await setPinnedCloud(threadId, !thread?.pinned);
      await refreshForum();
      return;
    }
    commitForum((current) => togglePin(current, threadId));
  };

  const handleReactThread = async (threadId, type) => {
    if (cloudMode) {
      await toggleReactionCloud(threadId, type);
      await refreshForum();
      return;
    }
    commitForum((current) => toggleReaction(current, threadId, type));
  };

  const handleUpdateSchool = (school) => commit({ ...site, school });

  /** Khôi phục nội dung mẫu ban đầu (không đụng tới mật khẩu quản trị). */
  const handleResetData = () =>
    replaceSiteData({ ...structuredClone(SEED_DATA), password: localStorage.getItem('hvt_admin_password_v1') });

  /** Import file JSON dự phòng -> reload để mọi ảnh/link được đọc lại từ đầu. */
  const handleReplaceAll = (data) => {
    replaceSiteData(data);
    window.location.reload();
  };

  // SEO: mỗi chuyên mục / câu chuyện có title, description và canonical riêng.
  const threadImage =
    activeThread?.image && !activeThread.image.startsWith('idb:')
      ? imageSrc(activeThread.image, 'full')
      : undefined;
  const seoImage =
    threadImage ||
    (currentTab === 'Lưu bút'
      ? '/img/luu-but/lb-01.webp'
      : currentTab === 'Thầy Cô Tiêu Biểu'
        ? '/img/thay-co/tc-33.webp'
        : undefined);
  const seoTitle = activeThread
    ? activeThread.title
    : currentTab === 'Trang Chủ'
      ? 'Phòng Truyền Thống Online'
      : currentTab;
  const seoDescription = activeThread
    ? threadExcerpt(activeThread.body, 160)
    : TAB_INFO[currentTab] || `Phòng truyền thống online ${SCHOOL.name} — ${SCHOOL.location}.`;
  const seoPath = activeThread ? '/ky-uc/' + activeThread.id : TAB_SLUG[currentTab] || '/';
  const seoNoindex = Boolean(forumThreadId && !activeThread);

  const threadJsonLd = useMemo(() => {
    if (!activeThread) return null;
    const reactionCount = Object.values(activeThread.reactions || {}).reduce(
      (sum, value) => sum + (Number(value) || 0),
      0,
    );
    return {
      '@context': 'https://schema.org',
      '@type': 'DiscussionForumPosting',
      headline: activeThread.title,
      text: activeThread.body,
      datePublished: activeThread.createdAt,
      author: {
        '@type': 'Person',
        name: activeThread.author || 'Cựu học sinh',
      },
      interactionStatistic: [
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/CommentAction',
          userInteractionCount: activeThread.replies.length,
        },
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/LikeAction',
          userInteractionCount: reactionCount,
        },
      ],
      comment: activeThread.replies.slice(0, 5).map((reply) => ({
        '@type': 'Comment',
        text: reply.body,
        datePublished: reply.createdAt,
        author: {
          '@type': 'Person',
          name: reply.author || 'Cựu học sinh',
        },
      })),
    };
  }, [activeThread]);

  usePageSeo({
    title: seoTitle,
    description: seoDescription,
    path: seoPath,
    image: seoImage,
    type: activeThread ? 'article' : 'website',
    jsonLd: threadJsonLd,
    noindex: seoNoindex,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#noi-dung"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary focus:shadow-lift"
      >
        Bỏ qua menu, đến nội dung chính
      </a>
      <Header logoRef={site.logo} currentTab={currentTab} onNavigate={handleNavigate} onOpenAdmin={openAdminPortal} />

      <Banner
        bannerImage={bannerImage}
        compact={currentTab !== 'Trang Chủ'}
        eyebrow={currentTab === 'Trang Chủ' ? 'Không gian số hóa' : 'Chuyên mục'}
        title={currentTab === 'Trang Chủ' ? 'Phòng Truyền Thống Online' : currentTab}
        subtitle={
          currentTab === 'Trang Chủ'
            ? `Lưu giữ ngọn lửa truyền thống hiếu học, sáng tạo và tự hào của các thế hệ thầy và trò ${SCHOOL.name}, ${SCHOOL.location}.`
            : TAB_INFO[currentTab] || ''
        }
        onContribute={
          currentTab === 'Trang Chủ'
            ? () => {
                handleNavigate('Ký ức trường xưa');
                setComposeOpen(true);
              }
            : undefined
        }
      />

      {/* KHU VỰC HIỂN THỊ NỘI DUNG */}
      <main id="noi-dung" className="max-w-7xl mx-auto px-4 py-10 w-full flex-1">
        {!forumThreadId && (
          <Filters
            currentTab={currentTab}
            currentYear={currentYearFilter}
            onSelectTab={handleNavigate}
            onChangeYear={setCurrentYearFilter}
          />
        )}

        <div id="panel-noi-dung" role="tabpanel" aria-label={currentTab} tabIndex={-1}>
          {forumThreadId ? (
            activeThread ? (
              <ThreadView
                thread={activeThread}
                forum={forum}
                isAdmin={isAdmin}
                onBack={() => navigate('/ky-uc')}
                onOpenThread={openThread}
                onReply={handleAddReply}
                onDeleteReply={handleDeleteReply}
                onDeleteThread={handleDeleteThread}
                onPinThread={handlePinThread}
                onReact={handleReactThread}
                onCompose={() => setComposeOpen(true)}
              />
            ) : (
              <ThreadNotFound onBack={() => navigate('/ky-uc')} />
            )
          ) : currentTab === 'Lưu bút' ? (
            <div className="space-y-10">
              <LuuButGallery pages={galleries.luuBut} />
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} currentTab={currentTab} />
              ))}
            </div>
          ) : currentTab === 'Thầy Cô Tiêu Biểu' ? (
            <div className="space-y-10">
              <PrincipalTimeline principals={galleries.principals} />
              <TeacherGallery photos={galleries.teachers} />
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} currentTab={currentTab} />
              ))}
            </div>
          ) : currentTab === 'Video & Tư Liệu' ? (
            <div className="space-y-10">
              <VideoLibrary />
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} currentTab={currentTab} />
              ))}
            </div>
          ) : currentTab === 'Thành Tích & Khen Thưởng' ? (
            <div className="space-y-10">
              <VideoLibrary
                collectionIds={VIDEO_SECTION_IDS.thanhTich}
                eyebrow="Bảng vàng thành tích"
                title="Thành tích qua những thước phim"
                description="Hai video tổng kết 10 thành tích nổi bật của nhà trường qua các năm học, ghi lại những dấu ấn tiêu biểu của thầy và trò Hoàng Văn Thụ."
                showFilters={false}
              />
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} currentTab={currentTab} />
              ))}
            </div>
          ) : currentTab === 'Hoạt Động & CLB' ? (
            <div className="space-y-10">
              <VideoLibrary
                collectionIds={VIDEO_SECTION_IDS.hoatDong}
                eyebrow="Hoạt động & CLB"
                title="Hoạt động học tập và phong trào"
                description="Những bài dự thi, sản phẩm học tập và hoạt động tập thể của học sinh các lớp — từ cuộc thi giới thiệu di sản Yên Tử đến bài giảng Giáo dục địa phương."
                showFilters={false}
                limit={6}
                onSeeAll={() => handleNavigate('Video & Tư Liệu')}
                seeAllLabel={`Xem tất cả ${VIDEO_SECTION_COUNTS.hoatDong} video hoạt động`}
              />
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} currentTab={currentTab} />
              ))}
            </div>
          ) : currentTab === 'Ký ức trường xưa' ? (
            <ForumView
              forum={forum}
              isAdmin={isAdmin}
              onOpenThread={openThread}
              onCompose={() => setComposeOpen(true)}
              onDeleteThread={handleDeleteThread}
              onPinThread={handlePinThread}
            />
          ) : filteredPosts.length === 0 ? (
            <EmptyState tab={currentTab} />
          ) : currentTab === 'Lịch Sử Hình Thành' ? (
            <TimelineView posts={filteredPosts} />
          ) : (
            <div className="space-y-10">
              {currentTab === 'Trang Chủ' && (
                <>
                  <HomeIntro
                    posts={posts}
                    onSelectTab={handleNavigate}
                    forum={forum}
                    teacherCount={galleries.teachers.length}
                    luuButCount={galleries.luuBut.length}
                  />
                  <GalleryShowcase
                    teachers={galleries.teachers}
                    luuBut={galleries.luuBut}
                    onSelectTab={handleNavigate}
                  />
                  <ForumTeaser
                    forum={forum}
                    onSelectTab={handleNavigate}
                    onOpenThread={openThread}
                    onCompose={() => setComposeOpen(true)}
                  />
                </>
              )}
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} currentTab={currentTab} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="no-print mt-16 border-t-4 border-accent bg-primary text-blue-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <p className="font-serif text-lg font-bold text-white">{SCHOOL.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-blue-100">
              {SCHOOL.location} — nơi nuôi dưỡng ước mơ của nhiều thế hệ học sinh.{' '}
              {`Thành lập năm ${SCHOOL.foundedYear}.`}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Liên hệ</p>
            <p className="mt-3 text-sm text-blue-100">
              Phòng truyền thống online do Ban Giám hiệu quản trị.
            </p>
            <p className="mt-1 text-sm">
              <span className="font-semibold text-white">SĐT/Zalo:</span>{' '}
              {SCHOOL.contactPhone && !/x/i.test(SCHOOL.contactPhone) ? (
                <a
                  className="underline underline-offset-4 hover:text-white"
                  href={`tel:${String(SCHOOL.contactPhone).replace(/[^\d+]/g, '')}`}
                >
                  {SCHOOL.contactPhone}
                </a>
              ) : (
                <span className="text-blue-100">Đang cập nhật</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Bản quyền</p>
            <p className="mt-3 text-sm leading-relaxed text-blue-100">
              {SCHOOL.credit}{' '}
              Toàn bộ tư liệu, hình ảnh thuộc quyền quản lý của {SCHOOL.shortName}.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-blue-100/75">
          © {new Date().getFullYear()} {SCHOOL.shortName}. Lưu giữ truyền thống hiếu học, sáng tạo và tự hào.
        </div>
      </footer>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={() => {
            setShowLogin(false);
            setShowDashboard(true);
          }}
        />
      )}

      {showDashboard && (
        <AdminDashboard
          site={site}
          onClose={() => setShowDashboard(false)}
          onLogout={() => {
            sessionStorage.removeItem('hvt_logged');
            setShowDashboard(false);
          }}
          onChangeBanner={handleUpdateBanner}
          onChangeLogo={handleUpdateLogo}
          galleries={galleries}
          galleryCustomized={galleryCustomized}
          onChangeGallery={handleChangeGallery}
          onUploadFiles={handleUploadImages}
          onAddPost={handleAddPost}
          onUpdatePost={handleUpdatePost}
          onDeletePost={handleDeletePost}
          onChangeSchool={handleUpdateSchool}
          onReplaceAll={handleReplaceAll}
          onResetSeed={handleResetData}
        />
      )}

      {composeOpen && (
        <ComposeThreadModal
          onClose={() => setComposeOpen(false)}
          onSubmit={handleCreateThread}
          uploadImage={cloudMode ? uploadImageCloud : undefined}
        />
      )}
    </div>
  );
}