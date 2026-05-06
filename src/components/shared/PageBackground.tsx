import { motion } from 'framer-motion';

interface PageBackgroundProps {
  src: string;
  alt?: string;
  banner?: boolean;
  children: React.ReactNode;
}

export default function PageBackground({ src, alt = '', banner = true, children }: PageBackgroundProps) {
  return (
    <div className="relative min-h-screen">
      {/* Background image layer — absolute, not fixed, so it scrolls naturally */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          style={{ filter: 'blur(6px) saturate(1.2)' }}
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 40, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Multi-layer overlay for professional depth */}
        {/* Main color overlay — stronger opacity for readability */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(
              180deg,
              hsl(var(--background) / 0.88) 0%,
              hsl(var(--background) / 0.82) 30%,
              hsl(var(--background) / 0.85) 60%,
              hsl(var(--background) / 0.92) 100%
            )`,
          }}
        />

        {/* Subtle warm vignette — adds depth around edges */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at 50% 0%, transparent 40%, hsl(var(--background) / 0.3) 100%)',
          }}
        />

        {/* Tiny accent glow at top center */}
        <motion.div
          className="absolute left-1/2 top-0 h-64 w-[600px] -translate-x-1/2 rounded-full"
          style={{
            background: 'radial-gradient(ellipse, hsl(30 90% 50% / 0.06), transparent 70%)',
            filter: 'blur(40px)',
          }}
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative z-10">
        {/* Page Banner */}
        {banner && (
          <div className="relative overflow-hidden">
            <div className="h-[180px] md:h-[220px] lg:h-[260px] relative">
              <img
                src="/images/banner.png"
                alt="Thời Đại Ngọc Rồng Banner"
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* Gradient overlay bottom → seamless blend with page */}
              <div
                className="absolute inset-x-0 bottom-0 h-20"
                style={{
                  background: `linear-gradient(to top, hsl(var(--background) / 0.95), transparent)`,
                }}
              />
            </div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
