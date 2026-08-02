import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Bell, ShoppingCart, Mail, RefreshCw, Star, Settings } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const PREFS = [
  {
    key: 'pushNotifications',
    icon: Bell,
    label: 'Daily Supplement Reminders',
    sub: 'Browser notifications at your scheduled time',
  },
  {
    key: 'autoAddLowSupply',
    icon: ShoppingCart,
    label: 'Auto-Add Low Supply to Cart',
    sub: 'Automatically add supplements with < 3 days remaining',
  },
  {
    key: 'renewalReminders',
    icon: RefreshCw,
    label: 'Subscription Renewal Emails',
    sub: 'Email alert 2 days before each renewal',
  },
  {
    key: 'weeklyReport',
    icon: Mail,
    label: 'Weekly Loyalty Report',
    sub: 'Weekly summary of your points & activity',
  },
  {
    key: 'reviewRequests',
    icon: Star,
    label: 'Review Request Emails',
    sub: 'Email asking for a review after delivery',
  },
];

export default function AutomationSettings({ profile, profileId, onUpdate }) {
  const prefs = profile?.automationPrefs || {};
  const [saving, setSaving] = useState(null);

  const getValue = (key) => prefs[key] !== false; // default true

  const handleToggle = async (key) => {
    if (!profileId) return;
    setSaving(key);
    const updated = { ...prefs, [key]: !getValue(key) };
    try {
      await base44.entities.UserProfile.update(profileId, { automationPrefs: updated });
      onUpdate(updated);
    } catch (e) {
      console.error(e);
    }
    setSaving(null);
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-3">
      <div className="px-2 py-2 flex items-center gap-2">
        <Settings className="w-3.5 h-3.5 text-muted-foreground" />
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Automation Settings</p>
      </div>
      <div className="space-y-1.5">
        {PREFS.map(({ key, icon: Icon, label, sub }) => {
          const enabled = getValue(key);
          const isSaving = saving === key;
          return (
            <div
              key={key}
              className="flex items-center justify-between gap-3 px-3 py-3 rounded-xl bg-secondary/40"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${enabled ? 'bg-forest/10' : 'bg-card'}`}>
                  <Icon className={`w-4 h-4 ${enabled ? 'text-forest' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
              </div>
              <Switch
                checked={enabled}
                onCheckedChange={() => handleToggle(key)}
                disabled={isSaving}
                className="flex-shrink-0"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}