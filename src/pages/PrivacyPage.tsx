import AnimatedSection from '@/components/shared/AnimatedSection';
import { Shield, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/lib/seo';

export default function PrivacyPage() {
  useSEO({
    title: 'Chính Sách Bảo Mật',
    description: 'Chính sách bảo mật của Thời Đại Ngọc Rồng — Cam kết bảo vệ thông tin cá nhân của người chơi.',
    canonical: '/privacy',
  });

  return (
    <div className="py-20">
      <div className="container mx-auto max-w-3xl px-4">
        <AnimatedSection>
          {/* Back link */}
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft size={16} />
            Quay lại trang chủ
          </Link>

          {/* Header */}
          <div className="mb-10 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Shield size={28} className="text-primary" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Chính Sách Bảo Mật</h1>
              <p className="mt-1 text-sm text-muted-foreground">Cập nhật lần cuối: 01/05/2026</p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-8 rounded-2xl border border-border bg-card p-8 text-foreground shadow-card md:p-10">
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">1. Thu thập thông tin</h2>
              <p className="leading-relaxed text-muted-foreground">
                Khi bạn đăng ký tài khoản tại Thời Đại Ngọc Rồng, chúng tôi có thể thu thập các thông tin sau:
              </p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Tên đăng nhập (username) do bạn tự chọn</li>
                <li>Mật khẩu (được mã hóa và lưu trữ an toàn)</li>
                <li>Thông tin nhân vật trong game</li>
                <li>Lịch sử giao dịch nạp tiền (nếu có)</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">2. Mục đích sử dụng</h2>
              <p className="leading-relaxed text-muted-foreground">Thông tin được thu thập nhằm:</p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Cung cấp và duy trì dịch vụ game</li>
                <li>Xác thực danh tính người chơi</li>
                <li>Hỗ trợ xử lý các vấn đề kỹ thuật và khiếu nại</li>
                <li>Cải thiện trải nghiệm người dùng</li>
                <li>Gửi thông báo về cập nhật và sự kiện (nếu bạn đồng ý)</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">3. Bảo vệ thông tin</h2>
              <p className="leading-relaxed text-muted-foreground">
                Chúng tôi cam kết bảo vệ thông tin của bạn bằng các biện pháp bảo mật hợp lý, bao gồm:
              </p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Mã hóa mật khẩu bằng thuật toán hash an toàn</li>
                <li>Sử dụng kết nối HTTPS cho toàn bộ website</li>
                <li>Hạn chế quyền truy cập vào dữ liệu cá nhân</li>
                <li>Sao lưu dữ liệu định kỳ để tránh mất mát</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">4. Chia sẻ thông tin</h2>
              <p className="leading-relaxed text-muted-foreground">
                Chúng tôi <strong className="text-foreground">không bán, trao đổi hay chuyển giao</strong> thông tin cá nhân
                của bạn cho bên thứ ba, trừ khi được yêu cầu bởi pháp luật hoặc có sự đồng ý rõ ràng của bạn.
              </p>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">5. Cookie</h2>
              <p className="leading-relaxed text-muted-foreground">
                Website sử dụng cookie để lưu phiên đăng nhập và tùy chọn giao diện (ví dụ: chế độ sáng/tối).
                Bạn có thể tắt cookie trong trình duyệt, tuy nhiên một số tính năng có thể bị ảnh hưởng.
              </p>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">6. Quyền của bạn</h2>
              <p className="leading-relaxed text-muted-foreground">Bạn có quyền:</p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Yêu cầu xem thông tin cá nhân mà chúng tôi lưu trữ</li>
                <li>Yêu cầu chỉnh sửa hoặc xóa tài khoản</li>
                <li>Từ chối nhận thông báo tiếp thị</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">7. Liên hệ</h2>
              <p className="leading-relaxed text-muted-foreground">
                Nếu có bất kỳ câu hỏi nào về chính sách bảo mật, vui lòng liên hệ với chúng tôi qua:
              </p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Fanpage Facebook: <a href="https://www.facebook.com/thoidaingocrong" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Thời Đại Ngọc Rồng</a></li>
                <li>Nhóm Zalo cộng đồng</li>
              </ul>
            </section>

            {/* Disclaimer */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                <strong className="text-foreground">Lưu ý:</strong> Thời Đại Ngọc Rồng là dự án phi thương mại, phục vụ
                mục đích học tập và giải trí. Chúng tôi có quyền cập nhật chính sách này bất kỳ lúc nào mà không cần
                thông báo trước.
              </p>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
