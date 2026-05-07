import { Clock, CheckCircle, Package, Truck, Home, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const STEPS = [
  { key: 'confirmed',        label: 'Confirmed',        icon: CheckCircle },
  { key: 'processing',       label: 'Processing',       icon: Package },
  { key: 'shipped',          label: 'Shipped',          icon: Truck },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Home },
  { key: 'delivered',        label: 'Delivered',        icon: CheckCircle },
];

const STATUS_ORDER = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

export default function OrderStatusTracker({ order }) {
  if (order.status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-red-50 rounded-xl border border-red-100">
        <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />
        <p className="text-xs font-semibold text-destructive">Order Cancelled</p>
      </div>
    );
  }

  const currentIdx = STATUS_ORDER.indexOf(order.status);

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between relative">
        {/* connector line behind steps */}
        <div className="absolute left-0 right-0 top-[14px] h-0.5 bg-border mx-[14px]" />
        <motion.div
          className="absolute left-0 top-[14px] h-0.5 bg-forest mx-[14px]"
          initial={{ width: 0 }}
          animate={{
            width: currentIdx <= 0 ? '0%' : `${Math.min(100, ((currentIdx - 1) / (STEPS.length - 1)) * 100)}%`
          }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />

        {STEPS.map((step, i) => {
          const stepStatusIdx = STATUS_ORDER.indexOf(step.key);
          const done = currentIdx >= stepStatusIdx;
          const active = currentIdx === stepStatusIdx;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center z-10 flex-1">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all',
                  done
                    ? 'bg-forest border-forest text-white'
                    : 'bg-background border-border text-muted-foreground'
                )}
              >
                {active && !done ? (
                  <div className="w-2 h-2 rounded-full bg-forest animate-pulse" />
                ) : (
                  <Icon className="w-3.5 h-3.5" />
                )}
              </motion.div>
              <p className={cn(
                'text-[9px] font-semibold mt-1 text-center leading-tight',
                done ? 'text-forest' : 'text-muted-foreground'
              )}>
                {step.label}
              </p>
            </div>
          );
        })}
      </div>

      {order.trackingNumber && (
        <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-sage-light rounded-xl">
          <Truck className="w-3.5 h-3.5 text-forest flex-shrink-0" />
          <p className="text-xs text-forest font-semibold">
            Tracking: {order.trackingNumber}
          </p>
          {order.trackingUrl && (
            <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer"
              className="ml-auto text-[10px] font-bold text-forest underline">
              Track →
            </a>
          )}
        </div>
      )}
    </div>
  );
}