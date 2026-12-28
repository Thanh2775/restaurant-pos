# 🍽️ RestaurantPOS — Frontend

Giao diện người dùng (Web Client) cho hệ thống quản lý bán hàng tại nhà hàng (**RestaurantPOS**), hỗ trợ vận hành đồng bộ từ quầy thu ngân (POS), đặt món qua mã QR tại bàn, điều phối màn hình bếp thời gian thực (KDS) đến quản lý kho, thực đơn và báo cáo doanh thu.

---

## 🚀 Công nghệ sử dụng (Tech Stack)

- **Core:** React 19, Vite
- **Styling:** Tailwind CSS
- **State & Data Fetching:** Zustand (Client State), TanStack React Query (Server State & Caching)
- **Real-time & HTTP Client:** `@microsoft/signalr` (WebSocket/KDS), Axios
- **Routing:** React Router
- **Code Quality:** ESLint, Prettier

---

## 📁 Cấu trúc thư mục (Project Structure)

Dự án được tổ chức theo kiến trúc **Feature-based**, tách biệt rõ ràng giữa các phân hệ nghiệp vụ độc lập (`features`), thành phần giao diện tái sử dụng (`components`) và tầng giao tiếp API (`services`, `lib`).

```text
restaurant-pos-frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ConfirmModal.jsx
│   │   ├── Pagination.jsx
│   │   └── Toast.jsx
│   ├── config/
│   │   └── constants.js
│   ├── features/
│   │   ├── admin/
│   │   │   ├── roles/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   │   └── useRoles.js
│   │   │   │   └── services/
│   │   │   │       └── roleService.js
│   │   │   └── users/
│   │   │       ├── components/
│   │   │       ├── hooks/
│   │   │       └── services/
│   │   ├── auth/
│   │   ├── categories/
│   │   ├── inventory/
│   │   └── kitchen/
│   ├── hooks/
│   │   ├── useCart.js
│   │   └── useDebounce.js
│   ├── layouts/
│   │   ├── components/
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── AdminTopbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── AdminLayout.jsx
│   │   └── MainLayout.jsx
│   ├── lib/
│   │   └── axiosInstance.js
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── RolePage.jsx
│   │   │   └── UserPage.jsx
│   │   ├── auth/
│   │   │   └── AdminLoginPage.jsx
│   │   ├── kitchen/
│   │   └── pos/
│   ├── routes/
│   │   ├── AdminProtectedRoute.jsx
│   │   ├── AppRoutes.jsx
│   │   └── ProtectedRoute.jsx
│   ├── services/
│   │   └── api.js
│   ├── store/
│   │   └── authStore.js
│   ├── utils/
│   │   └── getpages.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── .prettierignore
├── .prettierrc
├── AGENTS.md
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

### Chi tiết các thư mục trong `src/`

- **`assets/`**: Chứa tài nguyên tĩnh nội bộ như hình ảnh, icon, font chữ và minh họa sử dụng trong ứng dụng.
- **`components/`**: Các thành phần giao diện dùng chung xuyên suốt dự án:
  - **`common/`**: Các component nghiệp vụ dùng chung nhiều trang (thanh tìm kiếm, bộ lọc, bảng dữ liệu, phân trang, thẻ món ăn...).
  - **`feedback/`**: Các thành phần phản hồi trạng thái cho người dùng (Modal xác nhận, Toast thông báo, Loading Spinner, Skeleton, Empty State).
  - **`ui/`**: Các nguyên tử giao diện cơ bản (Button, Input, Select, Badge, Card, Dialog...).
- **`config/`**: Chứa các tệp cấu hình hằng số ứng dụng, danh sách quyền hạn (RBAC permissions), menu điều hướng và biến môi trường.
- **`features/`**: Các phân hệ nghiệp vụ độc lập (mỗi thư mục đóng gói component, hook và logic riêng của từng chức năng):
  - **`auth/`**: Đăng nhập, quản lý phiên làm việc và kiểm tra quyền truy cập.
  - **`categories/`**: Quản lý danh mục nhóm món ăn/thức uống.
  - **`employees/`**: Quản lý tài khoản nhân viên, phân vai trò và phân công trạm bếp.
  - **`inventory/`**: Theo dõi tồn kho tổng, phiếu nhập/xuất và phân bổ nguyên liệu xuống từng trạm bếp.
  - **`kitchen/`**: Màn hình hiển thị bếp thời gian thực (KDS), nhận đơn mới qua SignalR và cập nhật tiến độ chế biến theo trạm.
  - **`orders/`**: Tạo và quản lý đơn gọi món tại quầy POS, ghi chú món và theo dõi trạng thái phục vụ.
  - **`payments/`**: Xử lý thanh toán, tính tiền, tách/gộp hóa đơn và xuất biên lai.
  - **`products/`**: Quản lý thực đơn món ăn, giá bán, biến thể/topping và định mức nguyên liệu (BOM).
  - **`promotions/`**: Thiết lập và áp dụng các chương trình khuyến mãi, mã giảm giá.
  - **`qr-order/`**: Giao diện gọi món trực tiếp dành cho khách hàng khi quét mã QR tại bàn.
  - **`reports/`**: Biểu đồ thống kê doanh thu, món bán chạy và báo cáo vận hành theo ca/ngày.
  - **`tables/`**: Sơ đồ khu vực và bàn ăn, mở/đóng phiên phục vụ, thao tác gộp/tách bàn và tạo mã QR cho bàn.
- **`hooks/`**: Các Custom React Hooks dùng chung (ví dụ: `useDebounce`, `usePermission`, `useSignalR`, `useClickOutside`...).
- **`layouts/`**: Khung bố cục trang theo từng nhóm người dùng (Layout quản trị/POS có Sidebar & Header, Layout tối giản cho màn hình KDS, Layout cho khách quét QR).
- **`lib/`**: Cấu hình các thư viện bên thứ ba như Axios instance (interceptors đính kèm JWT & tự động refresh token), QueryClient (TanStack Query) và kết nối SignalR Hub.
- **`pages/`**: Các component cấp trang (Page) đóng vai trò lắp ghép các `features` và `layouts` tương ứng với từng đường dẫn URL.
- **`routes/`**: Định nghĩa cấu hình định tuyến (`react-router`), phân luồng Public Routes, Private Routes và kiểm soát truy cập theo vai trò (Role/Permission Guard).
- **`services/`**: Tầng gọi API giao tiếp với `restaurant-pos-backend` cho từng nhóm tài nguyên.
- **`store/`**: Quản lý trạng thái toàn cục phía client bằng Zustand (thông tin người dùng đăng nhập, giỏ hàng tạm thời, trạng thái bàn đang chọn...).
- **`utils/`**: Các hàm tiện ích thuần túy (định dạng tiền tệ VND, xử lý ngày giờ, tính toán tổng tiền, validate dữ liệu...).

---

## ⚙️ Cài đặt & Khởi chạy (Getting Started)

### 1. Yêu cầu môi trường

- **Node.js** >= 20.x
- **npm** >= 10.x
- Backend service (`restaurant-pos-backend`) đang chạy cục bộ hoặc qua Docker Compose.

### 2. Cài đặt thư viện

```bash
npm install
```

### 3. Cấu hình biến môi trường

Sao chép tệp `.env.example` thành `.env` và cập nhật đường dẫn kết nối tới API Backend:

```bash
cp .env.example .env
```

Ví dụ nội dung tệp `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_SIGNALR_HUB_URL=http://localhost:8080/hubs
```

### 4. Chạy môi trường phát triển (Development)

```bash
npm run dev
```

Ứng dụng sẽ khởi chạy tại địa chỉ mặc định `http://localhost:5173`.

---

## 📜 Các lệnh hỗ trợ (Available Scripts)

| Lệnh                   | Mô tả                                                                   |
| :--------------------- | :---------------------------------------------------------------------- |
| `npm run dev`          | Khởi chạy server phát triển Vite với Hot Module Replacement (HMR).      |
| `npm run build`        | Đóng gói ứng dụng tối ưu cho môi trường Production vào thư mục `dist/`. |
| `npm run preview`      | Xem trước bản build Production ở cục bộ.                                |
| `npm run lint`         | Kiểm tra lỗi cú pháp và quy tắc code bằng ESLint.                       |
| `npm run lint:fix`     | Tự động sửa các lỗi ESLint có thể khắc phục được.                       |
| `npm run format`       | Tự động định dạng toàn bộ mã nguồn theo quy chuẩn trong `.prettierrc`.  |
| `npm run format:check` | Kiểm tra xem mã nguồn đã tuân thủ định dạng Prettier hay chưa.          |

```[cite: 3, 4]

```
