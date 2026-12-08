## 📁 Cấu trúc thư mục (Project Structure)

Dự án được tổ chức theo kiến trúc **Modular Monolith** trên nền tảng .NET 10, tách biệt rõ ràng giữa tầng hạ tầng (`Infrastructure`), các thành phần dùng chung (`Shared`) và các phân hệ nghiệp vụ độc lập (`Modules`).

```text
restaurant-pos-backend/
├── src/
│   └── RestaurantPos.Api/
│       ├── Infrastructure/
│       │   ├── Persistence/
│       │   │   ├── Configurations/
│       │   │   │   ├── BillConfiguration.cs
│       │   │   │   ├── BillItemConfiguration.cs
│       │   │   │   ├── DiningSessionConfiguration.cs
│       │   │   │   ├── IngredientConfiguration.cs
│       │   │   │   ├── MenuCategoryConfiguration.cs
│       │   │   │   ├── MenuItemConfiguration.cs
│       │   │   │   ├── MenuItemIngredientConfiguration.cs
│       │   │   │   ├── MenuItemModifierGroupConfiguration.cs
│       │   │   │   ├── ModifierOptionConfiguration.cs
│       │   │   │   ├── OrderConfiguration.cs
│       │   │   │   ├── OrderItemConfiguration.cs
│       │   │   │   ├── OrderItemIngredientConfiguration.cs
│       │   │   │   ├── OrderItemModifierConfiguration.cs
│       │   │   │   ├── PaymentConfiguration.cs
│       │   │   │   ├── PermissionConfiguration.cs
│       │   │   │   ├── RestaurantTableConfiguration.cs
│       │   │   │   ├── RoleConfiguration.cs
│       │   │   │   ├── RolePermissionConfiguration.cs
│       │   │   │   ├── StationInventoryConfiguration.cs
│       │   │   │   ├── UserConfiguration.cs
│       │   │   │   └── UserRoleConfiguration.cs
│       │   │   ├── Migrations/
│       │   │   │   └── Scripts/
│       │   │   │       └── V001__init_schema.sql
│       │   │   ├── AppDbContext.cs
│       │   │   ├── ApplicationInit.cs
│       │   │   └── DatabaseMigrator.cs
│       │   ├── Redis/
│       │   ├── Security/
│       │   └── Services/
│       ├── Modules/
│       │   ├── Analytics/
│       │   ├── Auth/
│       │   ├── Billing/
│       │   ├── Inventory/
│       │   ├── Kitchen/
│       │   ├── Menu/
│       │   ├── Orders/
│       │   ├── Roles/
│       │   ├── Tables/
│       │   └── Users/
│       │       ├── Controllers/
│       │       │   └── UserController.cs
│       │       ├── DTOs/
│       │       │   ├── CreateUserRequest.cs
│       │       │   ├── UpdateUserRequest.cs
│       │       │   ├── UserRequest.cs
│       │       │   └── UserResponse.cs
│       │       ├── Entities/
│       │       │   └── User.cs
│       │       ├── Enum/
│       │       │   └── StaffStatus.cs
│       │       ├── Exceptions/
│       │       │   └── UserErrorCodes.cs
│       │       ├── Repositories/
│       │       │   └── UserRepository.cs
│       │       └── Services/
│       │           └── UserService.cs
│       ├── Properties/
│       │   └── launchSettings.json
│       ├── Shared/
│       │   ├── Configurations/
│       │   ├── DTOs/
│       │   │   ├── ApiResponse.cs
│       │   │   └── PaginatedResponse.cs
│       │   ├── Enums/
│       │   │   └── KitchenStationType.cs
│       │   ├── Exceptions/
│       │   │   ├── AppException.cs
│       │   │   ├── ErrorCode.cs
│       │   │   ├── GlobalExceptionHandler.cs
│       │   │   └── IErrorCode.cs
│       │   ├── Extensions/
│       │   ├── Settings/
│       │   │   └── AdminSettings.cs
│       │   └── Validators/
│       ├── appsettings.json
│       ├── appsettings.Development.json
│       ├── appsettings.Production.json
│       ├── Program.cs
│       ├── RestaurantPos.Api.csproj
│       └── RestaurantPos.Api.http
├── tests/
├── .csharpierignore
├── .editorconfig
├── .gitignore
├── AGENTS.md
├── Directory.Build.props
├── dotnet-tools.json
├── README.md
└── RestaurantPos.sln
```

---

### 1. `src/RestaurantPos.Api/Infrastructure/` — Tầng hạ tầng & Tích hợp hệ thống
Chứa các cấu hình kết nối cơ sở dữ liệu, bộ nhớ đệm và dịch vụ bên thứ ba:
* **`Persistence/`**: Quản lý truy cập dữ liệu với PostgreSQL và Entity Framework Core.
  * **`Configurations/`**: Các lớp cấu hình Fluent API (`IEntityTypeConfiguration<T>`) ánh xạ Entity sang bảng, khóa ngoại, ràng buộc và quy tắc đặt tên `snake_case`.
  * **`Migrations/Scripts/`**: Chứa các tệp SQL migration đánh phiên bản tuần tự (ví dụ: `V001__init_schema.sql`) để khởi tạo và nâng cấp lược đồ CSDL.
  * **`AppDbContext.cs`**: `DbContext` chính của ứng dụng, quản lý các `DbSet` và phiên làm việc với PostgreSQL.
  * **`DatabaseMigrator.cs`**: Trình tự động chạy và kiểm soát phiên bản các script SQL migration (qua DbUp) khi ứng dụng khởi động.
* **`Redis/`**: Cấu hình kết nối Redis, quản lý cache, lưu trữ/thu hồi Refresh Token và khóa phân tán (Distributed Lock) xử lý đồng thời.
* **`Services/`**: Triển khai các dịch vụ hạ tầng dùng chung như upload hình ảnh (Cloudinary), gửi thông báo hoặc tích hợp bên ngoài.

---

### 2. `src/RestaurantPos.Api/Modules/` — Các phân hệ nghiệp vụ (Domain Modules)
Mỗi thư mục con đại diện cho một nghiệp vụ độc lập và được tổ chức thống nhất theo 4 lớp nội bộ:
* `Controllers/`: Tiếp nhận HTTP request, định tuyến API và trả về response.
* `DTOs/`: Các đối tượng Request/Response tách biệt hoàn toàn với Entity để kiểm soát dữ liệu đầu vào/ra.
* `Entities/`: Các lớp thực thể ánh xạ trực tiếp với bảng trong PostgreSQL.
* `Services/`: Chứa toàn bộ logic xử lý nghiệp vụ của phân hệ.

Chi tiết chức năng từng module:
* **`Auth/`**: Xác thực người dùng (đăng nhập, làm mới token, đăng xuất), cấp phát và xác minh JWT.
* **`Users/`**: Quản lý hồ sơ tài khoản nhân viên, thu ngân, đầu bếp và gán nhân sự vào các trạm bếp (`user_kitchen_stations`).
* **`Roles/`**: Quản lý phân quyền động theo vai trò (RBAC) gồm vai trò (`roles`) và danh sách quyền hạn (`permissions`).
* **`Tables/`**: Quản lý khu vực ăn uống (`dining_areas`), sơ đồ bàn (`restaurant_tables`), phiên phục vụ theo bàn (`dining_sessions`), thao tác gộp/tách bàn và định danh QR ordering tại bàn.
* **`Menu/`**: Quản lý danh mục, món ăn, biến thể/topping và định mức nguyên liệu cấu thành món (BOM - `menu_item_ingredients`).
* **`Orders/`**: Tiếp nhận và xử lý đơn gọi món từ quầy POS hoặc khách quét mã QR tại bàn, theo dõi trạng thái từng món.
* **`Kitchen/`**: Điều phối hiển thị bếp thời gian thực (KDS) qua SignalR Hubs, phân luồng món ăn theo từng trạm chế biến (bếp nóng, quầy bar, bếp lạnh...).
* **`Inventory/`**: Quản lý tồn kho tổng, phiếu nhập/xuất kho, tự động trừ kho theo định mức món và phân bổ nguyên liệu xuống từng trạm bếp (`station_inventory`).
* **`Billing/`**: Tính tiền, áp dụng khuyến mãi/thuế phí, tách/gộp hóa đơn và ghi nhận thanh toán.
* **`Analytics/`**: Thống kê doanh thu, hiệu suất phục vụ theo bàn/ca, món bán chạy và báo cáo biến động tồn kho.

---

### 3. `src/RestaurantPos.Api/Shared/` — Thành phần dùng chung toàn ứng dụng
* **`Configurations/`**: Các lớp Options Pattern ánh xạ cấu hình từ `appsettings.json` (JWT, Database, Redis, Cloudinary...).
* **`Constants/`**: Hằng số hệ thống, tên Policy phân quyền, prefix khóa Redis và thông báo mặc định.
* **`DTOs/`**: Các DTO dùng chung giữa nhiều module (ví dụ: tham số phân trang, sắp xếp, lọc dữ liệu).
* **`Enums/`**: Các kiểu liệt kê trạng thái dùng chung (trạng thái bàn, trạng thái đơn hàng, trạng thái món tại KDS, trạng thái thanh toán...).
* **`Exceptions/`**: Định nghĩa các lớp ngoại lệ nghiệp vụ tùy chỉnh (`NotFoundException`, `BadRequestException`, `ConflictException`...).
* **`Extensions/`**: Các phương thức mở rộng (`IServiceCollection`, `IApplicationBuilder`, `ClaimsPrincipal`...) giúp tách gọn cấu hình khỏi `Program.cs`.
* **`Middleware/`**: Các middleware xử lý xuyên suốt pipeline như bắt lỗi tập trung (Global Exception Handler) và ghi log request.
* **`Responses/`**: Chuẩn hóa cấu trúc JSON trả về thống nhất cho toàn bộ REST API (`ApiResponse<T>`, `PagedResponse<T>`).
* **`Validators/`**: Các bộ quy tắc kiểm tra tính hợp lệ dữ liệu đầu vào (FluentValidation).

---

### 4. `Properties/` & Các tệp cấu hình gốc
* **`Properties/launchSettings.json`**: Cấu hình profile chạy ứng dụng cục bộ, cổng lắng nghe HTTP/HTTPS và biến môi trường phát triển.
* **`appsettings.json` / `appsettings.Development.json` / `appsettings.Production.json`**: Tệp cấu hình chuỗi kết nối PostgreSQL, Redis, khóa bí mật JWT và thông số vận hành theo từng môi trường.
* **`Program.cs`**: Điểm khởi chạy ứng dụng, đăng ký Dependency Injection (DI), cấu hình Middleware pipeline, SignalR Hubs và kích hoạt migration CSDL.
* **`RestaurantPos.Api.csproj`**: Tệp khai báo thông tin project .NET 10, phiên bản SDK và danh sách các gói NuGet phụ thuộc.
* **`RestaurantPos.Api.http`**: Tệp kịch bản kiểm thử nhanh các endpoint REST API trực tiếp ngay trong IDE.
````[cite: 1, 2]
