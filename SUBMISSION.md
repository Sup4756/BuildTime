# SUBMISSION

- **Repo**: https://github.com/Sup4756/BuildTime
- **Ứng dụng**: Take Ownership — web shop bán máy đã qua sử dụng (laptop, điện thoại, máy tính bảng, phụ kiện) kèm grade và pin.

## Cách chạy

```bash
npm install   # cài cả frontend lẫn backend (postinstall chạy uv sync)
npm run dev   # chạy backend (8000) + frontend (5173)
```

Mở http://localhost:5173. Lần đầu database tự nạp 10 sản phẩm từ `seed/seed-products.json`.

- `npm run seed` — reset về dữ liệu mẫu, xóa mọi đơn hàng.
- `npm test` — Vitest (2), pytest (14, gồm shipping, stock, tìm kiếm và lọc), Playwright e2e đặt đơn (1). Tất cả dùng database riêng.

## Phần bắt buộc

- Trang chủ: grid 10 sản phẩm, ảnh, giá, badge grade, pin %; tìm theo tên (không phân biệt hoa thường), lọc loại và grade; hết hàng hiện "Hết hàng".
- Trang chi tiết: ảnh, mô tả, giá, grade kèm nghĩa, thanh pin, tồn kho, chọn số lượng, thêm giỏ.
- Giỏ hàng: số lượng hiện ở header (đếm từng unit), sửa số lượng, xóa dòng, tạm tính, vận chuyển, tổng. Giỏ sống sót qua refresh (localStorage).
- Đặt hàng: 4 trường bắt buộc, lỗi hiện rõ, không tạo đơn khi thiếu. Backend là nguồn tính tiền: miễn vận chuyển từ 500.000 ₫, còn lại 30.000 ₫. Trang xác nhận hiện mã đơn và tổng.
- Tồn kho: hết hàng hoặc vượt tồn không mua được; đặt đơn trừ tồn.
- Admin: bảng sản phẩm (grade, pin), thêm/sửa sản phẩm (chọn ảnh có sẵn hoặc không ảnh); bảng đơn hàng mới nhất trước, có mã, khách, tổng, trạng thái.
- Dữ liệu lưu server-side (SQLite), sống sót qua restart. `npm run seed` đưa về dữ liệu mẫu.
- `npm test` chạy tất cả, mọi test pass. Không có lỗi console do ứng dụng.

## Chưa làm (Extras, hết thời gian)

- Sắp xếp theo giá/pin, tra cứu đơn theo số điện thoại, tổng quan admin, đổi trạng thái đơn, xóa sản phẩm, validate định dạng phone/email.
- Không có phần nào của yêu cầu bắt buộc bị bỏ.

## Stack

- Backend: Python 3.12, FastAPI, uvicorn, SQLAlchemy Core (không raw SQL), SQLite.
- Frontend: React 18, TypeScript, Vite, react-router-dom.
- E2E: Playwright (channel: chrome).
- Brand: fonts Instrument Sans/Serif/JetBrains Mono, màu Sea Green/Marigold/Coral/Cerulean/Raspberry, panel bo góc không viền.
