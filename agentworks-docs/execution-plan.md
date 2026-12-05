# Execution Plan (Lean)

> Ghi hậu kiểm (post-hoc) sau khi triển khai. Không mô phỏng lại duyệt từng giai đoạn;
> lịch trình duyệt thật nằm trong audit.md. Nội dung khớp việc đã làm.

## Một unit duy nhất

Thời gian thi có hạn (90 phút gốc, gia hạn tối 2026-12-05), nên chọn một unit trọn vẹn.

1. Khung gốc: `package.json` (dev/seed/test + postinstall `uv sync`), `pyproject.toml`, FastAPI + SQLite (SQLAlchemy Core), seed tự nạp.
2. API + rules: sản phẩm (tìm/lọc), đơn (gộp dòng trùng, trừ tồn trong transaction), vận chuyển/tồn một chỗ trong `backend/app/rules.py`, pytest đi kèm.
3. Frontend: trang chủ, chi tiết, giỏ, đặt đơn, xác nhận; brand từ đầu.
4. Admin: sản phẩm (thêm/sửa), đơn (danh sách mới nhất).
5. Kiểm thử: Vitest, pytest, Playwright e2e (channel chrome, DB riêng mỗi lần chạy).
6. SUBMISSION.md + commit/push dọc theo tiến trình.

## Bỏ (ngoài phạm vi)

Extras của đề (trừ cart persistence qua localStorage — đã có và được e2e dùng), Impeccable, deploy, addon.
