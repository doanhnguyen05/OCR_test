export interface DepartmentMember {
  id: string;
  name: string;
  position: string;
  role: string;
  email: string;
  phone: string;
  status: "active" | "inactive";
}

export interface PublishedDepartmentDocument {
  id: string;
  documentNo: string;
  title: string;
  type: "Công văn" | "Quyết định" | "Kế hoạch" | "Báo cáo" | "Thông báo";
  issuedDate: string;
  signer: string;
  field: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  type: "Chuyên môn" | "Hành chính" | "Tham mưu" | "Hỗ trợ";
  active: boolean;
  establishedDate: string;
  description: string;
  functions: string[];
  email: string;
  phone: string;
  extension: string;
  address: string;
  headId: string;
  deputyIds: string[];
  members: DepartmentMember[];
  statistics: {
    incomingProcessed: number;
    outgoingIssued: number;
    activeTasks: number;
    onTimeRate: number;
  };
  publishedDocuments: PublishedDepartmentDocument[];
}

export const DEPARTMENTS: Department[] = [
  {
    id: "cntt",
    name: "Phòng Công nghệ thông tin",
    code: "CNTT",
    type: "Chuyên môn",
    active: true,
    establishedDate: "15/03/2018",
    description:
      "Tham mưu, tổ chức triển khai hạ tầng số, an toàn thông tin, dữ liệu dùng chung và các hệ thống thông tin phục vụ quản lý nhà nước của đơn vị.",
    functions: [
      "Quản trị hạ tầng kỹ thuật và các hệ thống thông tin nội bộ",
      "Tham mưu kế hoạch chuyển đổi số, dữ liệu số và an toàn thông tin",
      "Hướng dẫn, hỗ trợ kỹ thuật cho các phòng ban trực thuộc",
    ],
    email: "cntt@stttt.gov.vn",
    phone: "024 3765 8811",
    extension: "101",
    address: "Tầng 3, khu A",
    headId: "cntt-01",
    deputyIds: ["cntt-02"],
    members: [
      { id: "cntt-01", name: "Lê Văn C", position: "Trưởng phòng CNTT", role: "Trưởng phòng", email: "lvanc@stttt.gov.vn", phone: "0945 678 901", status: "active" },
      { id: "cntt-02", name: "Nguyễn Minh Khôi", position: "Phó Trưởng phòng", role: "Phó Trưởng phòng", email: "nmkhoi@stttt.gov.vn", phone: "0918 240 316", status: "active" },
      { id: "cntt-03", name: "Nguyễn Thị C", position: "Văn thư phòng ban", role: "Văn thư phòng ban", email: "nthic@stttt.gov.vn", phone: "0934 567 890", status: "active" },
      { id: "cntt-04", name: "Phạm Thị D", position: "Chuyên viên CNTT", role: "Chuyên viên", email: "pthid@stttt.gov.vn", phone: "0967 890 123", status: "active" },
      { id: "cntt-05", name: "Đỗ Hải Nam", position: "Chuyên viên an toàn thông tin", role: "Chuyên viên", email: "dhnam@stttt.gov.vn", phone: "0906 315 826", status: "active" },
      { id: "cntt-06", name: "Võ Thanh Bình", position: "Chuyên viên hạ tầng số", role: "Chuyên viên", email: "vtbinh@stttt.gov.vn", phone: "0982 450 611", status: "active" },
    ],
    statistics: { incomingProcessed: 126, outgoingIssued: 18, activeTasks: 9, onTimeRate: 96 },
    publishedDocuments: [
      { id: "pub-cntt-01", documentNo: "125/CV-STTTT", title: "Hướng dẫn chuẩn hóa dữ liệu dùng chung năm 2026", type: "Công văn", issuedDate: "30/07/2026", signer: "Nguyễn Văn A", field: "Chuyển đổi số" },
      { id: "pub-cntt-02", documentNo: "78/QĐ-STTTT", title: "Ban hành quy chế bảo đảm an toàn hệ thống thông tin", type: "Quyết định", issuedDate: "18/07/2026", signer: "Nguyễn Văn A", field: "An toàn thông tin" },
      { id: "pub-cntt-03", documentNo: "42/KH-STTTT", title: "Kế hoạch diễn tập ứng cứu sự cố an toàn thông tin", type: "Kế hoạch", issuedDate: "02/07/2026", signer: "Nguyễn Văn A", field: "An toàn thông tin" },
    ],
  },
  {
    id: "vtlt",
    name: "Phòng Văn thư - Lưu trữ",
    code: "VTLT",
    type: "Hành chính",
    active: true,
    establishedDate: "01/01/2015",
    description:
      "Tổ chức tiếp nhận, đăng ký, phát hành và lưu trữ văn bản; quản lý con dấu, sổ văn bản và hướng dẫn nghiệp vụ văn thư trong toàn đơn vị.",
    functions: [
      "Tiếp nhận, cấp số và đăng ký văn bản đến, văn bản đi cấp đơn vị",
      "Quản lý con dấu, chứng thư số của cơ quan và hồ sơ lưu trữ",
      "Kiểm tra thể thức, kỹ thuật trình bày trước khi phát hành",
    ],
    email: "vanthu@stttt.gov.vn",
    phone: "024 3765 8812",
    extension: "102",
    address: "Tầng 1, khu A",
    headId: "vtlt-01",
    deputyIds: ["vtlt-02"],
    members: [
      { id: "vtlt-01", name: "Trần Thị Mai", position: "Trưởng phòng Văn thư - Lưu trữ", role: "Trưởng phòng", email: "ttmai@stttt.gov.vn", phone: "0912 708 315", status: "active" },
      { id: "vtlt-02", name: "Phan Văn Hùng", position: "Phó Trưởng phòng", role: "Phó Trưởng phòng", email: "pvhung@stttt.gov.vn", phone: "0936 110 824", status: "active" },
      { id: "vtlt-03", name: "Trần Thị B", position: "Văn thư đơn vị", role: "Văn thư đơn vị", email: "tthib@stttt.gov.vn", phone: "0923 456 789", status: "active" },
      { id: "vtlt-04", name: "Hoàng Thu Hà", position: "Chuyên viên lưu trữ", role: "Chuyên viên", email: "htha@stttt.gov.vn", phone: "0971 284 605", status: "active" },
      { id: "vtlt-05", name: "Bùi Quốc Anh", position: "Chuyên viên văn thư", role: "Chuyên viên", email: "bqanh@stttt.gov.vn", phone: "0902 778 451", status: "active" },
    ],
    statistics: { incomingProcessed: 842, outgoingIssued: 386, activeTasks: 14, onTimeRate: 99 },
    publishedDocuments: [
      { id: "pub-vtlt-01", documentNo: "32/TB-STTTT", title: "Thông báo lịch giao nộp hồ sơ vào lưu trữ cơ quan", type: "Thông báo", issuedDate: "25/07/2026", signer: "Nguyễn Văn A", field: "Văn thư lưu trữ" },
      { id: "pub-vtlt-02", documentNo: "65/QĐ-STTTT", title: "Ban hành danh mục hồ sơ cơ quan năm 2026", type: "Quyết định", issuedDate: "12/06/2026", signer: "Nguyễn Văn A", field: "Văn thư lưu trữ" },
    ],
  },
  {
    id: "khtc",
    name: "Phòng Kế hoạch - Tài chính",
    code: "KHTC",
    type: "Tham mưu",
    active: true,
    establishedDate: "01/01/2015",
    description:
      "Tham mưu xây dựng kế hoạch công tác, dự toán ngân sách, quản lý tài chính và theo dõi tiến độ các chương trình, dự án của đơn vị.",
    functions: [
      "Lập, phân bổ và theo dõi dự toán ngân sách hằng năm",
      "Tổng hợp kế hoạch công tác và báo cáo tiến độ thực hiện",
      "Thẩm định hồ sơ tài chính, mua sắm và thanh quyết toán",
    ],
    email: "khtc@stttt.gov.vn",
    phone: "024 3765 8813",
    extension: "103",
    address: "Tầng 2, khu B",
    headId: "khtc-01",
    deputyIds: ["khtc-02"],
    members: [
      { id: "khtc-01", name: "Lê Văn Chiến", position: "Trưởng phòng Kế hoạch - Tài chính", role: "Trưởng phòng", email: "lvchien@stttt.gov.vn", phone: "0913 427 880", status: "active" },
      { id: "khtc-02", name: "Ngô Thu Trang", position: "Phó Trưởng phòng", role: "Phó Trưởng phòng", email: "nttrang@stttt.gov.vn", phone: "0968 214 530", status: "active" },
      { id: "khtc-03", name: "Hoàng Thị Bình", position: "Văn thư phòng ban", role: "Văn thư phòng ban", email: "htbinh@stttt.gov.vn", phone: "0973 218 409", status: "active" },
      { id: "khtc-04", name: "Vũ Minh Đức", position: "Chuyên viên kế hoạch", role: "Chuyên viên", email: "vmduc@stttt.gov.vn", phone: "0904 715 269", status: "active" },
      { id: "khtc-05", name: "Trịnh Lan Anh", position: "Chuyên viên tài chính", role: "Chuyên viên", email: "tlanh@stttt.gov.vn", phone: "0986 401 752", status: "active" },
    ],
    statistics: { incomingProcessed: 98, outgoingIssued: 24, activeTasks: 6, onTimeRate: 94 },
    publishedDocuments: [
      { id: "pub-khtc-01", documentNo: "51/KH-STTTT", title: "Kế hoạch thực hiện nhiệm vụ và dự toán ngân sách năm 2027", type: "Kế hoạch", issuedDate: "28/07/2026", signer: "Nguyễn Văn A", field: "Kế hoạch - tài chính" },
      { id: "pub-khtc-02", documentNo: "93/BC-STTTT", title: "Báo cáo tình hình giải ngân 6 tháng đầu năm 2026", type: "Báo cáo", issuedDate: "10/07/2026", signer: "Nguyễn Văn A", field: "Kế hoạch - tài chính" },
      { id: "pub-khtc-03", documentNo: "44/QĐ-STTTT", title: "Phê duyệt dự toán mua sắm thiết bị chuyên dùng", type: "Quyết định", issuedDate: "19/05/2026", signer: "Nguyễn Văn A", field: "Tài chính" },
    ],
  },
  {
    id: "tccb",
    name: "Phòng Tổ chức cán bộ",
    code: "TCCB",
    type: "Tham mưu",
    active: true,
    establishedDate: "01/01/2015",
    description:
      "Tham mưu công tác tổ chức bộ máy, vị trí việc làm, quản lý công chức, viên chức, thi đua khen thưởng và đào tạo bồi dưỡng.",
    functions: [
      "Quản lý hồ sơ công chức, viên chức và vị trí việc làm",
      "Tham mưu công tác bổ nhiệm, điều động và đánh giá nhân sự",
      "Tổ chức thi đua, khen thưởng và đào tạo bồi dưỡng",
    ],
    email: "tccb@stttt.gov.vn",
    phone: "024 3765 8814",
    extension: "104",
    address: "Tầng 2, khu A",
    headId: "tccb-01",
    deputyIds: ["tccb-02"],
    members: [
      { id: "tccb-01", name: "Phạm Thị Hoa", position: "Trưởng phòng Tổ chức cán bộ", role: "Trưởng phòng", email: "pthoa@stttt.gov.vn", phone: "0914 301 822", status: "active" },
      { id: "tccb-02", name: "Đinh Ngọc Tuấn", position: "Phó Trưởng phòng", role: "Phó Trưởng phòng", email: "dntuan@stttt.gov.vn", phone: "0966 801 237", status: "active" },
      { id: "tccb-03", name: "Mai Hồng Nhung", position: "Chuyên viên tổ chức", role: "Chuyên viên", email: "mhnhung@stttt.gov.vn", phone: "0983 507 149", status: "active" },
      { id: "tccb-04", name: "Đặng Quốc Bảo", position: "Chuyên viên thi đua", role: "Chuyên viên", email: "dqbao@stttt.gov.vn", phone: "0908 265 719", status: "active" },
    ],
    statistics: { incomingProcessed: 74, outgoingIssued: 15, activeTasks: 4, onTimeRate: 97 },
    publishedDocuments: [
      { id: "pub-tccb-01", documentNo: "89/QĐ-STTTT", title: "Công nhận danh hiệu thi đua đợt I năm 2026", type: "Quyết định", issuedDate: "29/07/2026", signer: "Nguyễn Văn A", field: "Thi đua khen thưởng" },
      { id: "pub-tccb-02", documentNo: "47/KH-STTTT", title: "Kế hoạch đào tạo, bồi dưỡng công chức năm 2027", type: "Kế hoạch", issuedDate: "15/07/2026", signer: "Nguyễn Văn A", field: "Đào tạo" },
    ],
  },
  {
    id: "hcth",
    name: "Phòng Hành chính - Tổng hợp",
    code: "HCTH",
    type: "Hành chính",
    active: true,
    establishedDate: "01/01/2015",
    description:
      "Bảo đảm điều kiện hành chính, cơ sở vật chất; tổng hợp chương trình công tác và phục vụ hoạt động chỉ đạo, điều hành của lãnh đạo đơn vị.",
    functions: [
      "Tổng hợp chương trình, lịch công tác và thông báo kết luận",
      "Quản lý tài sản, cơ sở vật chất và công tác hậu cần",
      "Phối hợp tổ chức hội nghị, cuộc họp và công tác lễ tân",
    ],
    email: "hcth@stttt.gov.vn",
    phone: "024 3765 8815",
    extension: "105",
    address: "Tầng 1, khu B",
    headId: "hcth-01",
    deputyIds: ["hcth-02"],
    members: [
      { id: "hcth-01", name: "Đỗ Minh Anh", position: "Trưởng phòng Hành chính - Tổng hợp", role: "Trưởng phòng", email: "dmanh@stttt.gov.vn", phone: "0917 263 550", status: "active" },
      { id: "hcth-02", name: "Trần Quốc Việt", position: "Phó Trưởng phòng", role: "Phó Trưởng phòng", email: "tqviet@stttt.gov.vn", phone: "0977 412 830", status: "active" },
      { id: "hcth-03", name: "Lương Thanh Tâm", position: "Chuyên viên tổng hợp", role: "Chuyên viên", email: "lttam@stttt.gov.vn", phone: "0905 628 173", status: "active" },
      { id: "hcth-04", name: "Nguyễn Hữu Phúc", position: "Chuyên viên hành chính", role: "Chuyên viên", email: "nhphuc@stttt.gov.vn", phone: "0981 504 326", status: "active" },
      { id: "hcth-05", name: "Vũ Ngọc Linh", position: "Nhân viên phục vụ", role: "Nhân viên", email: "vnlinh@stttt.gov.vn", phone: "0938 710 492", status: "active" },
    ],
    statistics: { incomingProcessed: 111, outgoingIssued: 31, activeTasks: 7, onTimeRate: 95 },
    publishedDocuments: [
      { id: "pub-hcth-01", documentNo: "41/TB-STTTT", title: "Thông báo kết luận giao ban tháng 7 năm 2026", type: "Thông báo", issuedDate: "31/07/2026", signer: "Nguyễn Văn A", field: "Chỉ đạo điều hành" },
      { id: "pub-hcth-02", documentNo: "50/KH-STTTT", title: "Kế hoạch kiểm kê tài sản công năm 2026", type: "Kế hoạch", issuedDate: "24/07/2026", signer: "Nguyễn Văn A", field: "Quản lý tài sản" },
      { id: "pub-hcth-03", documentNo: "102/BC-STTTT", title: "Báo cáo công tác chỉ đạo điều hành tháng 7", type: "Báo cáo", issuedDate: "22/07/2026", signer: "Nguyễn Văn A", field: "Tổng hợp" },
    ],
  },
  {
    id: "ttkt",
    name: "Phòng Thanh tra - Kiểm tra",
    code: "TTKT",
    type: "Chuyên môn",
    active: false,
    establishedDate: "01/07/2019",
    description:
      "Thực hiện thanh tra, kiểm tra chuyên ngành; tiếp công dân, xử lý phản ánh kiến nghị và theo dõi việc thực hiện kết luận sau thanh tra.",
    functions: [
      "Xây dựng và tổ chức kế hoạch thanh tra, kiểm tra chuyên ngành",
      "Tiếp nhận, phân loại và xử lý phản ánh, kiến nghị",
      "Theo dõi, đôn đốc thực hiện kết luận thanh tra",
    ],
    email: "thanhtra@stttt.gov.vn",
    phone: "024 3765 8816",
    extension: "106",
    address: "Tầng 4, khu B",
    headId: "ttkt-01",
    deputyIds: [],
    members: [
      { id: "ttkt-01", name: "Trần Văn Bình", position: "Trưởng phòng Thanh tra - Kiểm tra", role: "Trưởng phòng", email: "tvbinh@stttt.gov.vn", phone: "0915 604 712", status: "inactive" },
      { id: "ttkt-02", name: "Nguyễn Hải Yến", position: "Thanh tra viên", role: "Chuyên viên", email: "nhyen@stttt.gov.vn", phone: "0963 780 241", status: "inactive" },
      { id: "ttkt-03", name: "Phùng Đức Long", position: "Chuyên viên", role: "Chuyên viên", email: "pdlong@stttt.gov.vn", phone: "0907 346 815", status: "inactive" },
    ],
    statistics: { incomingProcessed: 46, outgoingIssued: 9, activeTasks: 0, onTimeRate: 92 },
    publishedDocuments: [
      { id: "pub-ttkt-01", documentNo: "38/KH-STTTT", title: "Kế hoạch thanh tra chuyên ngành năm 2026", type: "Kế hoạch", issuedDate: "08/01/2026", signer: "Nguyễn Văn A", field: "Thanh tra" },
    ],
  },
];

export function getDepartmentHead(department: Department) {
  return department.members.find(member => member.id === department.headId);
}

export function normalizeDepartmentSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

const DEPARTMENT_STORAGE_KEY = "congvan-departments-v1";

export function loadDepartments(): Department[] {
  if (typeof window === "undefined") return DEPARTMENTS;
  try {
    const saved = window.localStorage.getItem(DEPARTMENT_STORAGE_KEY);
    if (!saved) return DEPARTMENTS;
    const parsed = JSON.parse(saved) as Department[];
    if (!Array.isArray(parsed) || parsed.some(item => !item?.id || !item?.name || !Array.isArray(item.members))) {
      return DEPARTMENTS;
    }
    return parsed;
  } catch {
    return DEPARTMENTS;
  }
}

export function persistDepartments(departments: Department[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEPARTMENT_STORAGE_KEY, JSON.stringify(departments));
}
