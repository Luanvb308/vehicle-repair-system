# Cấu trúc Database hệ thống FixNow (motorcycle_shop)

Hệ thống cơ sở dữ liệu `motorcycle_shop` bao gồm các bảng chính sau, được phân chia theo từng chức năng nghiệp vụ cụ thể.

## 1. Nhóm Quản lý Người Dùng & Phân Quyền

### Bảng `roles` (Quyền hạn)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`name`** | VARCHAR (Unique) | Tên quyền (VD: `admin`, `staff`, `customer`, `mobile_technician`, `store_manager`) |
| **`description`** | VARCHAR | Mô tả chi tiết quyền |

### Bảng `users` (Tài khoản người dùng)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`name`** | VARCHAR | Tên người dùng |
| **`email`** | VARCHAR (Unique) | Địa chỉ email dùng để đăng nhập |
| **`password`** | VARCHAR | Mật khẩu (đã mã hóa bcrypt) |
| **`phone`** | VARCHAR | Số điện thoại |
| **`role_id`** | INT (FK) | Trỏ tới bảng `roles` |
| **`status`** | VARCHAR | Trạng thái hoạt động (mặc định: `active`) |
| **`store_id`** | INT (FK) | Trỏ tới chi nhánh quản lý (Dành cho `store_manager`) |
| **`is_online`** | BOOLEAN | Trạng thái sẵn sàng (Dành riêng cho Thợ lưu động) |
| **`lat`**, **`lng`** | DECIMAL | Tọa độ định vị GPS hiện tại (Dành riêng cho Thợ lưu động) |
| **`email_verified`** | BOOLEAN | Trạng thái đã xác thực Email qua OTP chưa |
| **`email_token`** | VARCHAR | Token xác thực OTP |
| **`email_token_expires`**| DATETIME | Thời gian hết hạn của Token OTP |
| **`created_at`** | TIMESTAMP | Thời gian khởi tạo tài khoản |

---

## 2. Nhóm Quản lý Cửa Hàng & Kho Phụ Tùng

### Các bảng phân loại
| Tên Bảng | Các cột chính | Chức năng |
| :--- | :--- | :--- |
| **`categories`** | `id` (PK), `name` | Danh mục phụ tùng |
| **`brands`** | `id` (PK), `name` | Thương hiệu phụ tùng |
| **`vehicle_types`**| `id` (PK), `name` | Loại xe tương thích |

### Bảng `products` (Phụ tùng & Dịch vụ)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`name`** | VARCHAR | Tên sản phẩm / dịch vụ |
| **`product_code`** | VARCHAR (Unique) | Mã định danh (VD: SP-001) |
| **`price`** | DECIMAL | Giá bán |
| **`quantity`** | INT | Tồn kho |
| **`sold`** | INT | Số lượng đã bán ra |
| **`image`** | TEXT | Link ảnh minh họa |
| **`description`** | TEXT | Mô tả chi tiết |
| **`is_service`** | BOOLEAN | `1` (Dịch vụ sửa chữa) hoặc `0` (Linh kiện bán lẻ) |
| **`category_id`** | INT (FK) | Trỏ tới `categories` |
| **`brand_id`** | INT (FK) | Trỏ tới `brands` |
| **`vehicle_type_id`**| INT (FK) | Trỏ tới `vehicle_types` |
| **`created_at`** | TIMESTAMP | Thời gian thêm mới |

### Bảng `stores` (Chi nhánh cửa hàng)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`name`** | VARCHAR | Tên chi nhánh cửa hàng |
| **`address`** | VARCHAR | Địa chỉ cụ thể |
| **`phone`** | VARCHAR | Số điện thoại chi nhánh |
| **`manager_id`** | INT (FK) | Trỏ tới user quản lý (`store_manager`) |
| **`created_at`** | TIMESTAMP | Thời gian khởi tạo |

---

## 3. Nhóm Đặt Lịch & Bán Hàng Trực Tiếp (Tại Cửa Hàng)

### Bảng `appointments` (Lịch hẹn sửa chữa)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`user_id`** | INT (FK) | ID tài khoản khách hàng (nếu có) |
| **`customer_name`** | VARCHAR | Tên khách vãng lai |
| **`customer_phone`** | VARCHAR | SĐT khách vãng lai |
| **`customer_email`** | VARCHAR | Email khách vãng lai |
| **`service_id`** | VARCHAR | ID gói dịch vụ đặt trước |
| **`appointment_date`**| DATE | Ngày hẹn |
| **`appointment_time`**| TIME | Giờ hẹn |
| **`plate_number`** | VARCHAR | Biển số xe |
| **`note`** | TEXT | Ghi chú thêm |
| **`status`** | ENUM | `pending`, `confirmed`, `completed`, `cancelled` |
| **`created_at`** | TIMESTAMP | Thời gian đặt lịch |

### Bảng `carts` & `cart_items` (Giỏ hàng trực tuyến)
| Bảng | Cột | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- | :--- |
| **`carts`** | **`id`** | INT (PK) | Khóa chính giỏ hàng |
| | **`user_id`** | INT (FK) | Người sở hữu giỏ hàng |
| **`cart_items`** | **`id`** | INT (PK) | Khóa chính item |
| | **`cart_id`** | INT (FK) | Trỏ tới giỏ hàng `carts` |
| | **`product_id`**| INT (FK) | Trỏ tới linh kiện `products` |
| | **`quantity`** | INT | Số lượng cần mua |

### Bảng `orders` & `order_items` (Hóa đơn thanh toán)
| Bảng | Cột | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- | :--- |
| **`orders`** | **`id`** | INT (PK) | Khóa chính hóa đơn |
| | **`user_id`** | INT (FK) | Người mua hàng |
| | **`total_price`**| DECIMAL | Tổng tiền hóa đơn |
| | **`payment_method`**| VARCHAR | `cash`, `momo`, v.v... |
| | **`status`** | ENUM | `pending`, `completed`, `cancelled` |
| | **`created_at`** | TIMESTAMP | Thời gian xuất hóa đơn |
| **`order_items`**| **`id`** | INT (PK) | Khóa chính chi tiết hóa đơn |
| | **`order_id`** | INT (FK) | Trỏ tới `orders` |
| | **`product_id`** | INT (FK) | Trỏ tới `products` |
| | **`quantity`** | INT | Số lượng mua |
| | **`price`** | DECIMAL | Giá tiền lúc mua (Tránh bị đổi giá sau này) |

---

## 4. Nhóm Cứu Hộ & Sửa Chữa Lưu Động (Mobile Repair)

### Bảng `mobile_repair_requests` (Yêu cầu cứu hộ/sửa tại nhà)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`customer_id`** | INT (FK) | Người yêu cầu cứu hộ |
| **`technician_id`**| INT (FK) | Thợ tiếp nhận đơn |
| **`location_lat`**, **`lng`**| DECIMAL | Tọa độ sự cố (GPS) |
| **`location_address`**| VARCHAR | Địa chỉ sự cố cụ thể |
| **`vehicle_condition`**| TEXT | Các dấu hiệu lỗi khách chọn |
| **`description`** | TEXT | Ghi chú thêm của khách |
| **`ai_diagnosis`** | TEXT | AI Gemini chuẩn đoán lỗi |
| **`ai_min_cost`**, **`max`**| DECIMAL | AI Gemini dự báo chi phí (thấp nhất - cao nhất) |
| **`staff_labor_cost`**| DECIMAL | Phí công thợ (Báo giá thực tế) |
| **`staff_parts_cost`**| DECIMAL | Phí linh kiện (Báo giá thực tế) |
| **`total_cost`** | DECIMAL | Tổng phí báo giá thực tế |
| **`parts_details`** | JSON | Danh sách các linh kiện thợ sử dụng báo giá |
| **`status`** | ENUM | Trạng thái vòng đời của đơn cứu hộ (Xem chú thích bên dưới) |
| **`created_at`** | TIMESTAMP | Thời gian tạo đơn |
| **`updated_at`** | TIMESTAMP | Lần cuối cập nhật |

**Chú thích các trạng thái (`status`) của đơn cứu hộ:**
1. `pending`: Đang chờ thợ nhận
2. `accepted`: Thợ đã nhận, đang di chuyển
3. `arrived`: Thợ đã tới nơi
4. `quoted`: Thợ đã kiểm tra và báo giá, chờ khách duyệt
5. `repairing`: Khách đã duyệt báo giá, đang tiến hành sửa
6. `payment_pending`: Sửa xong, chờ thanh toán
7. `payment_transferred`: Khách đã bấm chuyển khoản, chờ thợ xác nhận
8. `completed`: Hoàn tất giao dịch
9. `cancelled`: Đã bị hủy

### Bảng `mobile_repair_chats` (Tin nhắn trực tiếp)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`request_id`** | INT (FK) | Trỏ tới yêu cầu cứu hộ |
| **`sender_id`** | INT (FK) | Người gửi tin (Khách hoặc Thợ) |
| **`message`** | TEXT | Nội dung tin nhắn |
| **`created_at`** | TIMESTAMP | Thời gian gửi |

### Bảng `mobile_repair_reviews` (Đánh giá chất lượng)
| Cột | Kiểu dữ liệu | Mô tả chi tiết |
| :--- | :--- | :--- |
| **`id`** | INT (PK) | Khóa chính |
| **`request_id`** | INT (FK) | Trỏ tới mã đơn cứu hộ |
| **`technician_id`**| INT (FK) | Thợ được đánh giá |
| **`rating`** | INT | Số sao đánh giá (Từ 1 đến 5) |
| **`comment`** | TEXT | Nội dung nhận xét |
| **`created_at`** | TIMESTAMP | Thời gian đánh giá |

---
*Ghi chú: Đa số các khóa ngoại (Foreign Keys) đều sử dụng cơ chế `ON DELETE CASCADE` (Tự động xóa dữ liệu liên quan để tránh dữ liệu rác) hoặc `ON DELETE SET NULL` (Thường áp dụng cho các danh mục phụ tùng phân loại).*
