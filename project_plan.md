# Kế hoạch & Yêu cầu dự án (PRD): Telegram Reminder Bot

## 1. Tổng quan dự án

Xây dựng một Telegram Bot nhắc nhở công việc dành riêng cho một nhóm/team nội bộ. Bot hỗ trợ phân tích ngôn ngữ tự nhiên để lên lịch, hỗ trợ công việc lặp lại và đặc biệt theo dõi thời gian thực hiện công việc (từ lúc nhận lời nhắc đến lúc click "Done").

## 2. Đối tượng & Phân quyền

- **Đối tượng sử dụng:** Nhóm nhỏ/Team nội bộ.
- **Phân quyền:** Chỉ cho phép phản hồi và hoạt động với các Telegram User ID hoặc Group ID đã được đưa vào danh sách trắng (Whitelist).

## 3. Tính năng cốt lõi (MVP)

### 3.1. Thêm công việc (Task Creation)

- **Natural Language Input:** Người dùng có thể chat tự nhiên (VD: "Nhắc tôi họp team vào 9h sáng mai", "Nhắc gửi báo cáo vào 5h chiều mỗi thứ 6").
- **Nhận diện lặp lại:** Hỗ trợ thiết lập tần suất (Hàng ngày, hàng tuần, hàng tháng).

### 3.2. Hệ thống nhắc nhở & Theo dõi thời gian (Time Tracking)

- **Thông báo (Reminders):** Gửi tin nhắn đúng giờ đính kèm Inline Keyboard (Nút bấm).
- **Tính giờ (Start Timer):** Ngay khi tin nhắn nhắc nhở được gửi tới (hoặc khi người dùng xác nhận bắt đầu), hệ thống bắt đầu bấm giờ.
- **Nút "Hoàn thành" (Done):** Khi người dùng click vào nút "Done", bot sẽ tính toán khoảng thời gian từ lúc nhắc nhở đến lúc hoàn thành.
- **Báo cáo:** Phản hồi lại tin nhắn thông báo thời gian đã tiêu tốn (VD: "Tuyệt vời, bạn đã hoàn thành công việc gửi báo cáo trong 45 phút!").

### 3.3. Báo cáo & Thống kê (Reporting & Statistics)

- **Thống kê theo chu kỳ:** Cung cấp lệnh để xem báo cáo theo Ngày (VD: `/stats today`) hoặc theo Tuần (VD: `/stats week`).
- **Nội dung thống kê:**
  - Tổng số công việc, số công việc đã hoàn thành, số công việc chưa hoàn thành.
  - Tỷ lệ hoàn thành (tính bằng %).
  - Liệt kê chi tiết các công việc còn tồn đọng (chưa hoàn thành) để team dễ dàng follow-up.

## 4. Kiến trúc & Công nghệ (Tech Stack)

- **Ngôn ngữ / Môi trường:** Node.js (TypeScript/JavaScript).
- **Telegram Framework:** `telegraf` (Phổ biến, hỗ trợ middleware tốt, dễ làm việc với nút bấm) hoặc `node-telegram-bot-api`.
- **Cơ sở dữ liệu:** PostgreSQL.
- **ORM:** Prisma (Giúp query dễ dàng, Type-safe).
- **Xử lý ngôn ngữ tự nhiên (NLP):** Package `chrono-node` (xử lý ngày tháng) kế hợp regex, hoặc có thể tích hợp API OpenAI (ChatGPT) ở mức cơ bản để bóc tách ý định (Intent Extraction) cho chuẩn xác.
- **Lập lịch (Scheduling):** `node-cron`, `node-schedule`, hoặc dùng hệ thống Queue như `BullMQ` (khuyên dùng nếu team mở rộng).

## 5. Triển khai (Deployment) - Đề xuất

Vì bot Telegram theo mô hình Long-polling hoặc Webhook và cần đi kèm Database PostgreSQL, dưới đây là các nền tảng tối ưu nhất cho chi phí và độ dễ vận hành:

1. **Render (render.com):** Rất dễ sử dụng, cung cấp PostgreSQL database quản lý sẵn. Gói Free cho bot có thể thỉnh thoảng bị sleep (nếu dùng web service), nhưng nếu chạy background worker thì ổn định.
2. **Railway (railway.app):** Cực kỳ phổ biến trong cộng đồng Node.js, deploy chỉ bằng 1 cú click từ GitHub. Tích hợp sẵn auto-provision cho PostgreSQL. Chi phí ban đầu vài đô/tháng, không có gói Free hoàn toàn nữa nhưng cực rẻ và xịn.
3. **Fly.io:** Tốt cho các ứng dụng cần tốc độ cao, hỗ trợ PostgreSQL. Có gói Free tier hào phóng định mức.

**Quyết định tạm thời:** Sử dụng **Render** hoặc **Railway**.

## 6. Lộ trình phát triển (Phases)

- **Giai đoạn 1: Khởi tạo dự án & Database.**
  - Setup Node.js + TypeScript.
  - Cài đặt và cấu hình Prisma, thiết kế Schema (User, Task, Log).
- **Giai đoạn 2: Bot Core & Phân quyền.**
  - Cài đặt `telegraf`, cấu hình Bot Token.
  - Viết middleware chặn người lạ, chỉ cho phép ID nội bộ dùng bot.
- **Giai đoạn 3: Phân tích NLP & Lên lịch.**
  - Viết logic nhận diện câu lệnh bằng ngôn ngữ tự nhiên thành thời gian và tên công việc.
  - Viết hệ thống cronjob/queue để trigger tin nhắn khi tới lịch.
- **Giai đoạn 4: Buttons & Bấm giờ.**
  - Gửi thông báo kèm nút "Done".
  - Bắt sự kiện click (Callback Query), tính toán thời gian và update Database.
- **Giai đoạn 5: Triển khai (Deployment).**
  - Đẩy code lên GitHub.
  - Triển khai lên Railway/Render.
