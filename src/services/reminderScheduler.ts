import { Markup, Telegraf } from 'telegraf';
import { prisma } from '../db';

type BotContext = Telegraf<any>;

export async function processDueReminders(bot: BotContext): Promise<void> {
  const now = new Date();

  const dueTasks = await prisma.task.findMany({
    where: {
      isCompleted: false,
      awaitingDone: false,
      nextReminderAt: {
        lte: now,
      },
    },
  });

  for (const task of dueTasks) {
    try {
      const event = await prisma.reminderEvent.create({
        data: {
          taskId: task.id,
          sentAt: now,
          chatId: task.chatId,
        },
      });

      const message = await bot.telegram.sendMessage(
        Number(task.chatId),
        `Nhắc việc: ${task.title}\nBắt đầu tính thời gian từ bây giờ.`,
        Markup.inlineKeyboard([Markup.button.callback('✅ Done', `done:${event.id}`)]),
      );

      await prisma.reminderEvent.update({
        where: { id: event.id },
        data: {
          messageId: message.message_id,
        },
      });

      await prisma.task.update({
        where: { id: task.id },
        data: {
          awaitingDone: true,
        },
      });
    } catch (error) {
      console.error(`Failed to process reminder for task #${task.id}`, error);
    }
  }
}
