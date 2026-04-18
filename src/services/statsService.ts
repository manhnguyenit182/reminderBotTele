import { prisma } from '../db';
import { getStartEndOfToday, getStartEndOfWeek } from '../utils/time';

export type StatsPeriod = 'today' | 'week';

export async function buildStatsMessage(telegramUserId: bigint, period: StatsPeriod): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { telegramId: telegramUserId },
  });

  if (!user) {
    return 'Bạn chưa có công việc nào để thống kê.';
  }

  const now = new Date();
  const { start, end } = period === 'today' ? getStartEndOfToday(now) : getStartEndOfWeek(now);

  const events = await prisma.reminderEvent.findMany({
    where: {
      task: { userId: user.id },
      sentAt: {
        gte: start,
        lte: end,
      },
    },
    include: {
      task: true,
    },
    orderBy: { sentAt: 'asc' },
  });

  if (events.length === 0) {
    return `Không có dữ liệu nhắc việc trong ${period === 'today' ? 'hôm nay' : 'tuần này'}.`;
  }

  const completed = events.filter((event) => event.doneAt !== null);
  const pending = events.filter((event) => event.doneAt === null);

  const percent = Math.round((completed.length / events.length) * 100);
  const completedLines = completed.map((event) => `- ${event.task.title}`);
  const pendingLines = pending.map((event) => `- ${event.task.title}`);

  return [
    `Thống kê ${period === 'today' ? 'hôm nay' : 'tuần này'}:`,
    `- Tổng số việc đã nhắc: ${events.length}`,
    `- Hoàn thành: ${completed.length}`,
    `- Chưa hoàn thành: ${pending.length}`,
    `- Tỷ lệ hoàn thành: ${percent}%`,
    '',
    'Việc đã hoàn thành:',
    completedLines.length > 0 ? completedLines.join('\n') : '- Không có',
    '',
    'Việc chưa hoàn thành:',
    pendingLines.length > 0 ? pendingLines.join('\n') : '- Không có',
  ].join('\n');
}
