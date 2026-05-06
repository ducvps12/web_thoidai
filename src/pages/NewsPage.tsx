import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import PageBackground from '@/components/shared/PageBackground';
import {
  Search, ChevronLeft, ChevronRight, Newspaper, BookOpen, Flame,
  Clock, CalendarDays, User, ArrowUpRight, Sparkles, X,
} from 'lucide-react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import bgNews from '@/assets/bg-news.jpg';
import { fetchPosts, type Post } from '@/lib/api';
import { useSEO, getPostUrl } from '@/lib/seo';

/* ── Category config ── */
const CATEGORY_LABELS: Record<number, string> = { 0: 'Tin tức', 1: 'Sự kiện', 2: 'Hướng dẫn', 3: 'Cập nhật', 4: 'Cộng đồng' };

type TabKey = 'all' | 'news' | 'events' | 'guides' | 'updates';

const TAB_CONFIG: { key: TabKey; label: string; icon: typeof Newspaper; category?: string; desc: string }[] = [
  { key: 'all',     label: 'Tất cả',    icon: Sparkles,  desc: 'Tổng hợp mọi nội dung' },
  { key: 'news',    label: 'Tin tức',    icon: Newspaper, category: '0', desc: 'Tin tức mới nhất' },
  { key: 'events',  label: 'Sự kiện',   icon: Flame,     category: '1', desc: 'Sự kiện đang diễn ra' },
  { key: 'guides',  label: 'Hướng dẫn', icon: BookOpen,  category: '2', desc: 'Bài hướng dẫn từ Admin' },
  { key: 'updates', label: 'Cập nhật',  icon: CalendarDays, category: '3', desc: 'Cập nhật phiên bản' },
];

const PER_PAGE = 9;

/* ── Countdown hook (for events) ── */
function useCountdown(endDate: string | null) {
  const [remaining, setRemaining] = useState(() => {
    if (!endDate) return 0;
    return Math.max(0, Math.floor((new Date(endDate).getTime() - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!endDate) return;
    const interval = setInterval(() => {
      setRemaining(Math.max(0, Math.floor((new Date(endDate).getTime() - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  if (remaining <= 0) return null;
  const d = Math.floor(remaining / 86400);
  const h = Math.floor((remaining % 86400) / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  return `${d}d ${h}h ${m}m ${s}s`;
}

/* ── Helpers ── */
function tryGetPreview(description: string): string {
  try {
    const parsed = JSON.parse(description);
    if (parsed?.blocks) {
      const texts = parsed.blocks
        .filter((b: any) => b.type === 'paragraph' || b.type === 'header')
        .map((b: any) => b.data?.text?.replace(/<[^>]*>/g, '') || '')
        .join(' ');
      return texts.substring(0, 160) || '';
    }
  } catch { /* plain text */ }
  return description.substring(0, 160);
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  return new Date(dateStr).toLocaleDateString('vi-VN');
}

function getCategoryColor(cat: number) {
  switch (cat) {
    case 0: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 1: return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 2: return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    case 3: return 'bg-violet-500/10 text-violet-500 border-violet-500/20';
    case 4: return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}

/* ── Event Card (special rendering) ── */
function EventCountdownBadge({ endDate }: { endDate: string | null }) {
  const cd = useCountdown(endDate);
  if (!cd) return null;
  return (
    <span className="flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-mono font-semibold text-red-500">
      <Clock size={11} /> {cd}
    </span>
  );
}

/* ── Main Component ── */
export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Auto-detect tab: from ?tab= param or from pathname (/events, /guides)
  const getInitialTab = (): TabKey => {
    const tabParam = searchParams.get('tab') as TabKey;
    if (tabParam && TAB_CONFIG.some(t => t.key === tabParam)) return tabParam;
    if (location.pathname === '/events') return 'events';
    if (location.pathname === '/guides') return 'guides';
    return 'all';
  };

  const [activeTab, setActiveTab] = useState<TabKey>(getInitialTab);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Sync tab when route changes (e.g. navigating from /events to /news)
  useEffect(() => {
    setActiveTab(getInitialTab());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  useSEO({
    title: activeTab === 'all' ? 'Tin tức & Sự kiện' : TAB_CONFIG.find(t => t.key === activeTab)?.label || 'Tin tức',
    description: 'Cập nhật tin tức, sự kiện, hướng dẫn chơi Thời Đại Ngọc Rồng — Game nhập vai Dragon Ball huyền thoại.',
    canonical: '/news',
  });

  const tabConfig = TAB_CONFIG.find(t => t.key === activeTab)!;
  const categoryParam = tabConfig.category;
  // Khi "Tất cả" thì loại trừ category 4 (Cộng đồng) vì có trang riêng
  const excludeCategory = activeTab === 'all' ? '4' : undefined;

  const { data, isLoading } = useQuery({
    queryKey: ['news-unified', search, categoryParam, excludeCategory, page],
    queryFn: () => fetchPosts({
      search: search || undefined,
      category: categoryParam,
      excludeCategory,
      page,
      limit: PER_PAGE,
      searchMode: search ? 'title_first' : undefined,
    }),
  });

  const posts = data?.data || [];
  const totalPages = data?.totalPages || 1;

  const handleTabChange = (key: TabKey) => {
    setActiveTab(key);
    setPage(1);
    setSearch('');
    if (key === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: key });
    }
  };

  return (
    <PageBackground src={bgNews}>
      <div className="py-8">
        <div className="container mx-auto px-4">

          {/* ── Page Header ── */}
          <div className="mb-8 text-center">
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Tin tức & Sự kiện
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Cập nhật mới nhất từ Thời Đại Ngọc Rồng
            </p>
          </div>

          {/* ── Tabs ── */}
          <div className="mb-6 flex items-center gap-1 overflow-x-auto border-b border-border pb-px scrollbar-hide">
            {TAB_CONFIG.map(tab => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors
                  ${activeTab === tab.key ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <tab.icon size={15} />
                {tab.label}
                {activeTab === tab.key && (
                  <motion.div
                    layoutId="news-tab-indicator"
                    className="absolute inset-x-0 -bottom-px h-[2px] gradient-fire rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* ── Search + Info Bar ── */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Tìm kiếm bài viết..."
                className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {search && (
                <button onClick={() => { setSearch(''); setPage(1); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X size={16} />
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {tabConfig.desc} · {data?.total || 0} bài viết
            </p>
          </div>

          {/* ── Content ── */}
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center text-muted-foreground">
              <tabConfig.icon size={48} className="mb-4 opacity-30" />
              <p className="text-lg font-medium">Chưa có bài viết nào</p>
              <p className="mt-1 text-sm">Hãy quay lại sau nhé!</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + page + search}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {/* Grid */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {posts.map((post: Post, i: number) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.4) }}
                    >
                      <Link
                        to={getPostUrl(post.id, post.title)}
                        className="group relative flex h-full flex-col rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/30 hover:shadow-glow"
                      >
                        {/* Card Header */}
                        <div className="flex items-start justify-between gap-2 p-5 pb-0">
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryColor(post.category)}`}>
                              {post.category === 2 && <BookOpen size={11} />}
                              {post.category === 1 && <Flame size={11} />}
                              {post.category === 0 && <Newspaper size={11} />}
                              {CATEGORY_LABELS[post.category] || 'Khác'}
                            </span>
                            {post.badge && (
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                post.badge === 'HOT' ? 'bg-red-500/15 text-red-500' :
                                post.badge === 'NEW' ? 'bg-emerald-500/15 text-emerald-500' :
                                'bg-muted text-muted-foreground'
                              }`}>{post.badge}</span>
                            )}
                          </div>
                          <ArrowUpRight size={16} className="shrink-0 text-muted-foreground/30 transition-all group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>

                        {/* Card Body */}
                        <div className="flex flex-1 flex-col p-5 pt-3">
                          <h3 className="font-display text-base font-semibold text-foreground line-clamp-2 transition-colors group-hover:text-primary">
                            {post.title}
                          </h3>
                          <p className="mt-2 flex-1 text-sm text-muted-foreground line-clamp-3">
                            {tryGetPreview(post.description)}
                          </p>

                          {/* Event countdown */}
                          {post.category === 1 && post.event_end && (
                            <div className="mt-3">
                              <EventCountdownBadge endDate={post.event_end} />
                            </div>
                          )}

                          {/* Footer */}
                          <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
                            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <CalendarDays size={12} />
                              {getTimeAgo(post.created_at)}
                            </span>
                            {post.author_name && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <User size={11} />
                                <span className="font-medium text-foreground">{post.author_name}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                      className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30">
                      <ChevronLeft size={18} />
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 7) {
                        pageNum = i + 1;
                      } else if (page <= 4) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 3) {
                        pageNum = totalPages - 6 + i;
                      } else {
                        pageNum = page - 3 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${
                            page === pageNum ? 'gradient-fire text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
                          }`}
                        >{pageNum}</button>
                      );
                    })}
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                      className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30">
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </PageBackground>
  );
}
