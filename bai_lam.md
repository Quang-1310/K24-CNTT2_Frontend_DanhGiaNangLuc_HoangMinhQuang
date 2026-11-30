# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên: Hoàng Minh Quang**
- **Lớp: CNTT2**
- **Link repository: https://github.com/Quang-1310/K24-CNTT2_Frontend_DanhGiaNangLuc_HoangMinhQuang**
- **Hệ điều hành (Windows/macOS): Windows**
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** `b4a4250 P2: 4.2. Thêm, sửa, xoá sản phẩm qua API`
- **Phiên bản Node.js (gõ `node -v`):** `v22.20.0`

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy mock API ở chế độ chậm (`npm run api:cham`), trong đó request GET /api/products có `q` bắt đầu bằng "tieu" bị trễ 2,5 giây, còn các request khác trễ 0,1 giây.
2. Mở trang `/products`, gõ nhanh "tieu" vào ô tìm kiếm (`search-input`) và đợi qua 500 ms để request `q=tieu` được gửi đi (đang ở trạng thái loading).
3. Trong lúc request `q=tieu` chưa trả về, đổi nhanh bộ lọc danh mục (`category-filter`) sang "Truyện tranh" (`comic`) hoặc xoá từ khoá tìm kiếm để gửi một request mới (trả về sau 0,1 giây).
```

Kết quả hiển thị:

```text
Sau 0,1 giây, bảng hiển thị đúng danh sách của bộ lọc mới ("Truyện tranh"). Tuy nhiên khoảng 2,4 giây sau, khi request cũ `q=tieu` hoàn tất, danh sách trên trang bị ghi đè lại thành các sản phẩm chứa từ khoá "tieu", không khớp với ô tìm kiếm và bộ lọc đang hiển thị.
```

Kết quả đúng:

```text
Danh sách phải giữ nguyên kết quả ứng với từ khoá và bộ lọc mới nhất hiện tại ("Truyện tranh"); phản hồi đến muộn của request cũ `q=tieu` phải bị huỷ hoặc bỏ qua.
```

#### b) Vì sao hook hiển thị sai

Hook `src/ai/useProductSearch_ai.js` không dùng `AbortController` hay cờ dọn dẹp trong `useEffect` để huỷ hoặc bỏ qua phản hồi của các request cũ khi `params` thay đổi. Do đó xảy ra lỗi tranh chấp thứ tự phản hồi (race condition): request gửi trước nhưng trả về muộn vẫn gọi `setData` và `setTotal`, ghi đè lên kết quả của request mới hơn (đồng thời `finally` luôn gọi `setLoading(false)` mà không kiểm tra request đã lỗi thời hay chưa, và chưa truyền `limit: 8`).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Triển khai tìm kiếm debounce 500 ms, lọc danh mục/trạng thái, phân trang 8 sản phẩm/trang và đồng bộ URL (Mục 4.3.1–4.3.3) vào dự án hiện tại | Tạo `src/hooks/useProductSearch.js`, cập nhật `src/pages/ProductsPage.jsx` dùng `useSearchParams` và thêm CSS trong `src/App.css` | Giữ (có rà soát và tinh chỉnh) | Đáp ứng đầy đủ chức năng, tách riêng logic tải dữ liệu sang custom hook và xử lý được đồng bộ Back/Forward qua URL | Chạy `npm run tu-kiem-tra` (3/3 test đạt) và `npx vite build` (build thành công, 93 modules) |
| 2 | Bổ sung xử lý race condition bằng `AbortController` và các trường hợp biên (`q` chỉ có khoảng trắng, `page=-3`, `page=999`, tải danh mục chậm) | Dùng `AbortController` + kiểm tra `controller.signal.aborted` trong `try/catch/finally` ở `src/hooks/useProductSearch.js`; chuẩn hoá `q`, `page` và tự điều chỉnh `page > totalPages` ở `src/pages/ProductsPage.jsx` | Giữ | Ngăn response cũ ghi đè response mới, không gửi request thừa khi chỉ gõ khoảng trắng và không bị kẹt ở trang trống khi `page` vượt `totalPages` | Chạy bộ test Vitest 7 kịch bản cho Mục 4.3 (mock `axiosClient`): 7/7 test đạt (debounce 500 ms, khoảng trắng, lọc + về trang 1, phân trang & khoá nút, mở thẳng URL & Back/Forward, `page=-3`/`page=999`, race condition) |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng hoặc có khoảng trắng đầu/cuối:** `q` lấy từ URL được `.trim()`. Khi gõ toàn khoảng trắng lúc `q` đang rỗng (hoặc thêm khoảng trắng thừa không làm thay đổi `trimmed`), hàm debounce so sánh `trimmed === currentQ` nên không gọi `setSearchParams` và không gửi request thừa; đồng thời giữ nguyên `searchText` khi `prev.trim() === q` để không làm mất dấu cách người dùng đang gõ dở.
- **Tham số `page` không hợp lệ (`page=-3`, `page=0`, `page=abc`):** Hàm `parsePage` kiểm tra `Number.isInteger(num) && num >= 1`, nếu không hợp lệ thì mặc định về trang `1`.
- **Tham số `page` vượt quá tổng số trang (`page=999` khi `total > 0`):** Khi dữ liệu tải xong mà `page > totalPages`, trang tự động chuyển hướng (`replace: true`) về trang cuối `totalPages` để hiển thị đúng dữ liệu thay vì màn hình trống.
- **Cập nhật sau khi xoá sản phẩm:** Thay vì chỉ lọc mảng cục bộ (làm trang hiện tại bị thiếu xuống còn 7 dòng và lệch `total`), `handleConfirmDelete` gọi `refetch()` để tải lại đúng 8 sản phẩm của trang hiện tại (và tự lùi về trang cuối nếu vừa xoá phần tử cuối cùng của trang cuối).