import { createContext, useContext, useState, ReactNode } from "react";

export type InboundStatus =
  | "MOI_TIEP_NHAN"
  | "CHO_NHAP_CHI_TIET"
  | "CHO_OCR"
  | "DA_OCR"
  | "CHO_DUYET_LD"
  | "DA_CHUYEN_XU_LY"
  | "DANG_XU_LY"
  | "HOAN_TAT"
  | "LUU_TRU"
  | "TU_CHOI";

export type OutboundStatus =
  | "DU_THAO"
  | "CHO_DUYET_PHONG"
  | "CHO_DUYET_DON_VI"
  | "CHO_KY_SO"
  | "CHO_PHAT_HANH_GIAY"
  | "DA_KY_SO"
  | "DA_PHAT_HANH"
  | "DA_GUI"
  | "LUU_TRU";

export const INBOUND_STATUS_LABELS: Record<InboundStatus, string> = {
  MOI_TIEP_NHAN: "Mới tiếp nhận",
  CHO_NHAP_CHI_TIET: "Chờ nhập chi tiết",
  CHO_OCR: "Chờ OCR",
  DA_OCR: "Đã OCR",
  CHO_DUYET_LD: "Chờ duyệt LD",
  DA_CHUYEN_XU_LY: "Đã chuyển xử lý",
  DANG_XU_LY: "Đang xử lý",
  HOAN_TAT: "Hoàn tất",
  LUU_TRU: "Lưu trữ",
  TU_CHOI: "Từ chối",
};

export const OUTBOUND_STATUS_LABELS: Record<OutboundStatus, string> = {
  DU_THAO: "Dự thảo",
  CHO_DUYET_PHONG: "Chờ duyệt phòng",
  CHO_DUYET_DON_VI: "Chờ duyệt đơn vị",
  CHO_KY_SO: "Chờ ký số",
  CHO_PHAT_HANH_GIAY: "Chờ phát hành giấy",
  DA_KY_SO: "Đã ký số",
  DA_PHAT_HANH: "Đã phát hành",
  DA_GUI: "Đã gửi",
  LUU_TRU: "Lưu trữ",
};

export const PRIORITY_LABELS: Record<string, string> = {
  khan: "Khẩn",
  quan_trong: "Quan trọng",
  thuong: "Thường",
};

export interface WorkflowStep {
  status: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface InboundDoc {
  id: string;
  refNo: string;
  title: string;
  from: string;
  date: string;
  type: string;
  priority: "khan" | "quan_trong" | "thuong";
  current_status: InboundStatus;
  workflow: WorkflowStep[];
  bookEntryNo?: string;
  deptBookEntryNo?: string;
  assignedDept?: string;
  assignedStaff?: string;
  ldNote?: string;
  ocrConfidence?: number;
  ocrFields?: Record<string, string>;
  fileUrl?: string;
}

export interface OutboundDoc {
  id: string;
  refNo: string;
  title: string;
  author: string;
  date: string;
  type: string;
  recipient: string;
  summary: string;
  current_status: OutboundStatus;
  workflow: WorkflowStep[];
  tpNote?: string;
  ldNote?: string;
  signMethod?: "electronic" | "paper";
}

interface DocumentContextType {
  inbound: InboundDoc[];
  outbound: OutboundDoc[];
  updateInboundStatus: (id: string, status: InboundStatus, step: WorkflowStep, extra?: Partial<InboundDoc>) => void;
  updateOutboundStatus: (id: string, status: OutboundStatus, step: WorkflowStep, extra?: Partial<OutboundDoc>) => void;
  addInbound: (doc: InboundDoc) => void;
  addOutbound: (doc: OutboundDoc) => void;
}

const DocumentContext = createContext<DocumentContextType | null>(null);

const SEED_INBOUND: InboundDoc[] = [
  {
    id: "ib1", refNo: "ĐT-2024/152", title: "Hướng dẫn triển khai phần mềm QLVB", from: "Bộ TT&TT",
    date: "10/06/2024", type: "Công văn", priority: "khan", current_status: "CHO_DUYET_LD",
    bookEntryNo: "VT/2024/148",
    workflow: [
      { status: "MOI_TIEP_NHAN", actor: "Hệ thống", timestamp: "10/06 08:00" },
      { status: "CHO_OCR", actor: "VTDV", timestamp: "10/06 08:10" },
      { status: "DA_OCR", actor: "AI OCR", timestamp: "10/06 08:12", note: "Độ chính xác 94%" },
      { status: "CHO_DUYET_LD", actor: "VTDV", timestamp: "10/06 08:30", note: "Ghi sổ VT/2024/148" },
    ],
  },
  {
    id: "ib2", refNo: "ĐT-2024/151", title: "Thông báo lịch họp tháng 6/2024", from: "VP UBND Tỉnh",
    date: "09/06/2024", type: "Thông báo", priority: "thuong", current_status: "MOI_TIEP_NHAN",
    workflow: [{ status: "MOI_TIEP_NHAN", actor: "Hệ thống", timestamp: "09/06 14:00" }],
  },
  {
    id: "ib3", refNo: "ĐT-2024/148", title: "Kết quả khảo sát chuyển đổi số Q2", from: "Sở Nội vụ",
    date: "07/06/2024", type: "Báo cáo", priority: "quan_trong", current_status: "DA_CHUYEN_XU_LY",
    bookEntryNo: "VT/2024/145", assignedDept: "Phòng CNTT",
    workflow: [
      { status: "MOI_TIEP_NHAN", actor: "Hệ thống", timestamp: "07/06 09:00" },
      { status: "CHO_DUYET_LD", actor: "VTDV", timestamp: "07/06 09:30" },
      { status: "DA_CHUYEN_XU_LY", actor: "Lãnh đạo", timestamp: "07/06 10:00", note: "Chuyển phòng CNTT xử lý" },
    ],
  },
  {
    id: "ib4", refNo: "ĐT-2024/140", title: "Quyết định phê duyệt kế hoạch CNTT 2024", from: "UBND Tỉnh",
    date: "01/06/2024", type: "Quyết định", priority: "quan_trong", current_status: "HOAN_TAT",
    bookEntryNo: "VT/2024/138", deptBookEntryNo: "PB/2024/022", assignedDept: "Phòng CNTT", assignedStaff: "Lê V. Chiến",
    workflow: [
      { status: "MOI_TIEP_NHAN", actor: "Hệ thống", timestamp: "01/06 08:00" },
      { status: "HOAN_TAT", actor: "Trưởng phòng", timestamp: "05/06 17:00", note: "Đã xử lý và báo cáo kết quả" },
    ],
  },
];

const SEED_OUTBOUND: OutboundDoc[] = [
  {
    id: "ob1", refNo: "CV-2024/061", title: "Báo cáo kết quả triển khai chuyển đổi số Q2/2024",
    author: "Nguyễn T. Cường", date: "10/06/2024", type: "Báo cáo", recipient: "UBND Tỉnh",
    summary: "Báo cáo tổng hợp kết quả thực hiện kế hoạch chuyển đổi số 6 tháng đầu năm 2024.",
    current_status: "DU_THAO",
    workflow: [{ status: "DU_THAO", actor: "Nguyễn T. Cường", timestamp: "10/06 09:00" }],
  },
  {
    id: "ob2", refNo: "TB-2024/015", title: "Thông báo lịch tập huấn sử dụng phần mềm QLVB",
    author: "Lê V. Chiến", date: "09/06/2024", type: "Thông báo", recipient: "Toàn thể CBNV",
    summary: "Thông báo về lịch tổ chức tập huấn sử dụng phần mềm QLVB điện tử mới, dự kiến 15/06/2024.",
    current_status: "CHO_DUYET_PHONG",
    workflow: [
      { status: "DU_THAO", actor: "Lê V. Chiến", timestamp: "09/06 10:00" },
      { status: "CHO_DUYET_PHONG", actor: "Lê V. Chiến", timestamp: "09/06 14:00", note: "Trình trưởng phòng duyệt" },
    ],
  },
  {
    id: "ob3", refNo: "CV-2024/058", title: "Đề nghị phê duyệt đầu tư hạ tầng CNTT 2024",
    author: "Trần T. Mai", date: "07/06/2024", type: "Công văn", recipient: "UBND Tỉnh",
    summary: "Đề nghị UBND Tỉnh phê duyệt dự án đầu tư nâng cấp hạ tầng CNTT cho đơn vị năm 2024.",
    current_status: "CHO_DUYET_DON_VI",
    workflow: [
      { status: "DU_THAO", actor: "Trần T. Mai", timestamp: "07/06 08:00" },
      { status: "CHO_DUYET_PHONG", actor: "Trần T. Mai", timestamp: "07/06 09:00" },
      { status: "CHO_DUYET_DON_VI", actor: "Trưởng phòng", timestamp: "07/06 11:00", note: "Đã duyệt ở cấp phòng" },
    ],
  },
  {
    id: "ob4", refNo: "QD-2024/012", title: "Quyết định thành lập Tổ CNTT chuyển đổi số",
    author: "Ban Giám đốc", date: "05/06/2024", type: "Quyết định", recipient: "Nội bộ",
    summary: "Quyết định thành lập Tổ công tác CNTT phục vụ chuyển đổi số đơn vị năm 2024.",
    current_status: "DA_KY_SO",
    workflow: [
      { status: "DU_THAO", actor: "Văn phòng", timestamp: "04/06 08:00" },
      { status: "DA_KY_SO", actor: "Lãnh đạo", timestamp: "05/06 10:00", note: "Đã ký số điện tử" },
    ],
  },
];

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [inbound, setInbound] = useState<InboundDoc[]>(SEED_INBOUND);
  const [outbound, setOutbound] = useState<OutboundDoc[]>(SEED_OUTBOUND);

  const updateInboundStatus = (id: string, status: InboundStatus, step: WorkflowStep, extra?: Partial<InboundDoc>) => {
    setInbound(prev => prev.map(d => d.id === id
      ? { ...d, ...extra, current_status: status, workflow: [...d.workflow, step] }
      : d
    ));
  };

  const updateOutboundStatus = (id: string, status: OutboundStatus, step: WorkflowStep, extra?: Partial<OutboundDoc>) => {
    setOutbound(prev => prev.map(d => d.id === id
      ? { ...d, ...extra, current_status: status, workflow: [...d.workflow, step] }
      : d
    ));
  };

  const addInbound = (doc: InboundDoc) => setInbound(prev => [doc, ...prev]);
  const addOutbound = (doc: OutboundDoc) => setOutbound(prev => [doc, ...prev]);

  return (
    <DocumentContext.Provider value={{ inbound, outbound, updateInboundStatus, updateOutboundStatus, addInbound, addOutbound }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocuments() {
  const ctx = useContext(DocumentContext);
  if (!ctx) throw new Error("useDocuments must be used within DocumentProvider");
  return ctx;
}
