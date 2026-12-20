import type { Session } from '../types/f1';

/** A session without a time is treated as local midnight on its date. */
export const toDate = ({ date, time }: Session) =>
  new Date(`${date}T${time ?? '00:00:00'}`);

const format = (session: Session, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', options).format(toDate(session));

export const formatWeekday = (session: Session) =>
  format(session, { weekday: 'short' });

export const formatShortDate = (session: Session) =>
  format(session, { month: 'short', day: 'numeric' });

export const formatLongDate = (session: Session) =>
  format(session, { month: 'long', day: 'numeric' });

export const formatShortDateTime = (session: Session) =>
  format(session, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

export const formatLongDateTime = (session: Session) =>
  format(session, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

export const formatCountdown = (session: Session, now = new Date()) => {
  const days = Math.ceil(
    (toDate(session).getTime() - now.getTime()) / 86_400_000
  );
  if (days <= 0) return 'Today';
  if (days === 1) return 'In 1 day';
  return `In ${days} days`;
};

export const getAge = (dateOfBirth: string, now = new Date()) => {
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const hadBirthday =
    now.getMonth() + 1 > month ||
    (now.getMonth() + 1 === month && now.getDate() >= day);
  return now.getFullYear() - year - (hadBirthday ? 0 : 1);
};
