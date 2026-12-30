# Nhật ký giao việc

Agent: Claude Code (Opus 5.6). Agent chạy lệnh, viết test, sửa mã và soạn tài liệu trong bài này.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Dán nguyên đề Bài 05, trong đó có: "Tự tái hiện trên máy mình: chạy server với múi giờ UTC"; "Giao agent kèm triệu chứng và log. Yêu cầu: test trượt trước, nêu nguyên nhân kèm bằng chứng, rồi mới sửa."; "Làm hai commit: test trượt, rồi bản sửa."; "Chạy `npm test` bình thường và với `TZ=UTC`." Triệu chứng và log agent tự đọc ở `docs/incident.md`. | Script tái hiện, commit test `deef6ff`, commit sửa `a65f8b7`, nguyên nhân trong `answers.md` | Kết quả chạy lệnh ở `evidence/02` đến `07`: UTC từ 200 thành 409; test từ 4 trượt thành 31 qua ở cả hai múi giờ |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: bản đầu của các tệp `evidence/02`, `03`, `07` ghi lệnh là `npm run server`, trong khi lệnh thật là `node server/index.js` kèm cổng và CSDL tạm.
- Phát hiện bằng cách nào: đọc lại tệp bằng chứng và so với lệnh đã chạy.
- Đã xử lý và kiểm lại ra sao: sửa dòng lệnh cho đúng, kèm script vào `evidence/tai-hien.mjs` để chạy lại được. Phần kết quả giữ nguyên.
