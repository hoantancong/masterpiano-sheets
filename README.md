# Master Piano — Cloud Sheet Music & Hand Guides (GitHub / jsDelivr / Cloudflare R2)

## Nội dung v4

Có 76 bài gồm 29 bài theo lộ trình và 47 bài tự chọn. Tất cả có lý thuyết Việt–Anh và sơ đồ theo từng tay. [Xem danh sách bài mới, nguồn bản nhạc và kiểm thử](CONTENT_V4.md).

Giữ nguyên đường dẫn `v1/` cho schema 1. Đọc `manifest.json` để lấy phiên bản nội dung. Dùng `node audit_content.js` từ thư mục gốc trước khi phát hành.

## 1. Cấu trúc thư mục `v1/` (Sẵn sàng push lên GitHub hoặc upload lên Cloudflare R2)
- `manifest.json` — Quản lý phiên bản (`contentVersion`, `schemaVersion`, version của từng file).
- `lessons_stage1.json`, `lessons_stages_4_to_7.json` — 29 bài theo lộ trình, gồm ngày 1–5 và chặng 8–16.
- `songs_library.json`, `songs_library_extended.json` — Thư viện 47 bài tự chọn, gồm 10 bài tay phải mới.
- `lesson_theory.json`, `lesson_theory_stages_4_to_7.json` — Lý thuyết song ngữ Việt–Anh.
- `hand_guides.json` — Dữ liệu hướng dẫn vị trí đặt 5 ngón tay & điểm dịch chuyển bàn tay cho từng bài.

## 2. Cách tùy chỉnh Guide vị trí đặt ngón tay trên Cloud

Bạn có **2 cách linh hoạt** (không cần build lại APK):

### Cách A — Nhúng trực tiếp `"handGuides"` vào trong JSON của từng bản nhạc
Ngay trong object của bất kỳ bài hát nào (hoặc bài hát mới trong `extraSongFiles`), thêm mảng `"handGuides"` cạnh `"notes"`:
```json
{
  "id": "my_custom_song",
  "title": "River Flows in You",
  "notes": [ ... ],
  "handGuides": [
    {
      "beat": 0.0,
      "hand": "RIGHT",
      "anchorMidi": 60,
      "fingerMap": { "1": 60, "2": 62, "3": 64, "4": 65, "5": 67 },
      "instruction": "Đặt ngón cái (1) trên C4, 5 ngón trải đều C4–G4"
    },
    {
      "beat": 8.0,
      "hand": "RIGHT",
      "anchorMidi": 62,
      "shiftBadge": "↗ Dịch: 1→D4",
      "instruction": "Dịch nhẹ tay phải sang phải 1 phím: đặt ngón 1 lên D4"
    }
  ]
}
```
- `fingerMap` (tùy chọn): chỉ định chính xác từng ngón `1..5` đặt trên mã MIDI nào (hỗ trợ cả phím đen và thế tay mở rộng!). Nếu bỏ trống, app tự trải 5 ngón bắt đầu từ `anchorMidi`.
- `shiftBadge`: nhãn ngắn hiện trực tiếp trên khuông nhạc tại đúng nốt dịch tay.
- `instruction`: hướng dẫn chi tiết hiện ở thanh **Vị trí đặt bàn tay** bên dưới khuông nhạc.

### Cách B — Chỉnh tập trung trong `hand_guides.json`
Mở `v1/hand_guides.json`, sửa hoặc thêm key theo `lessonId` (ví dụ `"day4_song"`, `"lib_fur_elise"`), sau đó tăng `"version"` của `hand_guides.json` trong `manifest.json` lên `+1` rồi push lên GitHub / R2.

## 3. Triển khai URL vào App
- **GitHub + jsDelivr:** `https://cdn.jsdelivr.net/gh/<user>/<repo>@main/v1`
- **Cloudflare R2:** `https://pub-<id>.r2.dev/v1`
- Mở app → chạm nút **Đám mây (`v1`)** ở góc trên Lobby → dán URL → bấm **Đồng bộ ngay**.
