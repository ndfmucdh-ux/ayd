import { useEffect, useRef } from 'react';

const TODAY = () => new Date().toISOString().split('T')[0];

/**
 * Schedules a browser Notification API reminder for unchecked active supplements.
 * Fires at the user's saved reminderTime (HH:MM). Respects the automationPrefs.pushNotifications flag.
 *
 * @param {Array}  subscriptions   - all Subscription records for the user
 * @param {string} reminderTime    - "HH:MM" from profile.reminderTime, defaults to "09:00"
 * @param {object} automationPrefs - profile.automationPrefs; reads pushNotifications flag
 */
export function useSupplementNotifications(subscriptions, reminderTime = '09:00', automationPrefs = {}) {
  const timerRef = useRef([]);

  useEffect(() => {
    // Clear any previously scheduled timers
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    // Respect user opt-out
    if (automationPrefs?.pushNotifications === false) return;
    if (!('Notification' in window)) return;
    if (!subscriptions?.length) return;

    const activeSubs = subscriptions.filter(s => s.status === 'active');
    if (activeSubs.length === 0) return;

    const notCheckedToday = activeSubs.filter(s => s.lastCheckinDate !== TODAY());
    if (notCheckedToday.length === 0) return;

    const scheduleNotification = () => {
      const [hours, minutes] = (reminderTime || '09:00').split(':').map(Number);
      const now = new Date();
      const target = new Date();
      target.setHours(hours, minutes, 0, 0);

      // If already past today's time, schedule for tomorrow
      if (target <= now) target.setDate(target.getDate() + 1);

      const delay = target.getTime() - now.getTime();
      const names = notCheckedToday.slice(0, 3).map(s => s.productName).filter(Boolean);
      const body = names.length > 0
        ? `Time to take: ${names.join(', ')}`
        : `You have ${notCheckedToday.length} supplement${notCheckedToday.length > 1 ? 's' : ''} to take today`;

      const timerId = setTimeout(() => {
        if (Notification.permission === 'granted') {
          const n = new Notification('🌿 AYD Health Reminder', {
            body,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: 'supplement-reminder',
            renotify: true,
          });
          n.onclick = () => { window.focus(); n.close(); };
        }
      }, delay);

      timerRef.current.push(timerId);
    };

    if (Notification.permission === 'granted') {
      scheduleNotification();
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') scheduleNotification();
      });
    }

    return () => {
      timerRef.current.forEach(clearTimeout);
      timerRef.current = [];
    };
  }, [subscriptions, reminderTime, automationPrefs?.pushNotifications]);
}