<h1 align="center">🚀 Telegram AI Reminder Bot</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22.x-green?style=for-the-badge&logo=node.js" alt="Node.js">
  <img src="https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Prisma-5.x-darkblue?style=for-the-badge&logo=prisma" alt="Prisma">
  <img src="https://img.shields.io/badge/PostgreSQL-latest-blue?style=for-the-badge&logo=postgresql" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Gemini_AI-Flash--2.5-orange?style=for-the-badge&logo=google-gemini" alt="Gemini AI">
</p>

---

## 🌟 Giới thiệu

**Telegram Reminder Bot** là một trợ lý ảo thông minh được thiết kế cho các đội nhóm (internal team), giúp quản lý công việc và nhắc nhở đúng hạn thông qua ứng dụng Telegram. Bot tích hợp sức mạnh AI từ **Google Gemini** để hiểu và bóc tách các yêu cầu ghi chú công việc bằng ngôn ngữ tự nhiên.

## ✨ Tính năng nổi bật

- 🤖 **AI Task Parsing**: Tự động nhận diện tiêu đề, thời gian và chu kỳ nhắc nhở từ nội dung trò chuyện (Ví dụ: _"Nhắc tôi họp lúc 3h chiều mai"_).
- ⏰ **Smart Reminders**: Hỗ trợ nhắc nhở một lần hoặc lặp lại (Hàng ngày, Hàng tuần).
- ✅ **Completion Tracking**: Nút "Xong" (Done) tích hợp ngay trên tin nhắn giúp đo lường thời gian đáp ứng công việc.
- 📊 **Insightful Stats**: Báo cáo thống kê hiệu suất cá nhân/nhóm theo ngày và tuần (Tỷ lệ hoàn thành, thời gian trung bình).
- 🔒 **Security First**: Hệ thống Whitelist giúp kiểm soát truy cập bot chỉ cho những Chat ID được phép.

## 🛠 Tech Stack

- **Backend**: Node.js & TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Bot Framework**: Telegraf
- **AI Engine**: Google Gemini Pro API
- **Scheduler**: Node-cron

## 🚀 Cài đặt nhanh

### 1. Clone Repository & Setup

```bash
git clone https://github.com/manhnguyenit182/reminderBotTele.git
cd reminderBotTele
npm install
```

### 2. Cấu hình Môi trường

Sao chép file mẫu và điền thông tin:

```bash
cp .env.example .env
```

Các tham số quan trọng:

- `BOT_TOKEN`: Token từ [@BotFather](https://t.me/BotFather).
- `DATABASE_URL`: Đường dẫn kết nối PostgreSQL.
- `GEMINI_API_KEY`: API Key từ Google AI Studio.
- `ALLOWED_CHAT_IDS`: Chat ID được phép sử dụng (ngăn cách bởi dấu phẩy).

### 3. Database Migration

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Khởi chạy

**Chế độ phát triển (Development):**

```bash
npm run dev
```

**Chế độ sản phẩm (Production):**

```bash
npm run build
npm start
```

## ⌨️ Các lệnh điều khiển

| Lệnh              | Mô tả                                                    |
| :---------------- | :------------------------------------------------------- |
| `/add <nội dung>` | Thêm công việc mới bằng ngôn ngữ tự nhiên (AI bóc tách). |
| `/task`           | Danh sách công việc sắp tới (Upcoming).                  |
| `/tasks`          | Danh sách tất cả công việc đang mở (Active Tasks).       |
| `/stats today`    | Báo cáo thống kê hiệu suất trong ngày hôm nay.           |
| `/stats week`     | Báo cáo thống kê hiệu suất của tuần hiện tại.            |

## ☁️ Deployment

Dự án có thể dễ dàng triển khai trên:

- [Railway](https://railway.app/) (Khuyên dùng: Tích hợp sẵn Node.js & PostgreSQL).
- [Render](https://render.com/).
- Docker (Tùy chọn).

---

<p align="center">
  Phát triển bởi <b>Manh Nguyen</b> • 2026
</p>
