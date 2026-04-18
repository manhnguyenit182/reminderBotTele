import cron from 'node-cron';
import { Markup, Telegraf } from 'telegraf';
import { config } from './config';
import { prisma } from './db';
import { processDueReminders } from './services/reminderScheduler';
import { buildStatsMessage, StatsPeriod } from './services/statsService';
import { createTaskFromNaturalInput, listOpenTasksByUser } from './services/taskService';
import { formatDuration, getNextReminderTime } from './utils/time';

export function createBot(): Telegraf {
  const bot = new Telegraf(config.botToken);

  bot.catch((err) => {
    console.error('Unhandled bot error', err);
  });

  const replyUpcomingTasks = async (ctx: any): Promise<void> => {
    if (!ctx.from) {
      return;
    }

    const tasks = await listOpenTasksByUser(BigInt(ctx.from.id));
    if (tasks.length === 0) {
      await ctx.reply('Bạn không có công việc mở nào.');
      return;
    }

    const lines = tasks
      .slice(0, 10)
      .map(
        (task) =>
          `#${task.id} - ${task.title} | nhắc lúc ${task.nextReminderAt?.toLocaleString('vi-VN') || 'N/A'} | lặp: ${task.recurrence}`,
      );

    await ctx.reply(['Các task sắp đến:', ...lines].join('\n'));
  };

  bot.use(async (ctx, next) => {
    const chatId = ctx.chat?.id;
    if (!chatId) {
      return;
    }

    if (!config.allowedChatIds.has(String(chatId))) {
      if (ctx.message && 'text' in ctx.message) {
        await ctx.reply('Bot chỉ dành cho team nội bộ.');
      }
      return;
    }

    await next();
  });

  bot.start(async (ctx) => {
    await ctx.reply(
      [
        'Reminder Bot đã sẵn sàng.',
        'Dùng /add <nội dung> để tạo việc (AI sẽ phân tích ngôn ngữ tự nhiên), ví dụ:',
        '- /add Nhắc tôi gửi báo cáo lúc 17:00 hôm nay',
        '- /add Nhắc standup mỗi ngày 09:00',
        'Dùng /task để xem các task sắp đến.',
        'Dùng /stats today hoặc /stats week để xem thống kê.',
      ].join('\n'),
    );
  });

  bot.command('help', async (ctx) => {
    await ctx.reply(
      [
        'Các lệnh hỗ trợ:',
        '- /add <nội dung công việc>',
        '- /task',
        '- /tasks',
        '- /stats today',
        '- /stats week',
      ].join('\n'),
    );
  });

  bot.command('add', async (ctx) => {
    if (!ctx.message || !('text' in ctx.message) || !ctx.from || !ctx.chat) {
      return;
    }

    const rawInput = ctx.message.text.replace(/^\/add\s*/i, '').trim();
    if (!rawInput) {
      await ctx.reply('Bạn cần nhập nội dung. Ví dụ: /add Nhắc gửi báo cáo lúc 17:00');
      return;
    }

    try {
      const task = await createTaskFromNaturalInput({
        rawInput,
        chatId: BigInt(ctx.chat.id),
        timezone: config.timezone,
        geminiApiKey: config.geminiApiKey,
        telegramUser: ctx.from,
      });

      await ctx.reply(
        [
          `Đã tạo task #${task.id}: ${task.title}`,
          `- Lần nhắc đầu: ${task.nextReminderAt?.toLocaleString('vi-VN')}`,
          `- Lặp lại: ${task.recurrence}`,
        ].join('\n'),
      );
    } catch (error) {
      await ctx.reply(`Không thể tạo task: ${(error as Error).message}`);
    }
  });

  bot.command('tasks', async (ctx) => {
    await replyUpcomingTasks(ctx);
  });

  bot.command('task', async (ctx) => {
    await replyUpcomingTasks(ctx);
  });

  bot.command('stats', async (ctx) => {
    if (!ctx.from || !ctx.message || !('text' in ctx.message)) {
      return;
    }

    const lower = ctx.message.text.toLowerCase();
    const period: StatsPeriod = lower.includes('week') ? 'week' : 'today';
    const message = await buildStatsMessage(BigInt(ctx.from.id), period);
    await ctx.reply(message);
  });

  bot.on('text', async (ctx) => {
    if (!ctx.from || !ctx.chat) {
      return;
    }

    const text = ctx.message.text.trim();
    if (text.startsWith('/')) {
      return;
    }

    try {
      const task = await createTaskFromNaturalInput({
        rawInput: text,
        chatId: BigInt(ctx.chat.id),
        timezone: config.timezone,
        geminiApiKey: config.geminiApiKey,
        telegramUser: ctx.from,
      });

      await ctx.reply(`Đã tạo task #${task.id}: ${task.title}`);
    } catch (error) {
      await ctx.reply(`Không hiểu nội dung, bạn có thể thử lại rõ hơn: ${(error as Error).message}`);
    }
  });

  bot.action(/^done:(\d+)$/, async (ctx) => {
    const safeAnswerCbQuery = async (text: string): Promise<void> => {
      try {
        await ctx.answerCbQuery(text);
      } catch {
        // Ignore expired callback query errors from old Telegram messages.
      }
    };

    const eventId = Number(ctx.match[1]);

    const event = await prisma.reminderEvent.findUnique({
      where: { id: eventId },
      include: { task: true },
    });

    if (!event) {
      await safeAnswerCbQuery('Không tìm thấy lượt nhắc này.');
      return;
    }

    if (event.doneAt) {
      await safeAnswerCbQuery('Task này đã được hoàn thành trước đó.');
      return;
    }

    const doneAt = new Date();
    const durationSec = Math.max(0, Math.floor((doneAt.getTime() - event.sentAt.getTime()) / 1000));

    await prisma.reminderEvent.update({
      where: { id: event.id },
      data: {
        doneAt,
        durationSec,
      },
    });

    const nextTime = getNextReminderTime(event.task, doneAt);
    const isRecurring = event.task.recurrence !== 'NONE';

    await prisma.task.update({
      where: { id: event.task.id },
      data: {
        awaitingDone: false,
        isCompleted: isRecurring ? false : true,
        completedAt: isRecurring ? null : doneAt,
        nextReminderAt: nextTime,
      },
    });

    await ctx.editMessageReplyMarkup(Markup.inlineKeyboard([]).reply_markup);
    await ctx.reply(
      [
        `Đã hoàn thành: ${event.task.title}`,
        `Thời gian thực hiện: ${formatDuration(durationSec)}`,
        isRecurring && nextTime ? `Lần nhắc tiếp theo: ${nextTime.toLocaleString('vi-VN')}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    await safeAnswerCbQuery('Đã ghi nhận hoàn thành.');
  });

  cron.schedule(
    '*/1 * * * *',
    async () => {
      await processDueReminders(bot);
    },
    {
      timezone: config.timezone,
    },
  );

  return bot;
}
