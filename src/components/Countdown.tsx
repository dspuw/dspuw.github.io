import { useEffect, useState } from 'react';

interface Props {
  /** Upcoming events, in date order. The countdown always points at the first one still ahead. */
  events: { start: string; title: string }[];
}

function next(events: Props['events']) {
  const now = Date.now();
  return events.find((event) => new Date(event.start).getTime() > now) ?? null;
}

function remaining(target: number) {
  const ms = Math.max(target - Date.now(), 0);
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
  };
}

export default function Countdown({ events }: Props) {
  const [upcoming, setUpcoming] = useState(() => next(events));
  const [left, setLeft] = useState(() => (upcoming ? remaining(new Date(upcoming.start).getTime()) : null));

  useEffect(() => {
    const tick = () => {
      const event = next(events);
      setUpcoming(event);
      setLeft(event ? remaining(new Date(event.start).getTime()) : null);
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [events]);

  if (!upcoming || !left) return null;

  const parts = [
    ['days', left.days],
    ['hours', left.hours],
    ['minutes', left.minutes],
  ] as const;

  return (
    <div className="rounded-card bg-bg p-8 sm:p-10">
      <p className="text-small text-text-muted">Next up: {upcoming.title}</p>
      <dl className="mt-4 flex gap-8">
        {parts.map(([label, value]) => (
          <div key={label}>
            <dt className="sr-only">{label}</dt>
            <dd className="font-display text-[3rem] leading-none font-semibold tracking-[-0.04em] text-primary tabular-nums">{value}</dd>
            <p aria-hidden="true" className="mt-1 text-small text-text-muted capitalize">
              {label}
            </p>
          </div>
        ))}
      </dl>
    </div>
  );
}
