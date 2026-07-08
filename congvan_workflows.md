# Workflow hệ thống quản lý công văn đến và công văn đi

Tài liệu này mô tả lại workflow theo đúng cấu trúc hệ thống hiện tại trong `src/app`: vai trò, route, màn hình thao tác và trạng thái nghiệp vụ trong `DocumentContext`.

---

## 1. Đối tượng tham gia trong hệ thống

| Đối tượng | Route chính | Vai trò nghiệp vụ |
| --- | --- | --- |
| Admin | `/admin/*` | Quản trị người dùng, phân quyền, phòng ban, OCR, chứng thư số, nhật ký, cấu hình hệ thống. Không trực tiếp xử lý công văn nghiệp vụ. |
| Văn thư đơn vị | `/vtdv/*` | Tiếp nhận công văn đến cấp đơn vị, chạy OCR, đối soát metadata, ghi sổ cấp 1, quản lý phát hành công văn đi. |
| Văn thư phòng ban | `/vtpb/*` | Nhận công văn đã được chuyển về phòng ban, ghi sổ cấp 2, chuyển trưởng phòng hoặc phân công cán bộ. |
| Trưởng phòng | `/tp/*` | Duyệt công văn đến phòng, phân công chuyên viên, duyệt công văn đi cấp phòng, theo dõi tiến độ, dùng AI tóm tắt. |
| Lãnh đạo đơn vị | `/ld/*` | Duyệt công văn đến cấp đơn vị, đưa ý kiến chỉ đạo, duyệt công văn đi, chọn ký số điện tử hoặc phát hành bản giấy. |
| Chuyên viên | `/cv/*` | Nhận nhiệm vụ, cập nhật kết quả xử lý, soạn thảo công văn đi và trình trưởng phòng duyệt. |
| Hệ thống/OCR/Ký số | Context + dịch vụ mô phỏng | Lưu trạng thái, workflow history, OCR metadata, ký mô phỏng/ký số, hỗ trợ tra cứu và báo cáo. |

---

## 2. Trạng thái nghiệp vụ đang dùng trong code

### 2.1. Công văn đến

| Mã trạng thái | Nhãn hiển thị | Ý nghĩa |
| --- | --- | --- |
| `MOI_TIEP_NHAN` | Mới tiếp nhận | Văn bản mới vào hệ thống, chưa xử lý chi tiết. |
| `CHO_NHAP_CHI_TIET` | Chờ nhập chi tiết | Văn thư đã tiếp nhận và cần bổ sung thông tin/metadata. |
| `CHO_OCR` | Chờ OCR | Văn bản đang chờ OCR AI xử lý. |
| `DA_OCR` | Đã OCR | OCR hoàn tất, cần văn thư đối soát metadata. |
| `CHO_DUYET_LD` | Chờ duyệt LD | Đã ghi sổ cấp 1, chờ lãnh đạo đơn vị phân luồng. |
| `DA_CHUYEN_XU_LY` | Đã chuyển xử lý | Lãnh đạo đã duyệt và chuyển về phòng ban. |
| `DANG_XU_LY` | Đang xử lý | Phòng ban/trưởng phòng/chuyên viên đang xử lý. |
| `HOAN_TAT` | Hoàn tất | Đã hoàn thành xử lý nghiệp vụ. |
| `LUU_TRU` | Lưu trữ | Đã đóng hồ sơ/lưu trữ. |
| `TU_CHOI` | Từ chối | Lãnh đạo không tiếp nhận hoặc từ chối xử lý. |

### 2.2. Công văn đi

| Mã trạng thái | Nhãn hiển thị | Ý nghĩa |
| --- | --- | --- |
| `DU_THAO` | Dự thảo | Văn bản đang soạn hoặc bị trả về chỉnh sửa. |
| `CHO_DUYET_PHONG` | Chờ duyệt phòng | Chuyên viên đã trình trưởng phòng. |
| `CHO_DUYET_DON_VI` | Chờ duyệt đơn vị | Trưởng phòng đã duyệt và trình lãnh đạo đơn vị. |
| `CHO_KY_SO` | Chờ ký số | Lãnh đạo duyệt theo nhánh điện tử và chuyển sang ký số. |
| `CHO_PHAT_HANH_GIAY` | Chờ phát hành giấy | Lãnh đạo duyệt theo nhánh bản giấy. |
| `DA_KY_SO` | Đã ký số | Văn bản điện tử đã ký số/ký mô phỏng. |
| `DA_PHAT_HANH` | Đã phát hành | Văn thư đơn vị đã phát hành chính thức. |
| `DA_GUI` | Đã gửi | Văn thư đơn vị đã gửi ra ngoài đơn vị. |
| `LUU_TRU` | Lưu trữ | Văn bản đi đã được đóng hồ sơ/lưu trữ. |

---

## 3. Workflow tổng quan toàn hệ thống

```mermaid
flowchart TB
    subgraph "Thiết lập hệ thống"
        A1["Admin quản lý người dùng, vai trò, phòng ban"]
        A2["Admin quản lý OCR, chứng thư số, nhật ký"]
    end

    subgraph "Công văn đến"
        I1["Văn thư đơn vị tiếp nhận"]
        I2["OCR AI và đối soát metadata"]
        I3["Ghi sổ cấp 1"]
        I4["Lãnh đạo đơn vị phê duyệt và chuyển phòng"]
        I5["Văn thư phòng ban ghi sổ cấp 2"]
        I6["Trưởng phòng phân công"]
        I7["Chuyên viên xử lý và báo cáo"]
    end

    subgraph "Công văn đi"
        O1["Chuyên viên soạn thảo"]
        O2["Trưởng phòng duyệt cấp phòng"]
        O3["Lãnh đạo đơn vị duyệt"]
        O4["Ký số điện tử hoặc phát hành giấy"]
        O5["Văn thư đơn vị phát hành, gửi, lưu trữ"]
    end

    A1 --> I1
    A2 --> I2
    I1 --> I2 --> I3 --> I4 --> I5 --> I6 --> I7
    I7 -->|"Nếu cần phản hồi"| O1
    A1 --> O1
    A2 --> O4
    O1 --> O2 --> O3 --> O4 --> O5
```

---

## 4. Workflow công văn đến chi tiết

### 4.1. Công văn đến dạng PDF/scan hoặc giấy không mật

Workflow này tương ứng với các màn:

- Văn thư đơn vị: `/vtdv/receive`, `/vtdv/incoming`
- Lãnh đạo đơn vị: `/ld/approve`
- Văn thư phòng ban: `/vtpb/incoming`
- Trưởng phòng: `/tp/approve-incoming`, `/tp/team`
- Chuyên viên: `/cv/tasks`
- Tra cứu chung: `/search`, `/{role}/search`

```mermaid
flowchart TB
    Start(["Công văn đến từ cơ quan bên ngoài"])

    subgraph "Văn thư đơn vị"
        V1["Nhận văn bản giấy/PDF/scan"]
        V2{"Kiểm tra mức mật và người nhận"}
        V3["Tải file lên hệ thống"]
        V4["Chạy OCR AI"]
        V5["Xem văn bản gốc bên trái"]
        V6["Đối soát metadata bên phải"]
        V7["Sửa số hiệu, ngày, cơ quan gửi, loại, trích yếu, độ khẩn"]
        V8["Xác nhận metadata"]
        V9["Ghi sổ công văn cấp 1"]
        V10["Chuyển lãnh đạo đơn vị"]
    end

    subgraph "Hệ thống / OCR"
        S1["Lưu file đính kèm"]
        S2["OCR bóc tách text và metadata"]
        S3["Lưu workflow history"]
    end

    subgraph "Lãnh đạo đơn vị"
        L1["Mở danh sách công văn chờ duyệt"]
        L2["Xem metadata, sổ cấp 1, lịch sử xử lý"]
        L3["Nhập ý kiến chỉ đạo"]
        L4{"Quyết định"}
        L5["Chọn phòng ban xử lý"]
        L6["Từ chối tiếp nhận/xử lý"]
    end

    subgraph "Văn thư phòng ban"
        PB1["Nhận công văn đã chuyển về phòng"]
        PB2["Xem số sổ cấp 1 và ý kiến lãnh đạo"]
        PB3["Ghi sổ công văn cấp 2"]
        PB4{"Phân công ngay hay chuyển trưởng phòng?"}
        PB5["Chọn cán bộ xử lý"]
        PB6["Chuyển trưởng phòng xem xét"]
    end

    subgraph "Trưởng phòng"
        TP1["Tiếp nhận công văn phòng"]
        TP2["Xem ý kiến lãnh đạo và lịch sử"]
        TP3["Phân công chuyên viên"]
        TP4["Theo dõi tiến độ"]
        TP5["Đánh dấu hoàn tất"]
    end

    subgraph "Chuyên viên"
        CV1["Nhận nhiệm vụ"]
        CV2["Xem chỉ đạo, hạn xử lý, độ ưu tiên"]
        CV3["Cập nhật trạng thái: chờ nhận/đang xử lý/hoàn thành"]
        CV4["Nhập kết quả hoặc báo cáo xử lý"]
        CV5{"Có cần công văn phản hồi?"}
    end

    End1(["Hoàn tất và lưu trữ hồ sơ đến"])
    ToOutbound(["Chuyển sang workflow công văn đi"])

    Start --> V1 --> V2
    V2 -- "Không mật hoặc được phép xử lý điện tử" --> V3
    V3 --> S1 --> V4 --> S2 --> V5 --> V6 --> V7 --> V8 --> V9 --> S3 --> V10
    V10 --> L1 --> L2 --> L3 --> L4
    L4 -- "Phê duyệt" --> L5 --> PB1
    L4 -- "Từ chối" --> L6 --> End1
    PB1 --> PB2 --> PB3 --> PB4
    PB4 -- "Phân công ngay" --> PB5 --> CV1
    PB4 -- "Chuyển trưởng phòng" --> PB6 --> TP1
    TP1 --> TP2 --> TP3 --> CV1
    CV1 --> CV2 --> CV3 --> CV4 --> TP4
    TP4 --> TP5 --> CV5
    CV5 -- "Không" --> End1
    CV5 -- "Có" --> ToOutbound
```

### 4.2. Công văn đến giấy mật/tối mật/tuyệt mật

Nguyên tắc: văn thư không mở phong bì, không OCR nội dung, không làm thay đổi văn bản gốc của đơn vị phát hành. Hệ thống chỉ ghi nhận metadata ngoài bì và lịch sử chuyển giao.

```mermaid
flowchart TB
    Start(["Công văn giấy có dấu Mật/Tối mật/Tuyệt mật"])

    subgraph "Văn thư đơn vị"
        V1["Tiếp nhận phong bì nguyên trạng"]
        V2["Không mở phong bì"]
        V3["Ghi metadata ngoài bì: nơi gửi, người nhận, ngày nhận, mức mật"]
        V4["Ghi sổ tiếp nhận cấp 1 dạng hồ sơ mật"]
        V5{"Bì ghi người nhận trực tiếp?"}
        V6["Chuyển nguyên phong bì cho người nhận"]
        V7["Chuyển nguyên phong bì cho lãnh đạo đơn vị"]
    end

    subgraph "Lãnh đạo đơn vị / Người nhận được phép"
        L1["Mở/xử lý theo thẩm quyền bảo mật"]
        L2["Đưa chỉ đạo hoặc chuyển phòng ban theo kênh bảo mật"]
    end

    subgraph "Phòng ban được giao"
        P1["Tiếp nhận bản giấy mật"]
        P2["Ghi nhận sổ cấp 2 nếu được phép"]
        P3["Xử lý và báo cáo theo quy định bảo mật"]
    end

    End(["Lưu dấu vết chuyển giao, không lưu nội dung mật trái thẩm quyền"])

    Start --> V1 --> V2 --> V3 --> V4 --> V5
    V5 -- "Có" --> V6 --> L1
    V5 -- "Không" --> V7 --> L1
    L1 --> L2 --> P1 --> P2 --> P3 --> End
```

### 4.3. Bảng trách nhiệm theo đối tượng cho công văn đến

| Đối tượng | Việc phải làm | Dữ liệu tạo/cập nhật | Trạng thái liên quan |
| --- | --- | --- | --- |
| Văn thư đơn vị | Nhận văn bản, upload file, chạy OCR, đối soát metadata, ghi sổ cấp 1, chuyển lãnh đạo. | `fileUrl`, `ocrFields`, `ocrConfidence`, `bookEntryNo`, metadata văn bản. | `MOI_TIEP_NHAN`, `CHO_NHAP_CHI_TIET`, `CHO_OCR`, `DA_OCR`, `CHO_DUYET_LD` |
| OCR AI | Bóc tách nội dung và gợi ý metadata. | Text OCR, metadata gợi ý, độ chính xác. | `CHO_OCR` -> `DA_OCR` |
| Lãnh đạo đơn vị | Duyệt hướng xử lý, nhập ý kiến chỉ đạo, chọn phòng ban hoặc từ chối. | `assignedDept`, `ldNote`, workflow step lãnh đạo. | `CHO_DUYET_LD` -> `DA_CHUYEN_XU_LY` hoặc `TU_CHOI` |
| Văn thư phòng ban | Nhận công văn về phòng, ghi sổ cấp 2, phân công cán bộ hoặc chuyển trưởng phòng. | `deptBookEntryNo`, `assignedStaff`, ghi chú xử lý. | `DA_CHUYEN_XU_LY` -> `DANG_XU_LY` |
| Trưởng phòng | Tiếp nhận, phân công chuyên viên, theo dõi, đánh dấu hoàn tất. | `assignedStaff`, ghi chú phân công, kết quả hoàn tất. | `DA_CHUYEN_XU_LY`, `DANG_XU_LY`, `HOAN_TAT` |
| Chuyên viên | Nhận nhiệm vụ, xử lý, cập nhật tiến độ/kết quả. | Trạng thái task, kết quả xử lý, báo cáo. | Task riêng: `cho_nhan`, `dang_xu_ly`, `hoan_thanh` |
| Hệ thống | Lưu lịch sử workflow, phục vụ tra cứu và báo cáo. | `workflow[]`, audit trail, dữ liệu tìm kiếm. | Mọi trạng thái |

---

## 5. Workflow công văn đi chi tiết

### 5.1. Công văn đi điện tử có ký số

Workflow này tương ứng với các màn:

- Chuyên viên: `/cv/draft`
- Trưởng phòng: `/tp/approve-outgoing`
- Lãnh đạo đơn vị: `/ld/approve`, `/ld/sign`
- Văn thư đơn vị: `/vtdv/outgoing`

```mermaid
flowchart TB
    Start(["Nhu cầu ban hành công văn đi"])

    subgraph "Chuyên viên"
        CV1["Soạn văn bản mới"]
        CV2["Nhập metadata: tiêu đề, loại, ngày, nơi nhận"]
        CV3["Nhập nội dung chính"]
        CV4["Xem trước văn bản"]
        CV5{"Lưu nháp hay trình duyệt?"}
        CV6["Lưu nháp"]
        CV7["Trình trưởng phòng"]
        CV8["Nhận yêu cầu chỉnh sửa"]
        CV9["Tạo version mới và trình lại"]
    end

    subgraph "Trưởng phòng"
        TP1["Mở danh sách chờ duyệt cấp phòng"]
        TP2["Xem nội dung, metadata, tóm tắt"]
        TP3["Nhập ý kiến trưởng phòng"]
        TP4{"Phê duyệt cấp phòng?"}
        TP5["Trả lại chuyên viên chỉnh sửa"]
        TP6["Duyệt và trình lãnh đạo đơn vị"]
    end

    subgraph "Lãnh đạo đơn vị"
        LD1["Mở công văn chờ duyệt đơn vị"]
        LD2["Xem ý kiến trưởng phòng và lịch sử"]
        LD3["Nhập ý kiến lãnh đạo"]
        LD4{"Phê duyệt?"}
        LD5["Trả lại dự thảo"]
        LD6{"Chọn phương thức phát hành"}
        LD7["Duyệt và chuyển sang ký số"]
    end

    subgraph "Ký số / Ký mô phỏng"
        K1["Mở màn ký số với đúng văn bản vừa duyệt"]
        K2["Chọn ký mô phỏng hoặc ký số pháp lý"]
        K3["Đặt vị trí chữ ký trên PDF"]
        K4["Xác thực USB Token nếu ký số pháp lý"]
        K5["Xác nhận ký"]
        K6["Sinh file đã ký"]
    end

    subgraph "Văn thư đơn vị"
        VT1["Nhận văn bản đã ký"]
        VT2["Phát hành văn bản"]
        VT3["Ghi sổ công văn đi cấp 1"]
        VT4["Gửi đến đơn vị nhận"]
        VT5["Lưu trữ hồ sơ phát hành"]
    end

    End(["Công văn đi đã gửi và lưu trữ"])

    Start --> CV1 --> CV2 --> CV3 --> CV4 --> CV5
    CV5 -- "Lưu nháp" --> CV6
    CV6 --> CV1
    CV5 -- "Trình duyệt" --> CV7 --> TP1
    TP1 --> TP2 --> TP3 --> TP4
    TP4 -- "Không duyệt" --> TP5 --> CV8 --> CV9 --> TP1
    TP4 -- "Duyệt" --> TP6 --> LD1
    LD1 --> LD2 --> LD3 --> LD4
    LD4 -- "Không duyệt" --> LD5 --> CV8
    LD4 -- "Duyệt" --> LD6
    LD6 -- "Điện tử" --> LD7 --> K1 --> K2 --> K3 --> K4 --> K5 --> K6
    K6 --> VT1 --> VT2 --> VT3 --> VT4 --> VT5 --> End
```

### 5.2. Công văn đi bản giấy

Nhánh bản giấy dùng khi lãnh đạo chọn `Duyệt -> Phát hành giấy`. Khi đó trạng thái chuyển sang `CHO_PHAT_HANH_GIAY`; văn thư đơn vị hoàn thiện bản giấy, đóng dấu, scan lưu chiểu rồi phát hành.

```mermaid
flowchart TB
    Start(["Dự thảo đã qua trưởng phòng"])

    subgraph "Lãnh đạo đơn vị"
        L1["Xem công văn chờ duyệt đơn vị"]
        L2["Nhập ý kiến lãnh đạo"]
        L3{"Phê duyệt?"}
        L4["Trả lại chỉnh sửa"]
        L5["Duyệt phát hành bản giấy"]
    end

    subgraph "Văn thư đơn vị"
        V1["Nhận yêu cầu phát hành giấy"]
        V2["In/hoàn thiện thể thức văn bản"]
        V3["Trình ký tay nếu quy trình yêu cầu"]
        V4["Đóng dấu"]
        V5["Scan bản cuối cùng để lưu chiểu"]
        V6["Phát hành chính thức"]
        V7["Ghi sổ công văn đi cấp 1"]
        V8["Gửi bưu chính/trực tiếp/email theo quy định"]
        V9["Lưu trữ hồ sơ"]
    end

    End(["Công văn giấy đã phát hành và lưu trữ"])

    Start --> L1 --> L2 --> L3
    L3 -- "Không duyệt" --> L4
    L3 -- "Duyệt bản giấy" --> L5 --> V1 --> V2 --> V3 --> V4 --> V5 --> V6 --> V7 --> V8 --> V9 --> End
```

### 5.3. Bảng trách nhiệm theo đối tượng cho công văn đi

| Đối tượng | Việc phải làm | Dữ liệu tạo/cập nhật | Trạng thái liên quan |
| --- | --- | --- | --- |
| Chuyên viên | Soạn văn bản, nhập metadata, xem trước, lưu nháp, trình duyệt, sửa theo phản hồi. | Nội dung dự thảo, version, nơi nhận, loại văn bản, ghi chú. | `DU_THAO`, `CHO_DUYET_PHONG` |
| Trưởng phòng | Kiểm tra nội dung, nhập ý kiến, duyệt cấp phòng hoặc trả lại. | `tpNote`, workflow step duyệt/trả lại. | `CHO_DUYET_PHONG` -> `CHO_DUYET_DON_VI` hoặc `DU_THAO` |
| Lãnh đạo đơn vị | Duyệt cấp đơn vị, chọn ký số điện tử hoặc phát hành giấy, trả lại nếu cần. | `ldNote`, `signMethod`, workflow step lãnh đạo. | `CHO_DUYET_DON_VI` -> `CHO_KY_SO`, `CHO_PHAT_HANH_GIAY` hoặc `DU_THAO` |
| Ký số/Ký mô phỏng | Đặt chữ ký, xác thực chứng thư số, xác nhận ký, sinh file đã ký. | Chữ ký, vị trí chữ ký, file PDF đã ký, thông tin chứng thư. | `CHO_KY_SO` -> `DA_KY_SO` |
| Văn thư đơn vị | Phát hành, ghi sổ công văn đi, gửi văn bản, lưu trữ. | Số phát hành, ghi chú phát hành, thông tin gửi, hồ sơ lưu. | `DA_KY_SO`/`CHO_PHAT_HANH_GIAY` -> `DA_PHAT_HANH` -> `DA_GUI` -> `LUU_TRU` |
| Admin | Duy trì tài khoản, vai trò, chứng thư số, OCR, nhật ký. | Dữ liệu nền và audit. | Không trực tiếp đổi trạng thái công văn nghiệp vụ. |

---

## 6. State machine tóm tắt

### 6.1. Công văn đến

```mermaid
stateDiagram-v2
    [*] --> MOI_TIEP_NHAN
    MOI_TIEP_NHAN --> CHO_NHAP_CHI_TIET: "Văn thư tiếp nhận"
    CHO_NHAP_CHI_TIET --> CHO_OCR: "Gửi OCR"
    CHO_OCR --> DA_OCR: "OCR hoàn tất"
    DA_OCR --> CHO_DUYET_LD: "Ghi sổ cấp 1"
    CHO_DUYET_LD --> DA_CHUYEN_XU_LY: "Lãnh đạo chuyển phòng"
    CHO_DUYET_LD --> TU_CHOI: "Lãnh đạo từ chối"
    DA_CHUYEN_XU_LY --> DANG_XU_LY: "Phòng ban/Trưởng phòng nhận xử lý"
    DANG_XU_LY --> HOAN_TAT: "Hoàn tất xử lý"
    HOAN_TAT --> LUU_TRU: "Lưu trữ hồ sơ"
    TU_CHOI --> LUU_TRU: "Lưu hồ sơ từ chối"
    LUU_TRU --> [*]
```

### 6.2. Công văn đi

```mermaid
stateDiagram-v2
    [*] --> DU_THAO
    DU_THAO --> CHO_DUYET_PHONG: "Chuyên viên trình duyệt"
    CHO_DUYET_PHONG --> DU_THAO: "Trưởng phòng trả lại"
    CHO_DUYET_PHONG --> CHO_DUYET_DON_VI: "Trưởng phòng duyệt"
    CHO_DUYET_DON_VI --> DU_THAO: "Lãnh đạo trả lại"
    CHO_DUYET_DON_VI --> CHO_KY_SO: "Lãnh đạo chọn điện tử"
    CHO_DUYET_DON_VI --> CHO_PHAT_HANH_GIAY: "Lãnh đạo chọn bản giấy"
    CHO_KY_SO --> DA_KY_SO: "Ký số/ký mô phỏng hoàn tất"
    DA_KY_SO --> DA_PHAT_HANH: "Văn thư phát hành"
    CHO_PHAT_HANH_GIAY --> DA_PHAT_HANH: "Văn thư phát hành giấy"
    DA_PHAT_HANH --> DA_GUI: "Gửi đi"
    DA_GUI --> LUU_TRU: "Lưu trữ"
    LUU_TRU --> [*]
```

---

## 7. Quy tắc pháp lý và kiểm soát cần thể hiện trong hệ thống

1. Công văn gốc do đơn vị khác phát hành không được sửa, ký lại hoặc ghi đè.
2. OCR chỉ là công cụ hỗ trợ bóc tách; văn thư phải đối soát metadata với bản gốc trước khi ghi sổ.
3. Ý kiến chỉ đạo của lãnh đạo đối với công văn đến là bản ghi nghiệp vụ riêng trong workflow, không phải chữ ký lại lên công văn gốc.
4. Với công văn mật/tối mật/tuyệt mật dạng giấy, văn thư chỉ ghi thông tin ngoài bì và chuyển nguyên trạng theo thẩm quyền.
5. Ký số pháp lý chỉ áp dụng cho văn bản đi do đơn vị phát hành hoặc bản PDF cuối cùng thuộc thẩm quyền phát hành.
6. Mọi thao tác phê duyệt, trả lại, ký, phát hành, gửi, lưu trữ phải ghi vào `workflow[]` hoặc audit log để tra cứu trách nhiệm.
7. Sổ công văn cấp 1 thuộc văn thư đơn vị; sổ cấp 2 thuộc phòng ban. Hai sổ không thay thế nhau.
8. Khi văn bản bị trả lại, người soạn phải chỉnh sửa tạo version mới trước khi trình lại.
9. Màn ký số hiện đang mô phỏng thao tác ký trên UI; khi nối backend cần cập nhật trạng thái nghiệp vụ từ `CHO_KY_SO` sang `DA_KY_SO` sau khi file ký hợp lệ được sinh ra.

---

## 8. Mapping nhanh theo màn hình

| Màn hình | Đối tượng | Workflow liên quan |
| --- | --- | --- |
| `/vtdv/receive` | Văn thư đơn vị | Tải lên -> OCR -> đối soát metadata -> ghi sổ tiếp nhận. |
| `/vtdv/incoming` | Văn thư đơn vị | Quản lý công văn đến, gửi OCR, ghi sổ cấp 1, chuyển lãnh đạo. |
| `/ld/approve` | Lãnh đạo đơn vị | Duyệt công văn đến, duyệt công văn đi, chọn ký số hoặc giấy. |
| `/vtpb/incoming` | Văn thư phòng ban | Ghi sổ cấp 2, phân công cán bộ hoặc chuyển trưởng phòng. |
| `/tp/approve-incoming` | Trưởng phòng | Nhận công văn phòng, phân công, hoàn tất. |
| `/cv/tasks` | Chuyên viên | Nhận nhiệm vụ, cập nhật tiến độ/kết quả. |
| `/cv/draft` | Chuyên viên | Soạn công văn đi, lưu nháp, trình trưởng phòng. |
| `/tp/approve-outgoing` | Trưởng phòng | Duyệt công văn đi cấp phòng, trả lại hoặc trình lãnh đạo. |
| `/ld/sign` | Lãnh đạo đơn vị/Trưởng phòng theo route dùng chung | Đặt chữ ký, ký mô phỏng/ký số pháp lý. |
| `/vtdv/outgoing` | Văn thư đơn vị | Phát hành, ghi sổ gửi đi, lưu trữ. |
| `/search`, `/{role}/search` | Tất cả vai trò được cấp quyền | Tra cứu metadata, mở chi tiết văn bản, xem lịch sử. |
