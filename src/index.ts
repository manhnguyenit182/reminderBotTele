import { createBot } from './bot';
import { prisma } from './db';

async function main(): Promise<void> {
  const bot = createBot();
  await bot.launch();
  await bot.telegram.setMyCommands([
    { command: 'add', description: 'Thêm task bằng ngôn ngữ tự nhiên' },
    { command: 'task', description: 'Xem các task sắp đến' },
    { command: 'tasks', description: 'Xem các task đang mở' },
    { command: 'stats', description: 'Xem thống kê: /stats today | /stats week' },
    { command: 'help', description: 'Xem hướng dẫn sử dụng bot' },
  ]);
  console.log('Reminder bot is running...');

  process.once('SIGINT', async () => {
    bot.stop('SIGINT');
    await prisma.$disconnect();
  });

  process.once('SIGTERM', async () => {
    bot.stop('SIGTERM');
    await prisma.$disconnect();
  });
}

main().catch(async (error) => {
  console.error('Failed to start app', error);
  await prisma.$disconnect();
  process.exit(1);
});
