import { RecurrenceType } from '@prisma/client';

type ParsedTaskInput = {
  title: string;
  firstReminderAt: Date;
  recurrence: RecurrenceType;
};

type AiTaskOutput = {
  title: string;
  datetime: string;
  recurrence: 'NONE' | 'DAILY' | 'WEEKLY';
};

function defaultNextMinute(): Date {
  const next = new Date();
  next.setSeconds(0, 0);
  next.setMinutes(next.getMinutes() + 1);
  return next;
}

function toRecurrence(value: string): RecurrenceType {
  if (value === 'DAILY') return RecurrenceType.DAILY;
  if (value === 'WEEKLY') return RecurrenceType.WEEKLY;
  return RecurrenceType.NONE;
}

async function parseWithAi(input: string, geminiApiKey: string): Promise<ParsedTaskInput | null> {
  const now = new Date();
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        generationConfig: {
          temperature: 0,
          responseMimeType: 'application/json',
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: [
                  'You are a task scheduling assistant. Extract task details from user input.',
                  '',
                  'Return STRICT JSON with exactly these keys:',
                  '- title: string (the task description, without time/recurrence info)',
                  '- datetime: string (ISO-8601 with timezone offset, e.g. "2025-04-17T10:30:00+07:00")',
                  '- recurrence: "NONE" | "DAILY" | "WEEKLY"',
                  '',
                  '## Datetime resolution rules:',
                  '1. RELATIVE time expressions → add to current datetime:',
                  '   - "sau X phút / in X minutes" → now + X minutes',
                  '   - "sau X giờ / in X hours"   → now + X hours',
                  '   - "sau X ngày / in X days"   → now + X days',
                  '2. ABSOLUTE time expressions → use the stated date/time in local timezone',
                  '   - "lúc 15:00 / at 3pm"      → today at that time (or tomorrow if already past)',
                  '   - "ngày mai / tomorrow"      → next calendar day',
                  '3. NO time mentioned           → default to now + 1 hour',
                  '4. Always output datetime in Asia/Ho_Chi_Minh timezone (+07:00)',
                  '',
                  `Current datetime (UTC):   ${now.toISOString()}`,
                  `Current datetime (+07:00): ${new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().replace('Z', '+07:00')}`,
                  '',
                  '## Examples:',
                  '- "nhắc tôi uống nước sau 10 phút" → datetime = now + 10 minutes',
                  '- "họp lúc 3 giờ chiều"            → datetime = today at 15:00+07:00',
                  '- "nhắc tôi tập gym hàng ngày lúc 6h sáng" → datetime = tomorrow 06:00+07:00, recurrence = DAILY',
                  '',
                  `User input: ${input}`,
                ].join('\n'),
              },
            ],
          },
        ],
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Gemini API error (${response.status}):`, errorText);
    if (response.status === 429) {
      throw new Error('Quota');
    }
    return null;
  }

  const json = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const content = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) {
    console.error('Gemini returned empty or unexpected format:', JSON.stringify(json));
    return null;
  }

  let parsed: AiTaskOutput;
  try {
    const cleanContent = content.replace(/^```(?:json)?|```$/gi, '').trim();
    parsed = JSON.parse(cleanContent) as AiTaskOutput;
  } catch (err) {
    console.error('Failed to parse AI response as JSON:', content, err);
    return null;
  }

  if (!parsed?.title || !parsed?.datetime || !parsed?.recurrence) {
    console.error('AI missing fields:', parsed);
    return null;
  }

  const firstReminderAt = new Date(parsed.datetime);
  if (Number.isNaN(firstReminderAt.getTime())) {
    console.error('AI bad date:', parsed.datetime);
    return null;
  }

  return {
    title: parsed.title.trim(),
    firstReminderAt: firstReminderAt > new Date() ? firstReminderAt : defaultNextMinute(),
    recurrence: toRecurrence(parsed.recurrence),
  };
}

export async function parseTaskInput(input: string, geminiApiKey?: string | null): Promise<ParsedTaskInput> {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Nội dung công việc đang trống.');
  }

  if (!geminiApiKey) {
    throw new Error('Chưa cấu hình GEMINI_API_KEY trong hệ thống.');
  }

  let aiResult: ParsedTaskInput | null = null;
  try {
    aiResult = await parseWithAi(trimmed, geminiApiKey);
  } catch (e: any) {
    console.error('Error during AI parsing:', e);
    if (e.message === 'Quota') {
      throw new Error('Hệ thống AI đang quá tải (Rate Limit). Vui lòng thử lại sau.');
    }
    throw new Error('Đã xảy ra lỗi khi kết nối với AI.');
  }

  if (!aiResult) {
    throw new Error('AI không thể nhận diện được nội dung công việc. Hãy thử viết rõ hơn.');
  }

  return aiResult;
}
