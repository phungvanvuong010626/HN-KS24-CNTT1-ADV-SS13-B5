# Bài 05 - Lịch đã họp xong vẫn hủy được trên mạng

## 1. Tái hiện

Đặt một lịch bắt đầu trước đó 90 phút, kết thúc trước đó 30 phút (giờ Việt Nam), rồi gọi đổi giờ và hủy. Script: `evidence/tai-hien.mjs`.

| Server chạy ở | Đổi giờ | Hủy | Bằng chứng |
|---|---|---|---|
| UTC, trước khi sửa | 200 (sai) | 200 (sai) | `evidence/02-tai-hien-truoc-khi-sua-UTC.txt` |
| Giờ Việt Nam, trước khi sửa | 409 | 409 | `evidence/03-doi-chung-truoc-khi-sua-gio-VN.txt` |
| UTC, sau khi sửa | 409 | 409 | `evidence/07-tai-hien-lai-sau-khi-sua-UTC.txt` |

Cùng mã, cùng thao tác, chỉ khác múi giờ mà kết quả khác nhau. Vì vậy máy Nam không thấy lỗi.

## 2. Đọc log

`Fri Dec 11 2026 03:30:00 GMT+0000` là 10:30 giờ Việt Nam. Đồng hồ máy chủ đúng, nhưng máy chủ đọc nó là 03:30.

## 3. Giả thuyết và bằng chứng

| Giả thuyết | Kiểm bằng cách nào | Kết quả |
|---|---|---|
| Đồng hồ máy chủ chạy sai | Đổi 03:30 GMT+0 sang GMT+7 | Loại: ra đúng 10:30 |
| API không chặn lịch đã bắt đầu | Chạy cùng mã ở giờ Việt Nam | Loại: trả 409 |
| Mã lấy giờ theo múi giờ của máy | Đọc `getCurrentLocalDateTime` trong `src/date.js`, chạy test với bốn múi giờ | Đúng |

**Nguyên nhân:** `getCurrentLocalDateTime` dùng `getFullYear/getMonth/getDate/getHours/getMinutes`, các hàm này trả giờ theo múi giờ của máy. Ở máy chủ UTC, "bây giờ" là 03:30, nên `isBookingNotStarted` so `"09:00" > "03:30"` và kết luận lịch 09:00 chưa bắt đầu. Đổi giờ dùng chung hàm này nên cũng sai.

## 4. Bản sửa

Cộng 7 giờ vào thời điểm hiện tại rồi đọc bằng các hàm `getUTC...`. Việt Nam không đổi giờ theo mùa nên độ lệch luôn là 7. Kết quả không còn phụ thuộc múi giờ của máy.

| Commit | Nội dung |
|---|---|
| `deef6ff` | Test trượt: 4 trượt, 27 qua (`evidence/04-test-truot-truoc-khi-sua.txt`) |
| `a65f8b7` | Bản sửa, chỉ đổi `src/date.js` |

## 5. Kiểm lại

| Lệnh | Kết quả | Bằng chứng |
|---|---|---|
| `npm test` | 31 qua, 0 trượt | `evidence/05-npm-test-sau-khi-sua.txt` |
| `TZ=UTC npm test` | 31 qua, 0 trượt | `evidence/06-npm-test-TZ-UTC-sau-khi-sua.txt` |

## 6. Còn lại

Hàm `localIsoDate` trong `tests/booking.api.test.js` vẫn tính "hôm nay" theo giờ của máy chạy test. Nếu chạy test ở múi giờ sớm hơn Việt Nam, vào vài giờ cuối ngày, một số test cũ có thể trượt nhầm. Việc này không ảnh hưởng web nên chưa sửa trong bài này.
