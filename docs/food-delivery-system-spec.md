# Đặc tả hệ thống & lộ trình phát triển

## Food Delivery System - Hệ thống đặt đồ ăn & quản lý giao hàng

### 1. Tổng quan

Food Delivery System là nền tảng đặt món và điều phối giao hàng theo thời gian thực, gồm 4 nhóm người dùng chính: Khách hàng, Chủ cửa hàng, Tài xế và Quản trị viên. Dự án được thiết kế như một sản phẩm portfolio hoàn chỉnh, thể hiện năng lực xây dựng hệ thống full-stack với authentication, phân quyền, xử lý nghiệp vụ đơn hàng, dữ liệu NoSQL, real-time WebSocket và dashboard thống kê.

### 2. Tech stack bắt buộc

| Layer | Công nghệ | Mục đích |
| --- | --- | --- |
| Backend | Java Spring Boot 3.x | Xây dựng REST API, nghiệp vụ hệ thống |
| Security | Spring Security, JWT | Xác thực, phân quyền theo role |
| Real-time | Spring WebSocket, STOMP | Cập nhật trạng thái đơn hàng, thông báo thời gian thực |
| Database | MongoDB, Spring Data MongoDB | Lưu users, restaurants, menu, orders, logs |
| Frontend | ReactJS Vite | Xây dựng SPA |
| Styling | Tailwind CSS | UI responsive, dashboard, layout |
| HTTP Client | Axios | Gọi API từ frontend |
| State | Redux Toolkit hoặc Context API | Quản lý auth, cart, order state, notification |

---

## 1. Phạm vi hệ thống & Actors

### 1.1 Customer - Khách hàng

Customer là người dùng cuối sử dụng hệ thống để tìm nhà hàng, xem thực đơn, thêm món vào giỏ hàng, đặt đơn và theo dõi trạng thái giao hàng.

| Nhóm chức năng | Phạm vi |
| --- | --- |
| Tài khoản | Đăng ký, đăng nhập, cập nhật hồ sơ, quản lý địa chỉ giao hàng |
| Khám phá nhà hàng | Xem danh sách nhà hàng, tìm kiếm, lọc theo tên/món ăn/trạng thái mở cửa |
| Đặt món | Xem menu, thêm/xóa món khỏi giỏ hàng, thay đổi số lượng, ghi chú món |
| Thanh toán | Chọn phương thức thanh toán mô phỏng: COD hoặc online mock |
| Theo dõi đơn | Xem trạng thái đơn hàng real-time qua WebSocket |
| Lịch sử | Xem lịch sử đơn hàng, chi tiết đơn, đặt lại món |

### 1.2 Restaurant Owner - Chủ cửa hàng

Restaurant Owner quản lý thông tin nhà hàng, thực đơn động và tiếp nhận/xử lý đơn hàng từ khách.

| Nhóm chức năng | Phạm vi |
| --- | --- |
| Quản lý nhà hàng | Tạo/cập nhật thông tin nhà hàng, ảnh, địa chỉ, giờ mở cửa |
| Quản lý menu | CRUD danh mục món, món ăn, topping/options dạng JSON lồng nhau |
| Xử lý đơn | Nhận đơn mới, xác nhận đơn, chuyển sang trạng thái đang chuẩn bị |
| Real-time | Nhận thông báo đơn mới, cập nhật trạng thái đơn qua WebSocket |
| Dashboard | Xem doanh thu, số đơn, món bán chạy, tỷ lệ hủy đơn |

### 1.3 Driver - Tài xế giao hàng

Driver nhận các đơn đã sẵn sàng giao, cập nhật trạng thái vận chuyển và hoàn tất đơn.

| Nhóm chức năng | Phạm vi |
| --- | --- |
| Hồ sơ tài xế | Đăng ký, cập nhật trạng thái online/offline |
| Nhận đơn | Xem danh sách đơn sẵn sàng giao, nhận đơn |
| Giao hàng | Cập nhật trạng thái đã lấy món, đang giao, giao thành công |
| Theo dõi | Xem đơn đang giao và lịch sử giao |
| Thu nhập | Xem phí giao hàng, số đơn hoàn thành |

### 1.4 Admin - Quản trị hệ thống

Admin quản lý toàn bộ hệ thống, giám sát dữ liệu, người dùng, nhà hàng và đơn hàng.

| Nhóm chức năng | Phạm vi |
| --- | --- |
| Quản lý users | Xem, khóa/mở khóa tài khoản, phân quyền |
| Quản lý restaurants | Duyệt nhà hàng, khóa nhà hàng vi phạm |
| Giám sát orders | Xem toàn bộ đơn hàng, lọc theo trạng thái/ngày/nhà hàng |
| Dashboard hệ thống | Tổng doanh thu, tổng đơn, tổng user, nhà hàng hoạt động |
| Kiểm soát dữ liệu | Xem log trạng thái đơn, xử lý khiếu nại cơ bản |

---

## 2. Functional Requirements & Use Cases

### 2.1 Authentication & Authorization

| ID | Chức năng | Actor | Mô tả |
| --- | --- | --- | --- |
| AUTH-01 | Đăng ký | Customer, Owner, Driver | Tạo tài khoản mới theo role được hỗ trợ |
| AUTH-02 | Đăng nhập | Tất cả | Trả về JWT access token và thông tin user |
| AUTH-03 | Phân quyền | Tất cả | Chặn API theo role bằng Spring Security |
| AUTH-04 | Xem hồ sơ | Tất cả | Lấy thông tin user hiện tại từ JWT |
| AUTH-05 | Cập nhật hồ sơ | Tất cả | Cập nhật tên, số điện thoại, địa chỉ |

Role đề xuất:

| Role | Quyền chính |
| --- | --- |
| `ROLE_CUSTOMER` | Đặt món, xem đơn cá nhân |
| `ROLE_OWNER` | Quản lý nhà hàng/menu/đơn của nhà hàng |
| `ROLE_DRIVER` | Nhận và giao đơn |
| `ROLE_ADMIN` | Quản lý toàn hệ thống |

### 2.2 Restaurant & Menu Management

| ID | Chức năng | Actor | Mô tả |
| --- | --- | --- | --- |
| RES-01 | Tạo nhà hàng | Owner | Tạo profile nhà hàng sau khi đăng ký |
| RES-02 | Cập nhật nhà hàng | Owner | Cập nhật tên, mô tả, ảnh, địa chỉ, giờ mở cửa |
| RES-03 | Xem danh sách nhà hàng | Customer | Danh sách nhà hàng đang active |
| RES-04 | Tìm kiếm nhà hàng | Customer | Search theo tên nhà hàng hoặc tên món |
| MENU-01 | Tạo danh mục menu | Owner | Thêm category như Cơm, Bún, Nước uống |
| MENU-02 | CRUD món ăn | Owner | Thêm/sửa/xóa món trong menu |
| MENU-03 | Menu động JSON | Owner | Lưu options/toppings dạng object lồng nhau |
| MENU-04 | Bật/tắt món | Owner | Đánh dấu món hết hàng hoặc còn bán |

### 2.3 Cart & Order

| ID | Chức năng | Actor | Mô tả |
| --- | --- | --- | --- |
| CART-01 | Thêm món vào giỏ | Customer | Lưu cart ở Redux/localStorage trước khi tạo order |
| CART-02 | Cập nhật số lượng | Customer | Tăng/giảm số lượng món |
| CART-03 | Tạo đơn hàng | Customer | Gửi snapshot món ăn, địa chỉ, ghi chú, payment method |
| ORDER-01 | Xem đơn của tôi | Customer | Danh sách đơn theo user |
| ORDER-02 | Xác nhận đơn | Owner | Chuyển từ `PENDING` sang `CONFIRMED` |
| ORDER-03 | Chuẩn bị món | Owner | Chuyển sang `PREPARING` |
| ORDER-04 | Sẵn sàng giao | Owner | Chuyển sang `READY_FOR_PICKUP` |
| ORDER-05 | Nhận đơn giao | Driver | Gán driver vào đơn |
| ORDER-06 | Cập nhật giao hàng | Driver | `PICKED_UP`, `DELIVERING`, `DELIVERED` |
| ORDER-07 | Hủy đơn | Customer, Owner, Admin | Hủy theo điều kiện nghiệp vụ |

### 2.4 Real-time Order Tracking

| ID | Chức năng | Actor | Mô tả |
| --- | --- | --- | --- |
| RT-01 | Thông báo đơn mới | Owner | Khi customer đặt đơn, owner nhận event real-time |
| RT-02 | Cập nhật trạng thái | Customer | Customer nhận trạng thái mới của đơn |
| RT-03 | Đơn sẵn sàng giao | Driver | Driver online nhận danh sách/order event mới |
| RT-04 | Admin monitoring | Admin | Admin nhận event thay đổi trạng thái toàn hệ thống |

Kênh WebSocket đề xuất:

| Destination | Người nhận | Nội dung |
| --- | --- | --- |
| `/topic/restaurants/{restaurantId}/orders` | Owner | Đơn mới, trạng thái đơn của nhà hàng |
| `/topic/orders/{orderId}` | Customer, Owner, Driver | Cập nhật trạng thái một đơn cụ thể |
| `/topic/drivers/available-orders` | Driver | Đơn sẵn sàng giao |
| `/topic/admin/orders` | Admin | Event đơn hàng toàn hệ thống |

### 2.5 Dashboard & Statistics

| ID | Chức năng | Actor | Mô tả |
| --- | --- | --- | --- |
| DASH-01 | Doanh thu nhà hàng | Owner | Tổng doanh thu theo ngày/tuần/tháng |
| DASH-02 | Món bán chạy | Owner | Top món theo số lượng bán |
| DASH-03 | Hiệu suất tài xế | Driver | Số đơn giao thành công, thu nhập |
| DASH-04 | Tổng quan hệ thống | Admin | Tổng user, restaurant, order, revenue |

---

## 2.6 Use Case chính: Khách đặt món đến giao hàng thành công

### Luồng nghiệp vụ

1. Customer đăng nhập vào hệ thống.
2. Frontend lưu JWT vào Redux state và localStorage.
3. Customer gọi API lấy danh sách restaurants đang hoạt động.
4. Customer chọn restaurant và xem menu.
5. Customer thêm món vào cart. Cart được quản lý ở frontend.
6. Customer xác nhận đặt hàng.
7. Frontend gửi `POST /api/orders` kèm danh sách món, địa chỉ, ghi chú và payment method.
8. Backend kiểm tra JWT, xác thực role `CUSTOMER`.
9. Backend lấy restaurant/menu hiện tại để validate món còn bán.
10. Backend tạo order với snapshot dữ liệu món tại thời điểm đặt.
11. MongoDB lưu order với trạng thái `PENDING` và `statusHistory`.
12. Backend publish WebSocket event tới owner qua `/topic/restaurants/{restaurantId}/orders`.
13. Owner nhận đơn mới trên dashboard.
14. Owner xác nhận đơn: `PUT /api/owner/orders/{orderId}/status`.
15. Backend chuyển trạng thái sang `CONFIRMED`, ghi log và publish event tới `/topic/orders/{orderId}`.
16. Owner cập nhật sang `PREPARING`, sau đó `READY_FOR_PICKUP`.
17. Khi đơn `READY_FOR_PICKUP`, backend publish event tới `/topic/drivers/available-orders`.
18. Driver online nhận danh sách đơn khả dụng và bấm nhận đơn.
19. Backend gán `driverId`, chuyển trạng thái sang `ASSIGNED`.
20. Driver cập nhật `PICKED_UP`, sau đó `DELIVERING`.
21. Customer theo dõi trạng thái đơn real-time trên màn hình Order Tracking.
22. Driver hoàn tất giao hàng bằng `DELIVERED`.
23. Backend ghi thời gian hoàn tất, cập nhật doanh thu, publish event cuối cùng.
24. Order kết thúc, xuất hiện trong lịch sử của Customer, Owner và Driver.

### Sơ đồ trạng thái order

```text
PENDING
  -> CONFIRMED
  -> PREPARING
  -> READY_FOR_PICKUP
  -> ASSIGNED
  -> PICKED_UP
  -> DELIVERING
  -> DELIVERED

PENDING / CONFIRMED / PREPARING
  -> CANCELLED
```

---

## 3. Thiết kế cơ sở dữ liệu MongoDB

### 3.1 Nguyên tắc thiết kế NoSQL

Không thiết kế MongoDB giống SQL bằng cách tách quá nhiều bảng nhỏ. Hệ thống nên kết hợp embedding và referencing:

| Dữ liệu | Cách thiết kế | Lý do |
| --- | --- | --- |
| User | Collection riêng | Đăng nhập, phân quyền, truy vấn độc lập |
| Restaurant | Collection riêng, embed menu | Menu thường được đọc cùng restaurant |
| Menu categories/items | Embed trong restaurant | Giảm query khi customer xem menu |
| Order | Collection riêng, snapshot items | Order cần lưu giá/món tại thời điểm đặt |
| Order status history | Embed trong order | Lịch sử trạng thái thuộc vòng đời order |
| Driver assignment | Reference `driverId` trong order | Driver là user độc lập |

### 3.2 Collection: `users`

```json
{
  "_id": "665f1f9d8a7a1b001f123001",
  "fullName": "Nguyen Van A",
  "email": "customer@example.com",
  "passwordHash": "$2a$10$hashed_password",
  "phone": "0909123456",
  "roles": ["ROLE_CUSTOMER"],
  "status": "ACTIVE",
  "addresses": [
    {
      "id": "addr_001",
      "label": "Home",
      "receiverName": "Nguyen Van A",
      "phone": "0909123456",
      "line1": "123 Nguyen Trai",
      "ward": "Ben Thanh",
      "district": "District 1",
      "city": "Ho Chi Minh City",
      "isDefault": true
    }
  ],
  "driverProfile": {
    "vehicleType": "MOTORBIKE",
    "licensePlate": "59A1-12345",
    "online": false,
    "rating": 4.8
  },
  "createdAt": "2026-05-17T08:00:00Z",
  "updatedAt": "2026-05-17T08:00:00Z"
}
```

Ghi chú:

| Field | Ý nghĩa |
| --- | --- |
| `roles` | Một user có thể có nhiều role nếu muốn mở rộng |
| `addresses` | Embed vì địa chỉ thuộc user và thường đọc cùng profile |
| `driverProfile` | Chỉ dùng khi user có `ROLE_DRIVER` |

### 3.3 Collection: `restaurants`

```json
{
  "_id": "665f20488a7a1b001f223001",
  "ownerId": "665f1f9d8a7a1b001f123777",
  "name": "Com Tam Sai Gon",
  "slug": "com-tam-sai-gon",
  "description": "Com tam, bun thit nuong va do uong truyen thong.",
  "phone": "02812345678",
  "status": "ACTIVE",
  "open": true,
  "address": {
    "line1": "45 Le Loi",
    "ward": "Ben Nghe",
    "district": "District 1",
    "city": "Ho Chi Minh City",
    "location": {
      "type": "Point",
      "coordinates": [106.700981, 10.776889]
    }
  },
  "openingHours": [
    {
      "dayOfWeek": "MONDAY",
      "openTime": "08:00",
      "closeTime": "22:00"
    }
  ],
  "menu": [
    {
      "categoryId": "cat_rice",
      "name": "Com",
      "displayOrder": 1,
      "items": [
        {
          "itemId": "item_com_tam_suon",
          "name": "Com tam suon",
          "description": "Com tam suon nuong, bi, cha, mo hanh.",
          "price": 55000,
          "imageUrl": "https://cdn.example.com/com-tam.jpg",
          "available": true,
          "options": [
            {
              "optionId": "opt_topping",
              "name": "Them topping",
              "required": false,
              "maxSelect": 3,
              "choices": [
                {
                  "choiceId": "ch_bi",
                  "name": "Bi",
                  "extraPrice": 10000
                },
                {
                  "choiceId": "ch_cha",
                  "name": "Cha",
                  "extraPrice": 12000
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  "rating": {
    "average": 4.7,
    "count": 120
  },
  "createdAt": "2026-05-17T08:00:00Z",
  "updatedAt": "2026-05-17T08:00:00Z"
}
```

Ghi chú:

| Thành phần | Thiết kế |
| --- | --- |
| Menu | Embed trong restaurant để đọc nhanh khi customer xem nhà hàng |
| Options | Dạng JSON động để hỗ trợ topping, size, combo |
| Location | Dùng GeoJSON để sau này hỗ trợ tìm gần vị trí |

### 3.4 Collection: `orders`

```json
{
  "_id": "665f21818a7a1b001f323001",
  "orderCode": "FD202605170001",
  "customerId": "665f1f9d8a7a1b001f123001",
  "restaurantId": "665f20488a7a1b001f223001",
  "restaurantSnapshot": {
    "name": "Com Tam Sai Gon",
    "phone": "02812345678",
    "addressLine": "45 Le Loi, District 1, Ho Chi Minh City"
  },
  "driverId": "665f1f9d8a7a1b001f123999",
  "items": [
    {
      "itemId": "item_com_tam_suon",
      "name": "Com tam suon",
      "quantity": 2,
      "basePrice": 55000,
      "selectedOptions": [
        {
          "optionId": "opt_topping",
          "optionName": "Them topping",
          "choiceId": "ch_bi",
          "choiceName": "Bi",
          "extraPrice": 10000
        }
      ],
      "note": "It com, nhieu mo hanh",
      "lineTotal": 130000
    }
  ],
  "deliveryAddress": {
    "receiverName": "Nguyen Van A",
    "phone": "0909123456",
    "line1": "123 Nguyen Trai",
    "ward": "Ben Thanh",
    "district": "District 1",
    "city": "Ho Chi Minh City"
  },
  "pricing": {
    "itemsTotal": 130000,
    "deliveryFee": 15000,
    "discount": 0,
    "grandTotal": 145000
  },
  "payment": {
    "method": "COD",
    "status": "UNPAID"
  },
  "status": "DELIVERING",
  "statusHistory": [
    {
      "status": "PENDING",
      "changedBy": "665f1f9d8a7a1b001f123001",
      "role": "ROLE_CUSTOMER",
      "note": "Order created",
      "changedAt": "2026-05-17T08:10:00Z"
    },
    {
      "status": "CONFIRMED",
      "changedBy": "665f1f9d8a7a1b001f123777",
      "role": "ROLE_OWNER",
      "note": "Restaurant accepted order",
      "changedAt": "2026-05-17T08:12:00Z"
    }
  ],
  "customerNote": "Giao sau 30 phut",
  "createdAt": "2026-05-17T08:10:00Z",
  "updatedAt": "2026-05-17T08:25:00Z",
  "deliveredAt": null
}
```

### 3.5 Indexes đề xuất

| Collection | Index | Mục đích |
| --- | --- | --- |
| `users` | `{ "email": 1 }`, unique | Đăng nhập, chống trùng email |
| `users` | `{ "roles": 1, "status": 1 }` | Admin lọc user |
| `restaurants` | `{ "ownerId": 1 }` | Owner lấy nhà hàng của mình |
| `restaurants` | `{ "name": "text", "menu.items.name": "text" }` | Search nhà hàng/món |
| `restaurants` | `{ "address.location": "2dsphere" }` | Tìm nhà hàng gần vị trí |
| `orders` | `{ "customerId": 1, "createdAt": -1 }` | Customer xem lịch sử |
| `orders` | `{ "restaurantId": 1, "createdAt": -1 }` | Owner xem đơn |
| `orders` | `{ "driverId": 1, "createdAt": -1 }` | Driver xem đơn |
| `orders` | `{ "status": 1, "createdAt": -1 }` | Lọc đơn theo trạng thái |

---

## 4. Kiến trúc hệ thống & RESTful API

### 4.1 Kiến trúc tổng thể

```text
ReactJS Vite
  -> Axios Interceptor adds JWT
  -> REST API Spring Boot
  -> Controller
  -> Service
  -> Repository
  -> MongoDB

ReactJS WebSocket Client
  -> STOMP over WebSocket
  -> Spring WebSocket Broker
  -> Order Events
```

### 4.2 Backend layers

| Layer | Trách nhiệm |
| --- | --- |
| `controller` | Nhận request, validate request cơ bản, trả response |
| `service` | Xử lý nghiệp vụ, transaction-like workflow, publish event |
| `repository` | Truy vấn MongoDB qua Spring Data |
| `model` | MongoDB document/entity |
| `dto` | Request/response DTO |
| `security` | JWT filter, user details, security config |
| `websocket` | WebSocket config, event payload, messaging service |
| `exception` | Global exception handler, error response |

### 4.3 API Authentication

#### Register

```http
POST /api/auth/register
```

Request:

```json
{
  "fullName": "Nguyen Van A",
  "email": "customer@example.com",
  "password": "Password@123",
  "phone": "0909123456",
  "role": "CUSTOMER"
}
```

Response:

```json
{
  "id": "665f1f9d8a7a1b001f123001",
  "fullName": "Nguyen Van A",
  "email": "customer@example.com",
  "roles": ["ROLE_CUSTOMER"]
}
```

#### Login

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "customer@example.com",
  "password": "Password@123"
}
```

Response:

```json
{
  "accessToken": "jwt_token",
  "tokenType": "Bearer",
  "user": {
    "id": "665f1f9d8a7a1b001f123001",
    "fullName": "Nguyen Van A",
    "email": "customer@example.com",
    "roles": ["ROLE_CUSTOMER"]
  }
}
```

#### Current user

```http
GET /api/auth/me
Authorization: Bearer <token>
```

### 4.4 Restaurant & Menu APIs

| Method | Endpoint | Role | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/restaurants` | Public/Customer | Danh sách nhà hàng active |
| `GET` | `/api/restaurants/{id}` | Public/Customer | Chi tiết nhà hàng và menu |
| `GET` | `/api/restaurants/search?keyword=com` | Public/Customer | Tìm kiếm nhà hàng/món |
| `POST` | `/api/owner/restaurants` | Owner | Tạo nhà hàng |
| `PUT` | `/api/owner/restaurants/{id}` | Owner | Cập nhật nhà hàng |
| `POST` | `/api/owner/restaurants/{id}/menu/categories` | Owner | Thêm category |
| `PUT` | `/api/owner/restaurants/{id}/menu/categories/{categoryId}` | Owner | Sửa category |
| `DELETE` | `/api/owner/restaurants/{id}/menu/categories/{categoryId}` | Owner | Xóa category |
| `POST` | `/api/owner/restaurants/{id}/menu/categories/{categoryId}/items` | Owner | Thêm món |
| `PUT` | `/api/owner/restaurants/{id}/menu/items/{itemId}` | Owner | Sửa món |
| `DELETE` | `/api/owner/restaurants/{id}/menu/items/{itemId}` | Owner | Xóa món |
| `PATCH` | `/api/owner/restaurants/{id}/menu/items/{itemId}/availability` | Owner | Bật/tắt món |

Create restaurant request:

```json
{
  "name": "Com Tam Sai Gon",
  "description": "Com tam va mon Viet",
  "phone": "02812345678",
  "address": {
    "line1": "45 Le Loi",
    "ward": "Ben Nghe",
    "district": "District 1",
    "city": "Ho Chi Minh City",
    "longitude": 106.700981,
    "latitude": 10.776889
  }
}
```

Create menu item request:

```json
{
  "name": "Com tam suon",
  "description": "Com tam suon nuong, bi, cha",
  "price": 55000,
  "imageUrl": "https://cdn.example.com/com-tam.jpg",
  "available": true,
  "options": [
    {
      "name": "Them topping",
      "required": false,
      "maxSelect": 3,
      "choices": [
        {
          "name": "Bi",
          "extraPrice": 10000
        }
      ]
    }
  ]
}
```

### 4.5 Order APIs

| Method | Endpoint | Role | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | Customer | Tạo đơn hàng |
| `GET` | `/api/orders/my` | Customer | Lịch sử đơn của customer |
| `GET` | `/api/orders/{id}` | Customer/Owner/Driver/Admin | Chi tiết đơn theo quyền |
| `PUT` | `/api/owner/orders/{id}/status` | Owner | Cập nhật trạng thái xử lý |
| `GET` | `/api/owner/orders` | Owner | Danh sách đơn của nhà hàng |
| `GET` | `/api/driver/orders/available` | Driver | Đơn sẵn sàng giao |
| `POST` | `/api/driver/orders/{id}/accept` | Driver | Nhận đơn |
| `PUT` | `/api/driver/orders/{id}/status` | Driver | Cập nhật trạng thái giao |
| `GET` | `/api/admin/orders` | Admin | Quản lý toàn bộ đơn |

Create order request:

```json
{
  "restaurantId": "665f20488a7a1b001f223001",
  "items": [
    {
      "itemId": "item_com_tam_suon",
      "quantity": 2,
      "selectedOptions": [
        {
          "optionId": "opt_topping",
          "choiceId": "ch_bi"
        }
      ],
      "note": "It com"
    }
  ],
  "deliveryAddress": {
    "receiverName": "Nguyen Van A",
    "phone": "0909123456",
    "line1": "123 Nguyen Trai",
    "ward": "Ben Thanh",
    "district": "District 1",
    "city": "Ho Chi Minh City"
  },
  "paymentMethod": "COD",
  "customerNote": "Giao sau 30 phut"
}
```

Update order status request:

```json
{
  "status": "PREPARING",
  "note": "Kitchen started preparing food"
}
```

Order response rút gọn:

```json
{
  "id": "665f21818a7a1b001f323001",
  "orderCode": "FD202605170001",
  "status": "PREPARING",
  "pricing": {
    "grandTotal": 145000
  },
  "items": [
    {
      "name": "Com tam suon",
      "quantity": 2,
      "lineTotal": 130000
    }
  ],
  "createdAt": "2026-05-17T08:10:00Z"
}
```

### 4.6 Dashboard APIs

| Method | Endpoint | Role | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/owner/dashboard/summary?from=&to=` | Owner | Doanh thu, số đơn, đơn hủy |
| `GET` | `/api/owner/dashboard/top-items?from=&to=` | Owner | Món bán chạy |
| `GET` | `/api/driver/dashboard/summary?from=&to=` | Driver | Số đơn, thu nhập |
| `GET` | `/api/admin/dashboard/summary?from=&to=` | Admin | Tổng quan hệ thống |

### 4.7 WebSocket specification

Client kết nối:

```text
ws://localhost:8080/ws
```

STOMP subscriptions:

```text
/topic/orders/{orderId}
/topic/restaurants/{restaurantId}/orders
/topic/drivers/available-orders
/topic/admin/orders
```

Event payload:

```json
{
  "eventType": "ORDER_STATUS_CHANGED",
  "orderId": "665f21818a7a1b001f323001",
  "orderCode": "FD202605170001",
  "status": "PREPARING",
  "message": "Restaurant is preparing your order",
  "occurredAt": "2026-05-17T08:20:00Z"
}
```

---

## 5. Cấu trúc thư mục đề xuất

### 5.1 Backend - Spring Boot

```text
backend/
  pom.xml
  src/main/java/com/portfolio/fooddelivery/
    FoodDeliveryApplication.java
    config/
      MongoConfig.java
      WebSocketConfig.java
      CorsConfig.java
    security/
      JwtAuthenticationFilter.java
      JwtTokenProvider.java
      CustomUserDetailsService.java
      SecurityConfig.java
    controller/
      AuthController.java
      RestaurantController.java
      OwnerRestaurantController.java
      OrderController.java
      OwnerOrderController.java
      DriverOrderController.java
      AdminController.java
      DashboardController.java
    service/
      AuthService.java
      RestaurantService.java
      MenuService.java
      OrderService.java
      DashboardService.java
      WebSocketEventService.java
    repository/
      UserRepository.java
      RestaurantRepository.java
      OrderRepository.java
    model/
      User.java
      Restaurant.java
      Order.java
      enums/
        Role.java
        OrderStatus.java
        PaymentStatus.java
    dto/
      request/
      response/
    exception/
      GlobalExceptionHandler.java
      ApiException.java
      ErrorResponse.java
    mapper/
      OrderMapper.java
      RestaurantMapper.java
  src/main/resources/
    application.yml
```

### 5.2 Frontend - ReactJS Vite

```text
frontend/
  package.json
  vite.config.js
  tailwind.config.js
  src/
    main.jsx
    App.jsx
    app/
      store.js
      routes.jsx
    api/
      axiosClient.js
      authApi.js
      restaurantApi.js
      orderApi.js
      dashboardApi.js
    features/
      auth/
        authSlice.js
        LoginPage.jsx
        RegisterPage.jsx
      restaurants/
        restaurantSlice.js
        RestaurantListPage.jsx
        RestaurantDetailPage.jsx
        MenuItemCard.jsx
      cart/
        cartSlice.js
        CartDrawer.jsx
        CheckoutPage.jsx
      orders/
        orderSlice.js
        MyOrdersPage.jsx
        OrderTrackingPage.jsx
      owner/
        OwnerDashboardPage.jsx
        RestaurantManagementPage.jsx
        MenuManagementPage.jsx
        OwnerOrdersPage.jsx
      driver/
        DriverDashboardPage.jsx
        AvailableOrdersPage.jsx
        ActiveDeliveryPage.jsx
      admin/
        AdminDashboardPage.jsx
        UserManagementPage.jsx
        RestaurantApprovalPage.jsx
    components/
      layout/
        AppLayout.jsx
        Sidebar.jsx
        Navbar.jsx
      common/
        Button.jsx
        Modal.jsx
        Badge.jsx
        Loading.jsx
    hooks/
      useAuth.js
      useWebSocket.js
    utils/
      formatCurrency.js
      orderStatus.js
```

Redux Toolkit slices đề xuất:

| Slice | State chính |
| --- | --- |
| `authSlice` | user, token, roles, isAuthenticated |
| `cartSlice` | restaurantId, items, totals |
| `restaurantSlice` | restaurant list, current restaurant, filters |
| `orderSlice` | myOrders, currentOrder, real-time status |
| `notificationSlice` | toast/event messages |

---

## 6. Lộ trình triển khai chi tiết

Mỗi giai đoạn tương đương 1-2 tuần code tập trung. Nên tạo branch theo feature, commit nhỏ, message rõ ràng và push đều lên GitHub để portfolio thể hiện quy trình phát triển thực tế.

### Giai đoạn 1: Project foundation, Auth, Security

Mục tiêu:

| Hạng mục | Kết quả cần đạt |
| --- | --- |
| Setup backend | Spring Boot 3.x chạy được, kết nối MongoDB |
| Setup frontend | React Vite, Tailwind, routing cơ bản |
| Auth API | Register, login, get current user |
| Security | JWT filter, phân quyền endpoint |
| User model | Lưu user, roles, password hash |
| Frontend auth | Login/register page, lưu token, route guard |

Backend tasks:

1. Khởi tạo Spring Boot project với dependencies: Web, Security, Validation, Data MongoDB, WebSocket.
2. Cấu hình `application.yml` cho MongoDB và JWT secret.
3. Tạo `User`, `Role`, `UserRepository`.
4. Implement `AuthService`, `JwtTokenProvider`, `JwtAuthenticationFilter`.
5. Cấu hình `SecurityConfig` với public/private routes.
6. Tạo `AuthController`.
7. Tạo global error handling.

Frontend tasks:

1. Khởi tạo Vite React.
2. Cấu hình Tailwind CSS.
3. Tạo `axiosClient` có interceptor gắn JWT.
4. Tạo `authSlice`.
5. Tạo trang Login/Register.
6. Tạo `ProtectedRoute` theo role.

Commit mẫu:

```bash
git commit -m "chore: initialize backend spring boot project"
git commit -m "chore: initialize frontend vite tailwind app"
git commit -m "feat: implement user model and mongo repository"
git commit -m "feat: setup spring security with jwt authentication"
git commit -m "feat: add auth register login and current user APIs"
git commit -m "feat: implement frontend auth flow with protected routes"
```

Definition of Done:

| Điều kiện | Trạng thái |
| --- | --- |
| User đăng ký được | Bắt buộc |
| User đăng nhập nhận JWT | Bắt buộc |
| API private bị chặn nếu thiếu token | Bắt buộc |
| Frontend lưu token và route theo role | Bắt buộc |

### Giai đoạn 2: Restaurant, Dynamic Menu, Customer Browsing

Mục tiêu:

| Hạng mục | Kết quả cần đạt |
| --- | --- |
| Restaurant CRUD | Owner tạo/cập nhật nhà hàng |
| Dynamic menu | Menu category, item, options JSON |
| Public browsing | Customer xem danh sách và chi tiết nhà hàng |
| Search | Tìm theo tên nhà hàng/món |
| UI owner | Trang quản lý restaurant/menu |
| UI customer | Trang danh sách và chi tiết nhà hàng |

Backend tasks:

1. Tạo `Restaurant` document với embedded menu.
2. Tạo DTO cho restaurant và menu item.
3. Implement `RestaurantRepository`.
4. Implement owner APIs cho restaurant CRUD.
5. Implement menu category/item CRUD.
6. Implement public APIs để xem restaurant/menu.
7. Thêm MongoDB text index cho search.
8. Viết validation owner chỉ sửa nhà hàng của mình.

Frontend tasks:

1. Tạo restaurant list page.
2. Tạo restaurant detail page hiển thị menu.
3. Tạo owner restaurant management page.
4. Tạo menu management page.
5. Thêm form dynamic options/toppings.
6. Tạo UI bật/tắt món ăn.

Commit mẫu:

```bash
git commit -m "feat: add restaurant document with embedded menu schema"
git commit -m "feat: implement owner restaurant crud APIs"
git commit -m "feat: implement dynamic menu category and item APIs"
git commit -m "feat: add public restaurant browsing and search APIs"
git commit -m "feat: build customer restaurant browsing pages"
git commit -m "feat: build owner menu management UI"
```

Definition of Done:

| Điều kiện | Trạng thái |
| --- | --- |
| Owner tạo nhà hàng được | Bắt buộc |
| Owner CRUD menu được | Bắt buộc |
| Customer xem restaurant/menu được | Bắt buộc |
| Menu options lưu dạng JSON động | Bắt buộc |

### Giai đoạn 3: Cart, Order Workflow, WebSocket Real-time

Mục tiêu:

| Hạng mục | Kết quả cần đạt |
| --- | --- |
| Cart | Customer thêm món, sửa số lượng, checkout |
| Order logic | Tạo đơn với snapshot items và pricing |
| Owner order flow | Xác nhận, chuẩn bị, sẵn sàng giao |
| Driver flow | Xem đơn khả dụng, nhận đơn, cập nhật giao |
| WebSocket | Trạng thái đơn cập nhật real-time |
| Tracking UI | Customer xem tiến trình đơn hàng |

Backend tasks:

1. Tạo `Order` document với embedded items và status history.
2. Implement pricing calculation.
3. Implement `POST /api/orders`.
4. Implement owner order APIs.
5. Implement driver order APIs.
6. Cấu hình Spring WebSocket/STOMP.
7. Tạo `WebSocketEventService`.
8. Publish event khi order được tạo hoặc đổi trạng thái.
9. Validate state transition để tránh đổi trạng thái sai.

Frontend tasks:

1. Tạo `cartSlice`.
2. Tạo Cart Drawer và Checkout Page.
3. Tạo My Orders Page.
4. Tạo Owner Orders Page real-time.
5. Tạo Available Orders Page cho driver.
6. Tạo Active Delivery Page.
7. Tạo `useWebSocket` hook.
8. Tạo Order Tracking Page hiển thị timeline trạng thái.

Commit mẫu:

```bash
git commit -m "feat: add order document with status history"
git commit -m "feat: implement cart and checkout order creation"
git commit -m "feat: implement owner order status workflow"
git commit -m "feat: implement driver order assignment and delivery workflow"
git commit -m "feat: setup websocket stomp order notifications"
git commit -m "feat: add real-time order tracking UI"
git commit -m "test: add order state transition tests"
```

Definition of Done:

| Điều kiện | Trạng thái |
| --- | --- |
| Customer đặt đơn thành công | Bắt buộc |
| Owner nhận đơn mới real-time | Bắt buộc |
| Driver nhận đơn và giao thành công | Bắt buộc |
| Customer thấy trạng thái đổi real-time | Bắt buộc |
| Order status không thể nhảy sai luồng | Bắt buộc |

### Giai đoạn 4: Dashboard, Admin, Polish, Testing, Deployment

Mục tiêu:

| Hạng mục | Kết quả cần đạt |
| --- | --- |
| Owner dashboard | Doanh thu, số đơn, món bán chạy |
| Driver dashboard | Số đơn giao, thu nhập |
| Admin dashboard | Tổng quan users/restaurants/orders/revenue |
| Admin management | Quản lý user, restaurant, order |
| Testing | Unit/integration tests cho nghiệp vụ chính |
| Polish | Loading, error states, responsive UI |
| Deployment | README, Docker Compose, hướng dẫn chạy |

Backend tasks:

1. Implement dashboard aggregation APIs.
2. Dùng MongoDB aggregation cho revenue/top items.
3. Implement admin user management APIs.
4. Implement admin restaurant moderation APIs.
5. Thêm pagination/filter/sort cho danh sách lớn.
6. Viết unit tests cho service.
7. Viết integration tests cho auth/order APIs.
8. Tạo Docker Compose cho MongoDB, backend, frontend.

Frontend tasks:

1. Tạo dashboard chart/cards cho owner.
2. Tạo dashboard driver.
3. Tạo admin dashboard.
4. Tạo user/restaurant/order management pages.
5. Chuẩn hóa responsive layout.
6. Thêm empty state, loading state, error state.
7. Viết README có screenshots và hướng dẫn chạy.

Commit mẫu:

```bash
git commit -m "feat: add owner revenue dashboard APIs"
git commit -m "feat: add admin management APIs"
git commit -m "feat: build owner driver and admin dashboards"
git commit -m "feat: add pagination filtering and sorting"
git commit -m "test: add auth restaurant and order integration tests"
git commit -m "chore: add docker compose for local development"
git commit -m "docs: add project setup guide and portfolio screenshots"
```

Definition of Done:

| Điều kiện | Trạng thái |
| --- | --- |
| Dashboard có số liệu thật từ orders | Bắt buộc |
| Admin quản lý user/restaurant/order được | Bắt buộc |
| Có test cho nghiệp vụ quan trọng | Bắt buộc |
| Có Docker Compose local | Nên có |
| README portfolio hoàn chỉnh | Bắt buộc |

---

## 7. Gợi ý milestone GitHub

| Milestone | Branch đề xuất | Nội dung |
| --- | --- | --- |
| `v0.1-auth-foundation` | `feature/auth-foundation` | Auth, JWT, route guard |
| `v0.2-restaurant-menu` | `feature/restaurant-menu` | Restaurant CRUD, dynamic menu |
| `v0.3-order-realtime` | `feature/order-realtime` | Order workflow, WebSocket |
| `v0.4-dashboard-admin` | `feature/dashboard-admin` | Dashboard, admin, tests |
| `v1.0-portfolio-release` | `release/v1.0` | Polish, README, Docker, screenshots |

---

## 8. Rủi ro kỹ thuật & hướng xử lý

| Rủi ro | Tác động | Hướng xử lý |
| --- | --- | --- |
| Menu embed quá lớn | Restaurant document phình to | Giới hạn số món hoặc tách `menus` collection nếu cần |
| WebSocket auth phức tạp | User subscribe sai kênh | Kiểm tra JWT khi handshake, validate quyền khi publish/subscribe |
| Race condition khi driver nhận đơn | Hai driver nhận cùng đơn | Dùng conditional update theo `status = READY_FOR_PICKUP` |
| Order status nhảy sai | Sai nghiệp vụ | Tạo state machine đơn giản trong `OrderService` |
| Dashboard query chậm | Trải nghiệm admin kém | Dùng aggregation + index + cache sau này |
| Frontend state rối | Khó maintain | Chia theo feature slice, chỉ global state khi thật sự cần |

---

## 9. Chuẩn portfolio nên thể hiện

Để dự án nổi bật trong portfolio, nên đảm bảo repository có:

| Thành phần | Nội dung |
| --- | --- |
| README | Mô tả nghiệp vụ, tech stack, cách chạy, screenshots |
| Architecture diagram | Sơ đồ REST/WebSocket/MongoDB |
| API docs | Swagger/OpenAPI hoặc file Markdown |
| Seed data | User mẫu cho 4 roles, restaurant và menu mẫu |
| Demo flow | Customer đặt món, owner xác nhận, driver giao |
| Tests | Ít nhất auth, order state transition, pricing |
| Docker Compose | Chạy MongoDB/backend/frontend nhanh |
| Git history | Commit rõ ràng theo feature |

---

## 10. Thứ tự ưu tiên MVP

Nếu cần rút gọn để ra bản demo nhanh, ưu tiên theo thứ tự:

1. Auth + role-based routing.
2. Restaurant + embedded menu.
3. Customer cart + create order.
4. Owner accept/update order.
5. Driver accept/deliver order.
6. WebSocket order tracking.
7. Dashboard cơ bản.
8. Admin management.

MVP thành công là khi bạn demo được một luồng hoàn chỉnh: Customer đặt món, Owner nhận đơn, Driver giao hàng, Customer thấy trạng thái thay đổi real-time.
