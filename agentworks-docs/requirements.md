# Requirements (Lean)

> Ghi hậu kiểm (post-hoc) sau khi triển khai, theo yêu cầu README mục 4.
> Thời điểm biên soạn: 2026-12-05 tối, sau khi code chính đã chạy. Nguồn: docs/requirements.md.

## Ý định

Xây web shop Take Ownership: **store** cho khách và **admin** cho chủ shop, theo stack cố định trong `docs/TECH_STACK.md` và brand trong `docs/BRAND.md`.

## Yêu cầu chức năng (tóm tắt từ docs/requirements.md)

- Trang chủ: grid sản phẩm với ảnh, tên, giá, badge grade, pin dạng số; tìm theo tên không phân biệt hoa/thường (kể cả tiếng Việt), lọc theo loại và grade; hết hàng hiện "Hết hàng".
- Trang chi tiết: ảnh, mô tả, giá, grade kèm nghĩa, thanh pin, tồn kho, chọn số lượng, thêm giỏ.
- Giỏ: số lượng ở header (đếm tổng unit), sửa số lượng, xóa dòng, tạm tính/vận chuyển/tổng.
- Đặt hàng: 4 trường bắt buộc; backend là nguồn tính tiền; miễn vận chuyển từ 500.000 ₫, ngược lại 30.000 ₫; xác nhận hiện mã đơn và tổng.
- Tồn: hết hàng/vượt tồn không mua được; đặt đơn trừ tồn, đúng transaction, gộp dòng trùng sản phẩm.
- Admin: bảng sản phẩm (grade, pin) thêm/sửa; bảng đơn mới nhất trước, có mã/khách/tổng/trạng thái.
- Dữ liệu: SQLite server-side, sống sót restart; `npm run seed` reset về 10 thiết bị mẫu, xóa đơn.

## Ràng buộc

- Không sửa `docs/`, `seed/`. Không raw SQL (SQLAlchemy Core). Tiền là số nguyên VND.
- Test: pytest (shipping, stock), Vitest, một e2e Playwright đặt đơn, channel chrome, DB riêng.

## Độ chi tiết

Lean — đề gốc đã đầy đủ, không câu hỏi làm rõ cần thiết.
