# SUBMISSION

- **Thí sinh**: (điền tên ngay dưới, chờ xác nhận)
- **Repo**: https://github.com/Sup4756/BuildTime
- **URL mở app**: chạy `npm run dev` rồi mở http://localhost:5173

## Cách chạy

```bash
npm install   # cài frontend + backend (postinstall chạy uv sync)
npm run dev   # backend 8000 + frontend 5173
```

- `npm run seed` — reset về 10 sản phẩm mẫu, xóa mọi đơn.
- `npm test` — Vitest (2), pytest (20: shipping, stock, gộp dòng trùng, tìm/lọc tiếng Việt, validate sản phẩm), Playwright e2e đặt đơn (1). Mỗi lần chạy e2e dùng database riêng.

## Phần bắt buộc

- Trang chủ: 10 sản phẩm, ảnh/giá/badge grade/pin; tìm không phân biệt hoa-thường tiếng Việt; lọc loại + grade; hết hàng hiện "Hết hàng".
- Chi tiết: ảnh, mô tả, grade kèm nghĩa, thanh pin, tồn, số lượng có chặn (1 → tồn), thêm giỏ.
- Giỏ: header luôn hiện số unit; sửa số lượng có chặn; xóa dòng; tạm tính/vận chuyển/tổng.
- Đặt hàng: 4 trường bắt buộc; backend gộp dòng trùng sản phẩm rồi mới kiểm tồn; trừ tồn trong transaction; xác nhận hiện mã đơn và tổng.
- Vận chuyển: miễn từ 500.000 ₫, còn lại 30.000 ₫; backend là nguồn tính tiền.
- Admin: thêm/sửa sản phẩm (validate đủ); bảng đơn mới nhất trước.
- Dữ liệu: SQLite server-side, kiểm chứng sống sót qua restart; `npm run seed` reset (đã kiểm chứng: orders 0, tồn về gốc).
- `npm install` kiểm chứng trên worktree sạch: tự tạo `.venv`, backend chạy 20 tests.
- E2E chạy lặp độc lập 2 lần, mỗi lần DB riêng, không console error.

## Extras đã làm

- Cart persistence qua refresh (localStorage, e2e dựa vào nó).
- Không làm extras khác (sắp xếp, tra cứu đơn, admin overview, đổi trạng thái, xóa sản phẩm, validate phone/email).

## Hạn chế còn lại

- Không có ảnh chụp UI trong repo (chỉ favicon); brand áp qua CSS (fonts Google, bảng màu Sea Green/Marigold/Coral/Cerulean/Raspberry, panel bo góc).
- E2E yêu cầu Chrome đã cài (channel: chrome theo đề) và cổng 5173/8000 trống.

## Bằng chứng

- Test: `npm test` 23 test pass (2 + 20 + 1).
- Commit: ít nhất 5 commit trải 45 phút (7 commit 21:17–22:07 ngày 2026-12-05), thêm các commit hậu kiểm.
