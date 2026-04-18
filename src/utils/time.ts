import { RecurrenceType, Task } from '@prisma/client';

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(totalSeconds, 0);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainSeconds = seconds % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} giờ`);
  if (minutes > 0) parts.push(`${minutes} phút`);
  if (remainSeconds > 0 || parts.length === 0) parts.push(`${remainSeconds} giây`);
  return parts.join(' ');
}

export function getStartEndOfToday(now: Date): { start: Date; end: Date } {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function getStartEndOfWeek(now: Date): { start: Date; end: Date } {
  const current = new Date(now);
  const day = current.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const start = new Date(current);
  start.setDate(current.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export function getNextReminderTime(task: Task, fromDate: Date = new Date()): Date | null {
  if (task.recurrence === RecurrenceType.NONE) {
    return null;
  }

  const base = task.nextReminderAt && task.nextReminderAt > fromDate ? task.nextReminderAt : fromDate;
  const next = new Date(base);

  if (task.recurrence === RecurrenceType.DAILY) {
    next.setDate(next.getDate() + 1);
    return next;
  }

  if (task.recurrence === RecurrenceType.WEEKLY) {
    next.setDate(next.getDate() + 7);
    return next;
  }

  return null;
}
