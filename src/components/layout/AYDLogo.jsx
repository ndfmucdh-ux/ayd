export default function AYDLogo({ size = 'md', showText = true }) {
  const sizes = {
    sm: { img: 'w-6 h-6', text: 'text-base', sub: 'text-[8px]' },
    md: { img: 'w-8 h-8', text: 'text-lg', sub: 'text-[9px]' },
    lg: { img: 'w-12 h-12', text: 'text-2xl', sub: 'text-xs' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-2">
      <img
        src="https://media.base44.com/images/public/69f847987f81cbbdb38ba23b/12c72bc6c_IMG_1879.jpeg"
        alt="AYD Supplements"
        className={`${s.img} rounded-lg object-cover flex-shrink-0`}
      />
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-bold text-foreground tracking-tight ${s.text}`}>AYD</span>
          <span className={`text-muted-foreground font-medium uppercase tracking-widest ${s.sub}`}>Supplements</span>
        </div>
      )}
    </div>
  );
}