import { RecurrenceType, Task, User } from '@prisma/client';
import { prisma } from '../db';
import { parseTaskInput } from './taskParser';

type TelegramUser = {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
};

export async function ensureUser(telegramUser: TelegramUser): Promise<User> {
  const telegramId = BigInt(telegramUser.id);
  const fullName = [telegramUser.first_name, telegramUser.last_name].filter(Boolean).join(' ').trim() || null;

  return prisma.user.upsert({
    where: { telegramId },
    update: {
      username: telegramUser.username || null,
      fullName,
    },
    create: {
      telegramId,
      username: telegramUser.username || null,
      fullName,
    },
  });
}

export async function createTaskFromNaturalInput(params: {
  rawInput: string;
  chatId: bigint;
  timezone: string;
  geminiApiKey?: string | null;
  telegramUser: TelegramUser;
}): Promise<Task> {
  const user = await ensureUser(params.telegramUser);
  const parsed = await parseTaskInput(params.rawInput, params.geminiApiKey);

  return prisma.task.create({
    data: {
      title: parsed.title,
      userId: user.id,
      chatId: params.chatId,
      recurrence: parsed.recurrence,
      timezone: params.timezone,
      nextReminderAt: parsed.firstReminderAt,
      recurrenceRule: parsed.recurrence === RecurrenceType.NONE ? null : parsed.recurrence,
    },
  });
}

export async function listOpenTasksByUser(telegramUserId: bigint): Promise<Task[]> {
  const user = await prisma.user.findUnique({ where: { telegramId: telegramUserId } });
  if (!user) {
    return [];
  }

  return prisma.task.findMany({
    where: {
      userId: user.id,
      isCompleted: false,
    },
    orderBy: {
      nextReminderAt: 'asc',
    },
  });
}
