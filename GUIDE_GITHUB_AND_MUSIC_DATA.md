# Hướng dẫn Đẩy dữ liệu lên GitHub & Biên soạn Sheet nhạc Master Piano

Tài liệu này hướng dẫn chi tiết cách đưa toàn bộ dữ liệu sheet nhạc (`cloud_content/v1/`) lên **GitHub** để ứng dụng **Master Piano** đồng bộ ngay lập tức, cùng quy chuẩn kỹ thuật để **chỉnh sửa, nâng cấp phiên bản và thêm bài hát mới**.

---

## PHẦN 1: ĐẨY DỮ LIỆU LÊN GITHUB ĐỂ DÙNG NGAY (3 PHÚT)

### Bước 1: Tạo Repository công khai trên GitHub
1. Truy cập https://github.com/new
2. Đặt tên repo, ví dụ: **`masterpiano-sheets`**
3. Chọn chế độ **Public** (để ứng dụng Android tải trực tiếp không cần token).
4. Bấm **Create repository** (không cần tích tạo README).

### Bước 2: Push thư mục `cloud_content` lên GitHub
Mở **PowerShell** tại thư mục `cloud_content` của dự án và chạy các lệnh sau (thay `<YOUR_GITHUB_USER>` bằng tên tài khoản GitHub của bạn):

```powershell
cd G:\Android2026\Project\MasterPiano\cloud_content
git init
git add .
git commit -m "Initial Master Piano v1 sheet music & hand guides"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USER>/masterpiano-sheets.git
git push -u origin main
```

### Bước 3: Lấy Cloud Base URL để nhập vào App
Bạn có 2 lựa chọn URL (trỏ thẳng vào thư mục `v1` chứa `manifest.json`):

1. **Dùng khi đang chỉnh sửa / test liên tục (GitHub Raw — cập nhật sau ~1–2 phút):**
   ```text
   https://raw.githubusercontent.com/<YOUR_GITHUB_USER>/masterpiano-sheets/main/v1
   ```
2. **Dùng khi phát hành rộng rãi cho nhiều người dùng (jsDelivr CDN — tốc độ toàn cầu, băng thông không giới hạn):**
   ```text
   https://cdn.jsdelivr.net/gh/<YOUR_GITHUB_USER>/masterpiano-sheets@main/v1
   ```
   *(Mẹo: nếu dùng jsDelivr và muốn cập nhật tức thì không đợi cache, hãy gắn tag Git như `v1.0.1` rồi dùng `@v1.0.1/v1` hoặc dùng GitHub Raw khi test).*

### Bước 4: Kết nối vào ứng dụng Master Piano
1. Mở app **Master Piano** trên điện thoại/máy tính bảng.
2. Ở màn hình Lobby (góc trên bên phải), chạm vào nút biểu tượng **Đám mây (`v1`)**.
3. Dán **Cloud Base URL** ở Bước 3 vào ô nhập.
4. Bấm **Đồng bộ ngay** → app sẽ tải `manifest.json`, kiểm tra phiên bản, lưu cache offline và báo thành công!
5. *(Tùy chọn cho bản phát hành)*: Khi đã có URL cố định, bạn có thể dán vào hằng số `DEFAULT_BASE_URL` trong file `ContentSyncManager.kt` để mọi người dùng cài app lần đầu tự động kết nối tới repo của bạn.

---

## PHẦN 2: CẤU TRÚC DỮ LIỆU & QUY TRÌNH CẬP NHẬT

### 1. Sơ đồ 8 file trong `cloud_content/v1/`
| File | Vai trò |
| :--- | :--- |
| `manifest.json` | File điều phối trung tâm: khai báo phiên bản của từng file và danh sách bài hát mới (`extraSongFiles`). |
| `lessons_stage1.json` | Lộ trình Giai đoạn 1 & 2 (Chặng 1–5, tay phải cơ bản). |
| `lessons_stages_4_to_7.json` | Lộ trình Giai đoạn 4 → 7 (Chặng 8–16: Khóa Fa, 2 tay Grand Staff, hợp âm, móc đơn, Pedal). |
| `songs_library.json` | 20 bài tập tay phải, bao gồm 10 bản tập dễ bổ sung trong v4. |
| `songs_library_extended.json` | 27 bài hát mở rộng (2 tay Grand Staff) trong Thư viện Tự do. |
| `lesson_theory.json` | Lý thuyết Việt–Anh cho ngày 1–5 và cả 47 bài tự chọn. |
| `lesson_theory_stages_4_to_7.json` | Lý thuyết song ngữ Việt – Anh cho Giai đoạn 4–7. |
| `hand_guides.json` | Hướng dẫn đặt 5 ngón tay & cảnh báo dịch chuyển thế tay tùy chỉnh theo `lessonId`. |

---

### 2. Bảng tra cứu nhanh Mã nốt MIDI (`midi`)

#### Quãng 3 — Tay trái / Khóa Fa (`C3` → `B3`)
| Nốt | C3 | C♯3 | D3 | D♯3 | E3 | F3 | F♯3 | G3 | G♯3 | A3 | A♯3/B♭3 | B3 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **MIDI** | **48** | 49 | **50** | 51 | **52** | **53** | 54 | **55** | 56 | **57** | 58 | **59** |

#### Quãng 4 — Tay phải / Đô Trung (`C4` → `B4`)
| Nốt | C4 | C♯4 | D4 | D♯4 | E4 | F4 | F♯4 | G4 | G♯4 | A4 | A♯4/B♭4 | B4 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **MIDI** | **60** | 61 | **62** | 63 | **64** | **65** | 66 | **67** | 68 | **69** | 70 | **71** |

#### Quãng 5 — Vùng cao (`C5` → `G5`)
| Nốt | C5 | C♯5 | D5 | D♯5 | E5 | F5 | F♯5 | G5 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **MIDI** | **72** | 73 | **74** | 75 | **76** | **77** | 78 | **79** |

*(Các nốt trầm hơn: `A2 = 45`, `B2 = 47`.)*

---

### 3. Bảng tra cứu Trường độ (`dur`) & Số ngón tay (`finger`)

- **Trường độ (`dur`):**
  - `0.5` = Nốt Móc đơn (tự động nối chùm gạch ngang khi 2 nốt liền nhau)
  - `1.0` = Nốt Đen (1 phách)
  - `1.5` = Nốt Đen chấm dôi (1.5 phách)
  - `2.0` = Nốt Trắng (2 phách)
  - `3.0` = Nốt Trắng chấm dôi (3 phách)
  - `4.0` = Nốt Tròn (4 phách)
- **Số ngón tay (`finger`):** `1` = Cái, `2` = Trỏ, `3` = Giữa, `4` = Áp út, `5` = Út.
- **Khuông nhạc (`clefMode`):**
  - `"TREBLE_ONLY"` = Chỉ Khóa Sol (Tay phải)
  - `"BASS_ONLY"` = Chỉ Khóa Fa (Tay trái)
  - `"GRAND_STAFF"` = Khuông nhạc kép 2 tay (nốt `"hand": "RIGHT"` ở trên, `"hand": "LEFT"` ở dưới).
- **Đánh cùng lúc (Hợp âm / 2 tay đồng thời):** Chỉ cần đặt cùng giá trị `"beat"` (ví dụ cả tay trái `48` và tay phải `60` cùng ở `"beat": 0.0`).

---

## PHẦN 3: HƯỚNG DẪN TẠO MỚI, CHỈNH SỬA & NÂNG CẤP

### A. Tạo mới 1 bài hát hoàn toàn (Khuyên dùng: tách file riêng trong `extraSongFiles`)

1. Tạo file mới, ví dụ `cloud_content/v1/songs/river_flows_in_you.json`:

```json
{
  "id": "lib_river_flows",
  "title": "River Flows in You (Excerpt)",
  "subtitle": "Yiruma • Phiên bản 2 tay dễ tập",
  "difficulty": "Trung bình",
  "clefMode": "GRAND_STAFF",
  "bpm": 76,
  "timeSignatureTop": 4,
  "timeSignatureBottom": 4,
  "focusNotes": [45, 53, 64, 67, 69, 71, 72, 74, 76],
  "handGuides": [
    {
      "beat": 0.0,
      "hand": "LEFT",
      "anchorMidi": 45,
      "fingerMap": { "5": 45, "4": 47, "3": 48, "2": 50, "1": 52 },
      "instruction": "Tay trái đặt ngón út (5) trên A2, ngón cái (1) trên E3"
    },
    {
      "beat": 0.0,
      "hand": "RIGHT",
      "anchorMidi": 69,
      "fingerMap": { "1": 69, "2": 71, "3": 72, "4": 74, "5": 76 },
      "instruction": "Tay phải đặt vùng cao: ngón 1 trên A4, ngón 5 trên E5"
    },
    {
      "beat": 4.0,
      "hand": "RIGHT",
      "anchorMidi": 64,
      "shiftBadge": "↙ Dịch: 1→E4",
      "instruction": "Hạ tay phải xuống nhẹ: đặt ngón 1 trên E4"
    }
  ],
  "notes": [
    { "midi": 45, "beat": 0.0, "dur": 4.0, "finger": 5, "hand": "LEFT", "chordSymbol": "Am", "dynamicMark": "p", "requirePedal": true },
    { "midi": 52, "beat": 0.0, "dur": 4.0, "finger": 1, "hand": "LEFT" },
    { "midi": 76, "beat": 0.0, "dur": 0.5, "finger": 5, "hand": "RIGHT" },
    { "midi": 74, "beat": 0.5, "dur": 0.5, "finger": 4, "hand": "RIGHT" },
    { "midi": 76, "beat": 1.0, "dur": 0.5, "finger": 5, "hand": "RIGHT" },
    { "midi": 74, "beat": 1.5, "dur": 0.5, "finger": 4, "hand": "RIGHT" },
    { "midi": 76, "beat": 2.0, "dur": 1.0, "finger": 5, "hand": "RIGHT" },
    { "midi": 71, "beat": 3.0, "dur": 1.0, "finger": 2, "hand": "RIGHT" },
    { "midi": 53, "beat": 4.0, "dur": 4.0, "finger": 2, "hand": "LEFT", "chordSymbol": "F", "requirePedal": true },
    { "midi": 72, "beat": 4.0, "dur": 2.0, "finger": 3, "hand": "RIGHT" },
    { "midi": 69, "beat": 6.0, "dur": 2.0, "finger": 1, "hand": "RIGHT" }
  ]
}
```

2. Khai báo bài hát mới trong `cloud_content/v1/manifest.json` và tăng `contentVersion`:
```json
  "contentVersion": 2,
  "extraSongFiles": [
    {
      "key": "river_flows_in_you.json",
      "version": 1,
      "path": "songs/river_flows_in_you.json"
    }
  ]
```
3. Push lên GitHub (`git add . && git commit -m "Add River Flows in You" && git push`). Mở app → bài hát mới tự xuất hiện ngay trong **Thư viện Tự do** (và tự động có sẵn 3 đoạn Checkpoint + chế độ 1 tay / 2 tay)!

---

### B. Chỉnh sửa bài hát hoặc Guide đặt ngón tay hiện có
1. Sửa trực tiếp file JSON cần thay đổi (ví dụ sửa `hand_guides.json` để đổi thế tay của bài `day4_song`, hoặc sửa nốt trong `songs_library_extended.json`).
2. Mở `cloud_content/v1/manifest.json`:
   - Tăng `"version"` của **đúng file vừa sửa** lên `+1` (ví dụ `1` → `2`).
   - Tăng `"contentVersion"` chung lên `+1`.
3. `git commit` và `git push`. App sẽ **chỉ tải đúng 1 file bị đổi** về máy người dùng!

---

### C. Nâng cấp phiên bản lớn không làm lỗi App cũ
- Nếu sau này bạn thay đổi cấu trúc JSON lớn (ví dụ thêm trường mới mà bản app cũ không đọc được):
  - **Không sửa đè `v1/`** — hãy sao chép thành thư mục mới **`cloud_content/v2/`** và đặt `"schemaVersion": 2` trong `v2/manifest.json`.
  - Bản app cũ tiếp tục chạy ổn định với `v1/`, còn bản app mới sẽ trỏ tới `v2/`.

---

### D. Checklist kiểm tra trước khi `git push`
- [ ] Kiểm tra cú pháp JSON hợp lệ (không thừa dấu phẩy `,` cuối mảng/object; có thể mở bằng VS Code hoặc kiểm tra nhanh bằng PowerShell: `Get-Content v1\manifest.json -Raw | ConvertFrom-Json`).
- [ ] Đã tăng `"version"` của file vừa chỉnh sửa và `"contentVersion"` trong `manifest.json`.
- [ ] Mọi `id` bài hát đều là duy nhất (không trùng nhau).
- [ ] Giá trị `"finger"` nằm trong khoảng `1` đến `5`, `"beat"` tăng dần hợp lý.
