import { motion } from 'framer-motion';

export default function AYDLogo({ size = 'md', showText = true, whiteText = false }) {
  const sizes = {
    sm: { img: 'w-8 h-8', text: 'text-base', sub: 'text-[8px]', gap: 'gap-2' },
    md: { img: 'w-10 h-10', text: 'text-lg', sub: 'text-[9px]', gap: 'gap-2.5' },
    lg: { img: 'w-14 h-14', text: 'text-2xl', sub: 'text-xs', gap: 'gap-3' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <motion.div
      className={`flex items-center ${s.gap}`}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Logo mark with glow ring */}
      <motion.div
        className="relative flex-shrink-0"
        whileHover={{ scale: 1.06 }}
        transition={{ duration: 0.2 }}
      >
        <div className="absolute inset-0 rounded-xl bg-forest/20 blur-sm scale-110" />
        <img
          src="https://media.base44.com/images/public/69f847987f81cbbdb38ba23b/12c72bc6c_IMG_1879.jpeg"
          alt="AYD Supplements"
          className={`${s.img} rounded-xl object-cover relative z-10 ring-1 ring-forest/20`}
        />
      </motion.div>

      {showText && (
        <motion.div
          className="flex flex-col leading-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.35 }}
        >
          <span className={`font-extrabold tracking-tight ${s.text} ${whiteText ? 'text-white' : 'text-forest'}`}>AYD</span>
          <span className={`font-semibold uppercase tracking-[0.18em] ${s.sub} ${whiteText ? 'text-white/60' : 'text-muted-foreground'}`}>
            Health
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}