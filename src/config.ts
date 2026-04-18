import 'dotenv/config';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function parseAllowedChatIds(raw: string): Set<string> {
  return new Set(
    raw
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean),
  );
}

export const config = {
  botToken: requireEnv('BOT_TOKEN'),
  databaseUrl: requireEnv('DATABASE_URL'),
  timezone: process.env.TIMEZONE?.trim() || 'Asia/Ho_Chi_Minh',
  allowedChatIds: parseAllowedChatIds(requireEnv('ALLOWED_CHAT_IDS')),
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || null,
};
