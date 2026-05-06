import AnimatedSection from '@/components/shared/AnimatedSection';
import { FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/lib/seo';

export default function TermsPage() {
  useSEO({
    title: 'Điều Khoản Sử Dụng',
    description: 'Điều khoản sử dụng của Thời Đại Ngọc Rồng — Quy định về quyền và nghĩa vụ của người chơi.',
    canonical: '/terms',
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
              <FileText size={28} className="text-primary" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Điều Khoản Sử Dụng</h1>
              <p className="mt-1 text-sm text-muted-foreground">Cập nhật lần cuối: 01/05/2026</p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-8 rounded-2xl border border-border bg-card p-8 text-foreground shadow-card md:p-10">
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">1. Chấp nhận điều khoản</h2>
              <p className="leading-relaxed text-muted-foreground">
                Bằng việc truy cập và sử dụng website Thời Đại Ngọc Rồng, bạn đồng ý tuân thủ các điều khoản và
                điều kiện được quy định dưới đây. Nếu bạn không đồng ý với bất kỳ điều khoản nào, vui lòng ngừng
                sử dụng dịch vụ.
              </p>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">2. Tài khoản người dùng</h2>
              <ul className="list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Bạn chịu trách nhiệm bảo mật thông tin tài khoản của mình</li>
                <li>Mỗi người chỉ được phép sở hữu một tài khoản chính</li>
                <li>Nghiêm cấm mua bán, trao đổi tài khoản dưới mọi hình thức</li>
                <li>Tên nhân vật không được chứa nội dung phản cảm, vi phạm pháp luật</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">3. Quy tắc trong game</h2>
              <p className="leading-relaxed text-muted-foreground">Người chơi phải tuân thủ các quy tắc sau:</p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li><strong className="text-foreground">Không sử dụng hack, cheat, hoặc phần mềm bên thứ ba</strong> để tạo lợi thế không công bằng</li>
                <li><strong className="text-foreground">Không khai thác bug/lỗi game.</strong> Nếu phát hiện lỗi, hãy báo cáo cho Admin</li>
                <li>Không spam chat, quấy rối, hoặc có hành vi gây ảnh hưởng tiêu cực đến người chơi khác</li>
                <li>Không sử dụng ngôn ngữ thô tục, kỳ thị, hoặc đe dọa</li>
                <li>Không lừa đảo giao dịch vật phẩm hoặc tiền trong game</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">4. Nạp tiền & Ủng hộ</h2>
              <ul className="list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Mọi khoản nạp tiền (ủng hộ ATM) là tự nguyện và <strong className="text-foreground">không hoàn lại</strong></li>
                <li>Giá trị nhận được trong game tương ứng với số tiền đã nạp theo bảng quy đổi công khai</li>
                <li>Chúng tôi có quyền thay đổi tỷ lệ quy đổi và phần thưởng nạp tiền</li>
                <li>Giao dịch nạp tiền sẽ được xử lý trong thời gian sớm nhất (thường dưới 5 phút)</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">5. Nội dung người dùng</h2>
              <p className="leading-relaxed text-muted-foreground">
                Khi đăng bài viết trên phần Cộng đồng, bạn đồng ý rằng:
              </p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Nội dung không vi phạm bản quyền, pháp luật Việt Nam</li>
                <li>Không đăng nội dung quảng cáo, spam, hoặc không liên quan</li>
                <li>Admin có quyền xóa bài viết vi phạm mà không cần thông báo trước</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">6. Xử lý vi phạm</h2>
              <p className="leading-relaxed text-muted-foreground">
                Tùy theo mức độ vi phạm, chúng tôi có thể áp dụng các hình thức xử lý:
              </p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Cảnh cáo qua tin nhắn trong game</li>
                <li>Khóa chat tạm thời (mute)</li>
                <li>Khóa tài khoản tạm thời hoặc vĩnh viễn (ban)</li>
                <li>Xóa vật phẩm, tiền tệ thu được từ hành vi gian lận</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">7. Giới hạn trách nhiệm</h2>
              <ul className="list-inside list-disc space-y-1.5 text-muted-foreground">
                <li>Dịch vụ được cung cấp &quot;nguyên trạng&quot; (as-is), không đảm bảo hoạt động liên tục 24/7</li>
                <li>Chúng tôi không chịu trách nhiệm cho mất mát dữ liệu do sự cố kỹ thuật ngoài tầm kiểm soát</li>
                <li>Server có thể bảo trì định kỳ hoặc khẩn cấp để nâng cấp và sửa lỗi</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-foreground">8. Thay đổi điều khoản</h2>
              <p className="leading-relaxed text-muted-foreground">
                Chúng tôi có quyền cập nhật điều khoản sử dụng bất kỳ lúc nào. Các thay đổi sẽ được thông báo
                trên website hoặc trong game. Việc tiếp tục sử dụng dịch vụ sau khi thay đổi đồng nghĩa với việc
                bạn chấp nhận các điều khoản mới.
              </p>
            </section>

            {/* Disclaimer */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                <strong className="text-foreground">Lưu ý:</strong> Thời Đại Ngọc Rồng là dự án phi thương mại, phục vụ
                mục đích học tập và giải trí. Mọi thương hiệu Dragon Ball thuộc về Akira Toriyama / Shueisha / Toei Animation.
                Dự án không liên kết với bất kỳ tổ chức thương mại nào.
              </p>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
