# Telegram Reminder Bot (Team Nội Bộ)

Bot Telegram nhắc việc cho team nội bộ, có:

- Tạo task bằng ngôn ngữ tự nhiên.
- Hỗ trợ AI phân tích nội dung `/add` để bóc tách tiêu đề, thời gian, chu kỳ lặp.
- Nhắc việc theo lịch một lần hoặc lặp lại.
- Nút Done để đo thời gian thực hiện.
- Thống kê ngày/tuần: số việc hoàn thành/chưa hoàn thành và tỷ lệ %.
- Hiển thị gợi ý lệnh khi gõ `/` trong Telegram.

## 1) Cài đặt

```bash
npm install
```

## 2) Cấu hình môi trường

```bash
copy .env.example .env
```

Cập nhật giá trị trong `.env`:

- `BOT_TOKEN`: token bot từ BotFather.
- `DATABASE_URL`: PostgreSQL connection string.
- `ALLOWED_CHAT_IDS`: danh sách chat id được phép dùng bot (ngăn cách bằng dấu phẩy).
- `TIMEZONE`: mặc định `Asia/Ho_Chi_Minh`.
- `GEMINI_API_KEY`: API key để bật AI parser cho `/add`.

## 3) Tạo database schema

```bash
npx prisma migrate dev --name init
npx prisma generate
```

## 4) Chạy local

```bash
npm run dev
```

## 5) Lệnh bot

- `/add <nội dung>`: tạo việc mới.
- `/task`: xem các task sắp đến.
- `/tasks`: xem việc đang mở.
- `/stats today`: thống kê hôm nay.
- `/stats week`: thống kê tuần này.

## 6) Deploy gợi ý

- Railway: dễ setup Node.js + PostgreSQL.
- Render: dễ vận hành cho team nhỏ.

Khuyến nghị bước đầu: Railway để triển khai nhanh.
