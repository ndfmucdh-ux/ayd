import { motion } from 'framer-motion';

const RINGS = [
  {
    key: 'supplements',
    label: 'Supplements',
    color: '#FF6B6B',
    trackColor: 'rgba(255,107,107,0.15)',
    size: 120,
    strokeWidth: 10,
  },
  {
    key: 'streak',
    label: 'Streak',
    color: '#4CD964',
    trackColor: 'rgba(76,217,100,0.15)',
    size: 88,
    strokeWidth: 9,
  },
  {
    key: 'orders',
    label: 'Orders',
    color: '#007AFF',
    trackColor: 'rgba(0,122,255,0.15)',
    size: 56,
    strokeWidth: 8,
  },
];

function Ring({ color, trackColor, size, strokeWidth, progress, label, value, maxValue, delay = 0 }) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const offset = circumference * (1 - clampedProgress);
  const center = size / 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <motion.circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, delay, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>
        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.4, duration: 0.4 }}
            className="font-bold leading-none"
            style={{ color, fontSize: size === 120 ? 22 : size === 88 ? 16 : 12 }}
          >
            {value}
          </motion.span>
        </div>
      </div>
      <p className="text-[10px] font-semibold text-muted-foreground">{label}</p>
      <p className="text-[9px] text-muted-foreground/60">of {maxValue}</p>
    </div>
  );
}

export default function GoalRings({ profile, subscriptions = [], todayChecked = 0 }) {
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const supplementGoal = activeSubs.length || 1;
  const streakGoal = 30;
  const ordersGoal = 10;

  const supplementProgress = supplementGoal > 0 ? todayChecked / supplementGoal : 0;
  const streakProgress = (profile?.streak || 0) / streakGoal;
  const ordersProgress = Math.min(1, (profile?.loyaltyPoints || 0) / 500); // proxy via pts

  const ringData = [
    { ...RINGS[0], progress: supplementProgress, value: `${todayChecked}`, maxValue: `${supplementGoal}`, delay: 0 },
    { ...RINGS[1], progress: streakProgress, value: `${profile?.streak || 0}d`, maxValue: `${streakGoal}d`, delay: 0.15 },
    { ...RINGS[2], progress: ordersProgress, value: `${profile?.loyaltyPoints || 0}`, maxValue: '500pts', delay: 0.3 },
  ];

  return (
    <div className="bg-[#1C1C1E] rounded-3xl p-5 border border-white/8 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-white text-base">Activity Rings</h3>
          <p className="text-[10px] text-white/40 mt-0.5">Today's wellness goals</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {[
            { color: '#FF6B6B', label: 'Supplements' },
            { color: '#4CD964', label: 'Streak' },
            { color: '#007AFF', label: 'Points' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-white/50">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Concentric rings — stacked visually */}
      <div className="relative flex items-center justify-center" style={{ height: 130 }}>
        {/* Outer ring */}
        <div className="absolute">
          <Ring {...ringData[0]} />
        </div>
        {/* Middle ring */}
        <div className="absolute">
          <Ring {...ringData[1]} />
        </div>
        {/* Inner ring */}
        <div className="absolute">
          <Ring {...ringData[2]} />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mt-5">
        {ringData.map((r, i) => (
          <div key={r.key} className="text-center">
            <p className="font-bold text-sm" style={{ color: r.color }}>{r.value}</p>
            <p className="text-[9px] text-white/40">{r.label}</p>
            <div className="w-full h-1 rounded-full mt-1" style={{ backgroundColor: r.trackColor }}>
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: r.color }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, r.progress * 100)}%` }}
                transition={{ duration: 1, delay: r.delay + 0.3, ease: 'easeOut' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}