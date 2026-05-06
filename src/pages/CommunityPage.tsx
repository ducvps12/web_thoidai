import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import PageBackground from '@/components/shared/PageBackground';
import {
  MessageCircle, Users, ExternalLink, Plus, Calendar, ChevronRight,
  ThumbsUp, MessageSquare, Shield, AlertTriangle, Lightbulb, Newspaper,
  Download, Headphones,
} from 'lucide-react';
import bgCommunity from '@/assets/bg-community.jpg';
import { fetchPosts, type Post } from '@/lib/api';
import { useSEO, getPostUrl } from '@/lib/seo';

const communities = [
  { name: 'Facebook Group', desc: 'Cộng đồng 50.000+ thành viên', url: 'https://www.facebook.com/thoidaingocrong/', icon: Users, members: '50K+' },
  { name: 'Zalo Group', desc: 'Chat trực tiếp, tìm đội', url: 'https://zalo.me/g/uytblh319', icon: MessageCircle, members: '25K+' },
  { name: 'YouTube Channel', desc: 'Gameplay & Livestream', url: 'https://www.youtube.com/@huymetv007', icon: ExternalLink, members: '100K+' },
];

type ForumTab = 'all' | 'my' | 'admin';

const forumTabs: { key: ForumTab; label: string; icon: typeof Newspaper }[] = [
  { key: 'all', label: 'Tất cả bài đăng', icon: Newspaper },
  { key: 'my', label: 'Bài của tôi', icon: MessageSquare },
  { key: 'admin', label: 'Bài của Admin', icon: Shield },
];

interface UserInfo {
  id: number;
  username: string;
  is_admin: number;
}

export default function CommunityPage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [activeTab, setActiveTab] = useState<ForumTab>('all');

  useSEO({
    title: 'Cộng đồng',
    description: 'Cộng đồng Thời Đại Ngọc Rồng — Kết nối với hàng nghìn chiến binh, chia sẻ kinh nghiệm, chiến thuật và tham gia thảo luận.',
    canonical: '/community',
  });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { setUser(null); }
    }
  }, []);

  // Fetch community posts (category = 4)
  const { data, isLoading } = useQuery({
    queryKey: ['community-posts'],
    queryFn: () => fetchPosts({ category: 4, limit: 50 }),
  });

  const allPosts = data?.data || [];

  // Filter posts by tab
  const filteredPosts = allPosts.filter((post: Post) => {
    if (activeTab === 'my' && user) {
      return post.author_id === user.id;
    }
    if (activeTab === 'admin') {
      return post.status === 'approved' || post.author_name === 'admin';
    }
    return true;
  });

  return (
    <PageBackground src={bgCommunity}>
      <div className="py-8">
        <div className="container mx-auto px-4">

          {/* NRO-style layout: Main content + Sidebar */}
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">

            {/* ======= LEFT: Main Content ======= */}
            <div>
              {/* Forum Tabs */}
              <div className="mb-6 flex items-center gap-1 border-b border-border pb-px">
                {forumTabs.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors
                      ${activeTab === tab.key
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    <tab.icon size={15} />
                    {tab.label}
                    {activeTab === tab.key && (
                      <motion.div
                        layoutId="forum-tab-indicator"
                        className="absolute inset-x-0 -bottom-px h-[2px] gradient-fire rounded-full"
                      />
                    )}
                  </button>
                ))}

                {/* Post count */}
                <div className="ml-auto hidden sm:block text-xs text-muted-foreground">
                  {filteredPosts.length} bài viết
                </div>
              </div>

              {/* Filter info bar */}
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {activeTab === 'all' ? 'Hiển thị tất cả bài viết cộng đồng' :
                     activeTab === 'my' ? 'Bài viết của bạn' :
                     'Bài viết từ quản trị viên'}
                  </span>
                </div>
                {user ? (
                  <Link
                    to="/create-post?category=community"
                    className="gradient-fire inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105"
                  >
                    <Plus size={16} />
                    Đăng bài
                  </Link>
                ) : (
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    Đăng nhập để đăng bài
                  </Link>
                )}
              </div>

              {/* Post List - NRO Forum Style */}
              {isLoading ? (
                <div className="py-12 text-center text-muted-foreground">Đang tải bài viết...</div>
              ) : filteredPosts.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card/60 py-16 text-center backdrop-blur-sm">
                  <MessageCircle size={48} className="mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Chưa có bài viết nào.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredPosts.map((post: Post, i: number) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.03, 0.5) }}
                    >
                      <Link
                        to={getPostUrl(post.id, post.title)}
                        className="group block rounded-2xl border border-border bg-card transition-all hover:border-primary/20 hover:shadow-glow"
                      >
                        <div className="flex gap-4 p-4">
                          {/* Avatar */}
                          <div className="shrink-0">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 ring-2 ring-border">
                              <span className="font-display text-lg font-bold text-primary">
                                {(post.author_name || 'U')[0].toUpperCase()}
                              </span>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                {/* Author info */}
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-semibold text-primary">
                                    {post.author_name || 'Ẩn danh'}
                                  </span>
                                  {post.status === 'approved' && (
                                    <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                      <Shield size={9} /> ADMIN
                                    </span>
                                  )}
                                  <span className="text-[11px] text-muted-foreground">
                                    {getTimeAgo(post.created_at)}
                                  </span>
                                </div>

                                {/* Post title */}
                                <h4 className="font-display text-base font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                                  {post.title}
                                </h4>

                                {/* Preview text */}
                                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                                  {tryGetPreview(post.description)}
                                </p>
                              </div>

                              <ChevronRight size={18} className="mt-2 shrink-0 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                            </div>

                            {/* Bottom bar: like, comment, date */}
                            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1 hover:text-primary transition-colors">
                                <ThumbsUp size={13} /> Thích
                              </span>
                              <span className="flex items-center gap-1 hover:text-primary transition-colors">
                                <MessageSquare size={13} /> Bình luận
                              </span>
                              <span className="ml-auto flex items-center gap-1">
                                <Calendar size={11} />
                                {new Date(post.created_at).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* ======= RIGHT: Sidebar (NRO-style) ======= */}
            <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">

              {/* Auth Card */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-foreground">
                  <Users size={16} className="text-primary" />
                  ĐĂNG NHẬP HỆ THỐNG
                </h3>
                {user ? (
                  <div className="text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 ring-2 ring-primary/30">
                      <span className="font-display text-xl font-bold text-primary-foreground">{user.username[0].toUpperCase()}</span>
                    </div>
                    <p className="font-display font-semibold text-foreground">{user.username}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{user.is_admin ? 'Quản trị viên' : 'Thành viên'}</p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link to="/profile" className="rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors text-center">
                        Hồ sơ
                      </Link>
                      <Link to="/create-post?category=community" className="gradient-fire rounded-xl px-3 py-2 text-xs font-semibold text-primary-foreground text-center">
                        Đăng bài
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    <Link to="/auth" className="gradient-fire mb-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">
                      ➜ Đăng nhập
                    </Link>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <Link to="/auth?mode=register" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                        ✎ Đăng ký
                      </Link>
                      <Link to="/profile" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                        🔑 Quản mật khẩu
                      </Link>
                    </div>
                  </>
                )}
              </div>

              {/* Download Card */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-foreground">
                  <Download size={16} className="text-primary" />
                  TẢI GAME ĐA NỀN TẢNG
                </h3>
                <Link to="/download" className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-muted py-2.5 text-sm font-medium text-foreground hover:bg-muted/80 transition-colors">
                  💻 Tải phiên bản PC (Windows)
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <a href="#" className="rounded-xl bg-emerald-500/10 py-2 text-center text-xs font-semibold text-emerald-600 hover:bg-emerald-500/20 transition-colors">
                    📱 Android (APK)
                  </a>
                  <a href="#" className="rounded-xl bg-blue-500/10 py-2 text-center text-xs font-semibold text-blue-500 hover:bg-blue-500/20 transition-colors">
                    🍎 iPhone (iOS)
                  </a>
                  <a href="#" className="rounded-xl bg-red-500/10 py-2 text-center text-xs font-semibold text-red-500 hover:bg-red-500/20 transition-colors">
                    ☕ Java (J2ME)
                  </a>
                  <a href="#" className="rounded-xl bg-primary/10 py-2 text-center text-xs font-semibold text-primary hover:bg-primary/20 transition-colors">
                    ▶ CH Play
                  </a>
                </div>
              </div>

              {/* Support Card */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-foreground">
                  <Headphones size={16} className="text-primary" />
                  HỆ THỐNG HỖ TRỢ
                </h3>
                <p className="mb-3 text-xs text-muted-foreground">Bạn gặp vấn đề? Hãy liên hệ với đội ngũ quản trị viên ngay.</p>
                <a href="https://zalo.me/g/uytblh319" target="_blank" rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600 transition-colors">
                  💬 Chat với Admin
                </a>
              </div>

              {/* Community Links */}
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-foreground">
                  <MessageCircle size={16} className="text-primary" />
                  CỘNG ĐỒNG
                </h3>
                <div className="space-y-2.5">
                  {communities.map(c => (
                    <a key={c.name} href={c.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted group">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                        <c.icon size={16} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{c.name}</p>
                        <p className="text-[11px] text-muted-foreground">{c.members} thành viên</p>
                      </div>
                      <ChevronRight size={14} className="text-muted-foreground/40" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageBackground>
  );
}

/** Time ago in Vietnamese */
function getTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  if (days < 365) return `${Math.floor(days / 30)} tháng trước`;
  return `${Math.floor(days / 365)} năm trước`;
}

/** Try to extract a text preview from Editor.js JSON or plain text */
function tryGetPreview(description: string): string {
  try {
    const parsed = JSON.parse(description);
    if (parsed?.blocks) {
      const textBlock = parsed.blocks.find((b: any) => b.type === 'paragraph' || b.type === 'header');
      if (textBlock) {
        return textBlock.data.text?.replace(/<[^>]*>/g, '') || '';
      }
    }
  } catch {
    // plain text
  }
  return description.substring(0, 150);
}
