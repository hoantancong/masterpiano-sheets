# Master Piano · Nội dung phiên bản 4

Ngày 29/12/2026 · `contentVersion = 4` · `schemaVersion = 1`

Giữ nguyên 66 mã bài hiện có. Phiên bản này có 29 bài học và 47 bài tự chọn. Mỗi bài có hướng dẫn theo từng tay và lý thuyết tiếng Việt, tiếng Anh. Phần âm nhạc cũ giữ nguyên cao độ và trường độ. Riêng bài ngày 5 giảm tốc độ đích từ 100 xuống 84 BPM để tập lấy đà và nhảy quãng.

## Mười bài tay phải mới

Nên tập ba bài đầu ở một thế tay. Sau đó tập chuyển thế sau nốt ngân, đổi ngón trên phím lặp và chuyển qua C5. Bài cuối kết hợp nhiều kỹ năng. Có thể tìm các bài trong `v1/songs_library.json` theo mã bắt đầu bằng `lib_easy_`.

| Tên bài | Mục tiêu | Nhịp tập | BPM | Số ô | Trang nguồn | Ô nguồn |
|---|---|---:|---:|---:|---:|---|
| Jack and Jill | Ba phím liền kề | 3/4 | 66 | 8 | [43](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_43) | 1–4 |
| Three Blind Mice | Đi xuống từng bậc | 3/4 | 72 | 12 | [15](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_15) | 1–4, 11–12 |
| Girls and Boys Come Out to Play | Nhảy quãng ba | 3/4 | 68 | 8 | [41](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_41) | 1–4 |
| Pat-a-Cake | Hợp âm rải và dịch tay | 3/4 | 72 | 8 | [21](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_21) | 1–4 |
| Ding Dong Bell | Đổi thế sau nốt dài | 4/4 | 76 | 8 | [13](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_13) | 1–4 |
| Baa, Baa, Black Sheep | Đổi thế giữa câu | 4/4 | 68 | 8 | [29](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_29) | 1–8 |
| Polly Put the Kettle On | Quan sát phím trước khi nhảy | 4/4 | 66 | 8 | [61](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_61) | 1–8 |
| Yankee Doodle | Hai cách đặt ngón trên C5 | 4/4 | 72 | 8 | [45](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_45) | 1–8 |
| Lavender’s Blue | Chia đôi phách | 3/4 | 60 | 8 | [49](https://www.gutenberg.org/cache/epub/55107/pg55107-images.html#Page_49) | 1–8 |
| Hickory Dickory Dock | Giữ nhịp qua nhiều thế tay | 3/4 | 72 | 16 | [39](https://www.gutenberg.org/cache/epub/61009/pg61009-images.html#Page_39) | 1–8 |

### Nguồn và cách chuyển soạn

- Chín bản tập dựa trên bè giai điệu trong [Our Old Nursery Rhymes](https://www.gutenberg.org/ebooks/61009), Alfred Moffat, Augener, 1911. Một số trang có ghi 1912. Tựa gốc của bài cuối trong sách là *Dickory, Dickory Dock*.
- *Lavender’s Blue* dựa trên [Little Songs of Long Ago](https://www.gutenberg.org/ebooks/55107), Alfred Moffat, Augener, 1912, trang 49.
- Theo dõi bè cao trong bản MusicXML của các ấn bản trên. Số ô trong bảng đếm từ ô đầu tiên của từng bài. Chuyển sang phím trắng và chỉ giữ một bè. Nhân đôi giá trị trường độ, chia lại ô theo 3/4 hoặc 4/4 và kéo dài nốt ngay trước khoảng nghỉ ngắn để thuận tiện cho bài tập. Số ngón, tốc độ và điểm chuyển tay dành riêng cho các bài tập này.

## Cách dùng với app

- Không đổi tên thư mục `v1`. Cả bảy mục trong manifest có phiên bản 4. Khi tải từ CDN, nên tải cả gói từ cùng một tag hoặc commit rồi mới thay bộ nhớ đệm. Không đặt cố định giới hạn 10 bài trong thư viện đầu.
- Với `day5_song`, `stage5_m11_song`, `lib_happy_birthday` và `lib_greensleeves`, trường tùy chọn `pickupBeats` bằng 1. Nếu thiếu trường này, giữ cách hiển thị hiện có. Kiểm tra bộ đọc JSON chấp nhận trường mới. Mốc `beat` của nốt vẫn tính từ 0. Với bốn bài 3/4 này, tiếng nhấn và vạch ô đầu tiên ở beat 1, tiếp theo ở 4, 7, 10. Không dịch mọi nốt thêm một phách.
- Tra cứu sơ đồ theo cặp `lessonId` và `hand`. Ở mỗi tay, dùng mốc gần nhất có `beat` không vượt thời điểm hiện tại. Hai tay có thể đổi thế ở cùng một mốc. Hiện trước gợi ý tại `prepareBeat` và chỉ thay sơ đồ tại `beat`. Đặt lại đúng cả hai sơ đồ sau khi tua hoặc lặp.
- `anchorMidi` là phím thấp nhất của sơ đồ. `fingerMap` chỉ các phím dự kiến cho từng ngón. Nhấn phím theo `notes`, không cần giữ tất cả phím trên sơ đồ. Cùng một phím có thể dùng ngón khác trong một câu sau.
- Hướng dẫn theo thời gian dùng chuỗi tiếng Việt và số ngón như schema cũ. Lý thuyết và các mẹo ngón tay có cả `vi` và `en`. Thông tin ngón tay chỉ là hướng dẫn. Sự kiện MIDI thông thường không xác định ngón đã dùng.

## Kiểm thử

Chạy `node audit_content.js` ở thư mục gốc. Bản v4 yêu cầu sơ đồ đầy đủ cho từng tay, kiểm tra thứ tự ngón, mốc báo trước, phím bị giữ chồng, trường độ, bản dịch và số phách sau phần lấy đà. Các bài mới cần có đủ ô nhịp.

Trên thiết bị, thử ngày 5 ở tốc độ chậm, thử hai tay với bài hợp âm chặng 11, rồi thử tua qua lần đổi ngón C5 ở ô 5 của Yankee Doodle. Với Nocturne, kiểm tra chỉ một lần nhấn MIDI 58 tại beat 0. Với Greensleeves, thử phách lấy đà và ngón tay phải ở đoạn đi lên. Tệp dữ liệu không thay thế mã vẽ khuông, bộ gõ nhịp hoặc bộ chấm của APK.
