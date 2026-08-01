import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useNavigate, useSearchParams } from "react-router";
import {
  ArrowRight,
  CalendarDays,
  ChevronsDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  Download,
  FileDown,
  FileText,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  CONFIDENTIALITY_LABELS,
  INBOUND_STATUS_LABELS,
  OUTBOUND_STATUS_LABELS,
  PRIORITY_LABELS,
  useDocuments,
} from "../../context/DocumentContext";
import { ROLE_LABELS, useRole } from "../../context/RoleContext";
import type { Confidentiality, InboundDoc, OutboundDoc } from "../../context/DocumentContext";
import type { UserRole } from "../../context/RoleContext";
import { isSameDepartment } from "../../utils/departmentIdentity";

type Direction = "incoming" | "outgoing";
type Queue = "all" | "actionable" | "unregistered" | "registered" | "completed";

interface RegistryRow {
  id: string;
  direction: Direction;
  registryNo: string;
  levelOneNo: string;
  date: string;
  refNo: string;
  title: string;
  partner: string;
  type: string;
  department: string;
  priority: string;
  confidentiality: string;
  handler: string;
  signer: string;
  assignedSignerRole?: "tp" | "ld";
  assignedSignerId?: string;
  signingAuthority?: "direct" | "delegated";
  signingDelegationStatus?: "active" | "consumed" | "revoked";
  statusCode: string;
  status: string;
  note: string;
  levelOneRegistered: boolean;
  levelTwoRegistered: boolean;
}

interface RoleRegistryConfig {
  title: string;
  description: string;
  scope: string;
  incomingTab: string;
  outgoingTab: string;
  registryLabel: string;
  accent: string;
}

const ROLE_CONFIG: Record<UserRole, RoleRegistryConfig> = {
  admin: {
    title: "QUẢN LÝ & SỔ VĂN BẢN",
    description: "Một nơi theo dõi công văn đến, công văn đi và dữ liệu đăng ký toàn hệ thống",
    scope: "Toàn hệ thống",
    incomingTab: "Công văn đến",
    outgoingTab: "Công văn đi",
    registryLabel: "Số sổ",
    accent: "text-red-700 bg-red-50 border-red-200",
  },
  vtdv: {
    title: "QUẢN LÝ & SỔ VĂN BẢN CẤP 1",
    description: "Theo dõi xuyên suốt công văn đến, công văn đi và thực hiện nghiệp vụ cấp 1",
    scope: "Toàn đơn vị · Có quyền ghi sổ cấp 1",
    incomingTab: "Công văn đến",
    outgoingTab: "Công văn đi",
    registryLabel: "Số đến",
    accent: "text-green-700 bg-green-50 border-green-200",
  },
  vtpb: {
    title: "QUẢN LÝ & SỔ PHÒNG BAN · CẤP 2",
    description: "Theo dõi văn bản của phòng và sổ nghiệp vụ cấp 2 tham chiếu bản ghi cấp 1",
    scope: "Đúng phòng ban · Có quyền ghi sổ cấp 2",
    incomingTab: "Văn bản đến phòng",
    outgoingTab: "Văn bản đi của phòng",
    registryLabel: "Số sổ cấp 2",
    accent: "text-teal-700 bg-teal-50 border-teal-200",
  },
  tp: {
    title: "VĂN BẢN PHÒNG BAN",
    description: "Quản lý văn bản của phòng, chuyên viên được giao và tiến độ xử lý",
    scope: "Phạm vi phòng ban · Chỉ xem",
    incomingTab: "Văn bản đến phòng",
    outgoingTab: "Văn bản đi của phòng",
    registryLabel: "Số sổ",
    accent: "text-blue-700 bg-blue-50 border-blue-200",
  },
  ld: {
    title: "VĂN BẢN TOÀN ĐƠN VỊ",
    description: "Theo dõi tổng thể công văn đến, công văn đi và trạng thái phê duyệt",
    scope: "Toàn đơn vị · Chỉ xem",
    incomingTab: "Công văn đến",
    outgoingTab: "Công văn đi",
    registryLabel: "Số sổ",
    accent: "text-purple-700 bg-purple-50 border-purple-200",
  },
  cv: {
    title: "VĂN BẢN LIÊN QUAN ĐẾN TÔI",
    description: "Chỉ gồm văn bản được Trưởng phòng giao và văn bản do tôi soạn",
    scope: "Cá nhân · Không thực hiện ghi sổ",
    incomingTab: "Văn bản được giao",
    outgoingTab: "Văn bản tôi soạn",
    registryLabel: "Số sổ tham chiếu",
    accent: "text-orange-700 bg-orange-50 border-orange-200",
  },
};

const priorityClass: Record<string, string> = {
  khan: "bg-red-50 text-red-700 border-red-200",
  quan_trong: "bg-amber-50 text-amber-700 border-amber-200",
  thuong: "bg-gray-50 text-gray-600 border-gray-200",
};

const confidentialityClass: Record<string, string> = {
  thuong: "bg-blue-50 text-blue-700 border-blue-200",
  mat: "bg-rose-50 text-rose-700 border-rose-200",
  toi_mat: "bg-red-50 text-red-700 border-red-200",
  tuyet_mat: "bg-red-100 text-red-800 border-red-300",
};

function normalizeDate(value: string) {
  const parts = value.split("/");
  if (parts.length !== 3) return value;
  return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
}

function latestNote(document: InboundDoc | OutboundDoc) {
  return [...document.workflow].reverse().find(step => step.note)?.note || "—";
}

function isIncomingVisible(document: InboundDoc, role: UserRole, department: string, userName: string) {
  if (role === "admin" || role === "ld" || role === "vtdv") return true;
  if (role === "vtpb") return isSameDepartment(document.assignedDept, department);
  if (role === "tp") return isSameDepartment(document.assignedDept, department);
  return document.assignedStaff === userName;
}

function isOutgoingVisible(document: OutboundDoc, role: UserRole, department: string, userName: string) {
  if (role === "admin" || role === "ld" || role === "vtdv") return true;
  if (role === "vtpb" || role === "tp") return isSameDepartment(document.draftingDept, department);
  return document.author === userName;
}

function toInboundRow(document: InboundDoc, role: UserRole): RegistryRow {
  return {
    id: document.id,
    direction: "incoming",
    registryNo: role === "vtpb"
      ? document.deptBookEntryNo || "—"
      : role === "vtdv"
        ? document.bookEntryNo || "—"
        : document.deptBookEntryNo || document.bookEntryNo || "—",
    levelOneNo: document.bookEntryNo || "—",
    date: document.receivedDate || document.date,
    refNo: document.refNo,
    title: document.title,
    partner: document.from,
    type: document.type,
    department: document.assignedDept || "Chưa phân phòng",
    priority: document.priority,
    confidentiality: document.confidentiality || "thuong",
    handler: document.assignedStaff || "Chưa phân công",
    signer: "—",
    assignedSignerRole: undefined,
    assignedSignerId: undefined,
    signingAuthority: undefined,
    signingDelegationStatus: undefined,
    statusCode: document.current_status,
    status: INBOUND_STATUS_LABELS[document.current_status],
    note: latestNote(document),
    levelOneRegistered: Boolean(document.bookEntryNo),
    levelTwoRegistered: Boolean(document.deptBookEntryNo),
  };
}

function toOutgoingRow(document: OutboundDoc): RegistryRow {
  return {
    id: document.id,
    direction: "outgoing",
    registryNo: document.bookEntryNo || "—",
    levelOneNo: document.bookEntryNo || "—",
    date: document.issueDate || document.date,
    refNo: document.refNo,
    title: document.title,
    partner: document.recipient,
    type: document.type,
    department: document.draftingDept || "Chưa xác định",
    priority: document.priority || "thuong",
    confidentiality: document.confidentiality || "thuong",
    handler: document.author,
    signer: document.signer || "Chưa ký",
    assignedSignerRole: document.assignedSignerRole,
    assignedSignerId: document.assignedSignerId,
    signingAuthority: document.signingAuthority,
    signingDelegationStatus: document.signingDelegation?.status,
    statusCode: document.current_status,
    status: OUTBOUND_STATUS_LABELS[document.current_status],
    note: latestNote(document),
    levelOneRegistered: Boolean(document.bookEntryNo),
    levelTwoRegistered: false,
  };
}

const ACTIONABLE_STATUS: Record<UserRole, Record<Direction, Set<string>>> = {
  admin: { incoming: new Set(), outgoing: new Set() },
  vtdv: {
    incoming: new Set(["MOI_TIEP_NHAN", "CHO_NHAP_CHI_TIET", "CHO_OCR", "DA_OCR"]),
    outgoing: new Set(["DA_KY_SO", "CHO_PHAT_HANH_GIAY", "DA_PHAT_HANH", "DA_GUI"]),
  },
  vtpb: {
    incoming: new Set(["DA_CHUYEN_XU_LY"]),
    outgoing: new Set(),
  },
  tp: {
    incoming: new Set(["CHO_PHAN_CONG", "CHO_DUYET_KET_QUA"]),
    outgoing: new Set(["CHO_DUYET_PHONG", "CHO_KY_SO"]),
  },
  ld: {
    incoming: new Set(["CHO_DUYET_LD"]),
    outgoing: new Set(["CHO_DUYET_DON_VI", "CHO_KY_SO"]),
  },
  cv: {
    incoming: new Set(["DANG_XU_LY"]),
    outgoing: new Set(["DU_THAO"]),
  },
};

const COMPLETED_STATUS: Record<Direction, Set<string>> = {
  incoming: new Set(["HOAN_TAT", "LUU_TRU"]),
  outgoing: new Set(["DA_GUI", "LUU_TRU"]),
};
const OUTGOING_REGISTRATION_STATUS = new Set(["DA_KY_SO", "CHO_PHAT_HANH_GIAY"]);

function isAwaitingRegistration(row: RegistryRow, role: UserRole) {
  if (role === "vtdv" && row.direction === "incoming") return !row.levelOneRegistered;
  if (role === "vtdv" && row.direction === "outgoing") {
    return !row.levelOneRegistered && OUTGOING_REGISTRATION_STATUS.has(row.statusCode);
  }
  return role === "vtpb" && row.direction === "incoming" && !row.levelTwoRegistered;
}

function isRegistered(row: RegistryRow, role: UserRole) {
  if (role === "vtpb" && row.direction === "incoming") return row.levelTwoRegistered;
  return row.levelOneRegistered;
}

function isAssignedSigningAction(row: RegistryRow, role: UserRole, userId?: string) {
  if (row.statusCode !== "CHO_KY_SO") return false;
  if (!userId || row.assignedSignerRole !== role || row.assignedSignerId !== userId) return false;
  if (role === "ld") return row.signingAuthority === "direct";
  if (role === "tp") {
    return row.signingAuthority === "delegated" && row.signingDelegationStatus === "active";
  }
  return false;
}

function matchesQueue(row: RegistryRow, role: UserRole, queue: Queue, userId?: string) {
  if (queue === "all") return true;
  if (queue === "actionable") {
    if (row.statusCode === "CHO_KY_SO" && !isAssignedSigningAction(row, role, userId)) return false;
    return ACTIONABLE_STATUS[role][row.direction].has(row.statusCode);
  }
  if (queue === "unregistered") return isAwaitingRegistration(row, role);
  if (queue === "registered") return isRegistered(row, role);
  return COMPLETED_STATUS[row.direction].has(row.statusCode);
}

function getActionLabel(row: RegistryRow, role: UserRole, userId?: string) {
  if (role === "vtdv" && row.direction === "incoming") {
    if (row.statusCode === "MOI_TIEP_NHAN") return "Tiếp nhận";
    if (row.statusCode === "CHO_NHAP_CHI_TIET") return "Gửi OCR";
    if (row.statusCode === "CHO_OCR") return "Theo dõi OCR";
    if (row.statusCode === "DA_OCR") return "Ghi sổ cấp 1";
  }
  if (role === "vtdv" && row.direction === "outgoing") {
    if (row.statusCode === "DA_KY_SO" || row.statusCode === "CHO_PHAT_HANH_GIAY") return "Cấp số & phát hành";
    if (row.statusCode === "DA_PHAT_HANH") return "Gửi văn bản";
    if (row.statusCode === "DA_GUI") return "Lưu trữ";
  }
  if (role === "vtpb" && row.direction === "incoming" && row.statusCode === "DA_CHUYEN_XU_LY") return "Ghi sổ cấp 2";
  if (role === "tp") {
    if (row.statusCode === "CHO_PHAN_CONG") return "Phân công";
    if (row.statusCode === "CHO_DUYET_KET_QUA" || row.statusCode === "CHO_DUYET_PHONG") return "Duyệt";
    if (isAssignedSigningAction(row, role, userId)) return "Ký theo ủy quyền";
  }
  if (role === "ld" && (row.statusCode === "CHO_DUYET_LD" || row.statusCode === "CHO_DUYET_DON_VI")) return "Phê duyệt";
  if (role === "ld" && isAssignedSigningAction(row, role, userId)) return "Ký số";
  if (role === "cv" && row.direction === "incoming" && row.statusCode === "DANG_XU_LY") return "Cập nhật kết quả";
  if (role === "cv" && row.direction === "outgoing" && row.statusCode === "DU_THAO") return "Xem dự thảo";
  return "Xem chi tiết";
}

function unique(values: string[]) {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b, "vi"));
}

function escapeCsv(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export default function SearchSystem() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useRole();
  const { inbound, outbound } = useDocuments();
  const role = user?.role || "cv";
  const config = ROLE_CONFIG[role];
  const isRegistryRole = role === "vtdv" || role === "vtpb";
  const queryFromUrl = searchParams.get("q") || "";
  const requestedDirection = searchParams.get("direction");
  const normalizedGlobalQuery = queryFromUrl.trim().toLocaleLowerCase("vi");
  const incomingGlobalMatch = normalizedGlobalQuery !== "" && inbound.some(document =>
    [document.refNo, document.title, document.from, document.bookEntryNo, document.assignedStaff]
      .some(value => value?.toLocaleLowerCase("vi").includes(normalizedGlobalQuery)),
  );
  const outgoingGlobalMatch = normalizedGlobalQuery !== "" && outbound.some(document =>
    [document.refNo, document.title, document.recipient, document.author, document.signer, document.bookEntryNo]
      .some(value => value?.toLocaleLowerCase("vi").includes(normalizedGlobalQuery)),
  );
  const direction: Direction = requestedDirection === "outgoing"
    ? "outgoing"
    : requestedDirection === "incoming"
      ? "incoming"
      : outgoingGlobalMatch && !incomingGlobalMatch
        ? "outgoing"
        : "incoming";
  const requestedQueue = searchParams.get("queue");
  const queue: Queue = (
    requestedQueue === "all" ||
    requestedQueue === "actionable" ||
    requestedQueue === "unregistered" ||
    requestedQueue === "registered" ||
    requestedQueue === "completed"
  ) ? requestedQueue : role === "admin" ? "all" : "actionable";
  const [query, setQuery] = useState(queryFromUrl);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("Tất cả");
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [priorityFilter, setPriorityFilter] = useState("Tất cả");
  const [confidentialityFilter, setConfidentialityFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);

  useEffect(() => {
    setQuery(queryFromUrl);
  }, [queryFromUrl]);

  const rows = useMemo(() => {
    if (!user) return [];
    if (direction === "incoming") {
      return inbound
        .filter(document => isIncomingVisible(document, role, user.dept, user.name))
        .map(document => toInboundRow(document, role));
    }
    return outbound
      .filter(document => isOutgoingVisible(document, role, user.dept, user.name))
      .map(toOutgoingRow);
  }, [direction, inbound, outbound, role, user]);

  const queueOptions = useMemo(() => {
    const canRegister = role === "vtdv" || (role === "vtpb" && direction === "incoming");
    const options: { key: Queue; label: string }[] = [
      { key: "all", label: "Tất cả" },
      { key: "actionable", label: "Cần tôi xử lý" },
      ...(canRegister
        ? [
          { key: "unregistered" as Queue, label: "Chưa ghi sổ" },
          { key: "registered" as Queue, label: "Đã ghi sổ" },
        ]
        : []),
      { key: "completed", label: "Hoàn tất" },
    ];
    return options.map(option => ({
      ...option,
      count: rows.filter(row => matchesQueue(row, role, option.key, user?.id)).length,
    }));
  }, [direction, role, rows, user?.id]);

  const filterOptions = useMemo(() => ({
    departments: unique(rows.map(row => direction === "incoming" ? row.partner : row.department)),
    types: unique(rows.map(row => row.type)),
    statuses: unique(rows.map(row => row.status)),
  }), [direction, rows]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("vi");
    return rows.filter(row => {
      const searchable = [
        row.registryNo,
        row.levelOneNo,
        row.refNo,
        row.title,
        row.partner,
        row.department,
        row.handler,
        row.signer,
        row.note,
      ].join(" ").toLocaleLowerCase("vi");
      const rowDate = normalizeDate(row.date);
      return (
        matchesQueue(row, role, queue, user?.id) &&
        (!normalizedQuery || searchable.includes(normalizedQuery)) &&
        (!dateFrom || rowDate >= dateFrom) &&
        (!dateTo || rowDate <= dateTo) &&
        (departmentFilter === "Tất cả" || (direction === "incoming" ? row.partner : row.department) === departmentFilter) &&
        (typeFilter === "Tất cả" || row.type === typeFilter) &&
        (priorityFilter === "Tất cả" || row.priority === priorityFilter) &&
        (confidentialityFilter === "Tất cả" || row.confidentiality === confidentialityFilter) &&
        (statusFilter === "Tất cả" || row.status === statusFilter)
      );
    });
  }, [
    confidentialityFilter,
    dateFrom,
    dateTo,
    departmentFilter,
    direction,
    priorityFilter,
    query,
    queue,
    role,
    rows,
    statusFilter,
    typeFilter,
    user?.id,
  ]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pageRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [
    confidentialityFilter,
    dateFrom,
    dateTo,
    departmentFilter,
    direction,
    priorityFilter,
    query,
    queue,
    statusFilter,
    typeFilter,
  ]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const clearFilters = () => {
    setQuery("");
    setDateFrom("");
    setDateTo("");
    setDepartmentFilter("Tất cả");
    setTypeFilter("Tất cả");
    setPriorityFilter("Tất cả");
    setConfidentialityFilter("Tất cả");
    setStatusFilter("Tất cả");
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("q");
    nextParams.delete("focus");
    setSearchParams(nextParams, { replace: true });
  };

  const updateWorkspaceParam = (key: "direction" | "queue", value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set(key, value);
    if (key === "direction") nextParams.set("queue", "actionable");
    setSearchParams(nextParams);
  };

  const exportCsv = () => {
    const headers = direction === "incoming"
      ? ["STT", config.registryLabel, "Số cấp 1", "Ngày đến", "Số ký hiệu", "Trích yếu", "Nơi gửi", "Loại văn bản", "Độ khẩn", "Độ mật", "Người xử lý", "Trạng thái", "Ghi chú"]
      : ["STT", "Số sổ đi", "Ngày ban hành", "Số ký hiệu", "Trích yếu", "Nơi nhận", "Loại văn bản", "Phòng soạn", "Người ký", "Người soạn", "Trạng thái", "Ghi chú"];
    const body = filteredRows.map((row, index) => (
      direction === "incoming"
        ? [
          index + 1,
          row.registryNo,
          row.levelOneNo,
          row.date,
          row.refNo,
          row.title,
          row.partner,
          row.type,
          PRIORITY_LABELS[row.priority],
          CONFIDENTIALITY_LABELS[row.confidentiality as Confidentiality],
          row.handler,
          row.status,
          row.note,
        ]
        : [
          index + 1,
          row.registryNo,
          row.date,
          row.refNo,
          row.title,
          row.partner,
          row.type,
          row.department,
          row.signer,
          row.handler,
          row.status,
          row.note,
        ]
    ));
    const csv = "\uFEFF" + [headers, ...body].map(line => line.map(escapeCsv).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${direction === "incoming" ? "so-cong-van-den" : "so-cong-van-di"}-${role}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const openDocument = (row: RegistryRow) => {
    navigate(`/${role}/documents/${row.direction}/${row.id}`);
  };

  const startIndex = filteredRows.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, filteredRows.length);
  const activeFilters = [
    query,
    dateFrom,
    dateTo,
    departmentFilter !== "Tất cả" ? departmentFilter : "",
    typeFilter !== "Tất cả" ? typeFilter : "",
    priorityFilter !== "Tất cả" ? priorityFilter : "",
    confidentialityFilter !== "Tất cả" ? confidentialityFilter : "",
    statusFilter !== "Tất cả" ? statusFilter : "",
  ].filter(Boolean).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 lg:p-6 min-h-full">
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 lg:px-6 pt-5 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-700" />
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">{config.title}</h1>
              </div>
              <p className="text-xs text-gray-500 mt-1">{config.description}</p>
            </div>
            <div className={`inline-flex items-center gap-2 border rounded-lg px-3 py-2 text-xs font-semibold ${config.accent}`}>
              <ShieldCheck className="w-4 h-4" />
              <span>{ROLE_LABELS[role].label}: {config.scope}</span>
            </div>
          </div>

          <div className="flex gap-7 mt-5" role="tablist" aria-label="Loại công văn">
            {(["incoming", "outgoing"] as Direction[]).map(tab => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={direction === tab}
                onClick={() => updateWorkspaceParam("direction", tab)}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
                  direction === tab
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab === "incoming" ? config.incomingTab : config.outgoingTab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 py-3.5 border-t border-gray-100 overflow-x-auto print:hidden">
            {queueOptions.map(option => (
              <button
                key={option.key}
                type="button"
                onClick={() => updateWorkspaceParam("queue", option.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  queue === option.key
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {option.label}
                <span className={queue === option.key ? "text-blue-100" : "text-gray-400"}>{option.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 lg:px-6 py-4 border-b border-gray-200 bg-gray-50/70 print:hidden">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-gray-500">
              {filteredRows.length} văn bản · {activeFilters > 0 ? `${activeFilters} bộ lọc đang áp dụng` : "Đang hiển thị thông tin tổng quan"}
            </p>
            <button
              type="button"
              onClick={() => setToolbarCollapsed((collapsed) => !collapsed)}
              aria-expanded={!toolbarCollapsed}
              className="registry-button border-gray-200 text-gray-600 bg-white hover:bg-gray-50"
            >
              {toolbarCollapsed ? <ChevronsDown className="w-3.5 h-3.5" /> : <ChevronsUp className="w-3.5 h-3.5" />}
              {toolbarCollapsed ? "Mở chức năng" : "Thu gọn"}
            </button>
          </div>

          {!toolbarCollapsed && <div className="mt-3">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
            <label className="filter-field">
              <span>Từ ngày</span>
              <div className="relative">
                <CalendarDays className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="date" value={dateFrom} onChange={event => setDateFrom(event.target.value)} className="filter-control pl-8" />
              </div>
            </label>
            <label className="filter-field">
              <span>Đến ngày</span>
              <div className="relative">
                <CalendarDays className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="date" value={dateTo} onChange={event => setDateTo(event.target.value)} className="filter-control pl-8" />
              </div>
            </label>
            <label className="filter-field">
              <span>{direction === "incoming" ? "Cơ quan gửi" : "Phòng soạn"}</span>
              <select value={departmentFilter} onChange={event => setDepartmentFilter(event.target.value)} className="filter-control">
                <option>Tất cả</option>
                {filterOptions.departments.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="filter-field">
              <span>Loại văn bản</span>
              <select value={typeFilter} onChange={event => setTypeFilter(event.target.value)} className="filter-control">
                <option>Tất cả</option>
                {filterOptions.types.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="filter-field">
              <span>Độ khẩn</span>
              <select value={priorityFilter} onChange={event => setPriorityFilter(event.target.value)} className="filter-control">
                <option value="Tất cả">Tất cả</option>
                <option value="thuong">Thường</option>
                <option value="quan_trong">Quan trọng</option>
                <option value="khan">Khẩn</option>
              </select>
            </label>
            <label className="filter-field">
              <span>Độ mật</span>
              <select value={confidentialityFilter} onChange={event => setConfidentialityFilter(event.target.value)} className="filter-control">
                <option value="Tất cả">Tất cả</option>
                <option value="thuong">Thường</option>
                <option value="mat">Mật</option>
                <option value="toi_mat">Tối mật</option>
                <option value="tuyet_mat">Tuyệt mật</option>
              </select>
            </label>
          </div>

          <div className="mt-3 flex flex-col xl:flex-row gap-2.5 xl:items-end">
            <label className="filter-field flex-1">
              <span>Từ khóa</span>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Tìm số sổ, số ký hiệu, trích yếu, nơi gửi/nhận, người xử lý..."
                  className="filter-control pl-8"
                  autoFocus={searchParams.get("focus") === "search"}
                />
              </div>
            </label>
            <label className="filter-field w-full xl:w-56">
              <span>Trạng thái xử lý</span>
              <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className="filter-control">
                <option>Tất cả</option>
                {filterOptions.statuses.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              <button type="button" onClick={clearFilters} className="registry-button border-gray-200 text-gray-600 bg-white hover:bg-gray-50">
                <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
                {activeFilters > 0 && <span className="bg-blue-100 text-blue-700 rounded-full px-1.5">{activeFilters}</span>}
              </button>
              <button type="button" onClick={exportCsv} className="registry-button border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100">
                <Download className="w-3.5 h-3.5" /> Xuất Excel
              </button>
              <button type="button" onClick={() => window.print()} className="registry-button border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100">
                <FileDown className="w-3.5 h-3.5" /> Xuất PDF
              </button>
              <button type="button" onClick={() => window.print()} className="registry-button border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100">
                <Printer className="w-3.5 h-3.5" /> {isRegistryRole ? "In sổ" : "In danh sách"}
              </button>
            </div>
          </div>
          </div>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1320px] text-left">
            <thead className="bg-slate-50 border-b border-gray-200 text-[11px] uppercase tracking-wide text-slate-500">
              {direction === "incoming" ? (
                <tr>
                  <th className="registry-th w-14 text-center">STT</th>
                  <th className="registry-th">{config.registryLabel}</th>
                  {role === "vtpb" && <th className="registry-th">Số cấp 1</th>}
                  <th className="registry-th">Ngày đến</th>
                  <th className="registry-th">Số ký hiệu</th>
                  <th className="registry-th min-w-[280px]">Trích yếu</th>
                  <th className="registry-th">Nơi gửi</th>
                  <th className="registry-th">Loại văn bản</th>
                  <th className="registry-th">Độ khẩn</th>
                  <th className="registry-th">Độ mật</th>
                  <th className="registry-th">Người xử lý</th>
                  <th className="registry-th">Trạng thái</th>
                  <th className="registry-th min-w-[210px]">Ghi chú</th>
                  <th className="registry-th min-w-[150px] text-center">Thao tác</th>
                </tr>
              ) : (
                <tr>
                  <th className="registry-th w-14 text-center">STT</th>
                  <th className="registry-th">Số sổ đi</th>
                  <th className="registry-th">Ngày ban hành</th>
                  <th className="registry-th">Số ký hiệu</th>
                  <th className="registry-th min-w-[280px]">Trích yếu</th>
                  <th className="registry-th">Nơi nhận</th>
                  <th className="registry-th">Loại văn bản</th>
                  <th className="registry-th">Phòng soạn</th>
                  <th className="registry-th">Người ký</th>
                  <th className="registry-th">Người soạn</th>
                  <th className="registry-th">Trạng thái</th>
                  <th className="registry-th min-w-[210px]">Ghi chú</th>
                  <th className="registry-th min-w-[150px] text-center">Thao tác</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-gray-100 registry-density-compact">
              {pageRows.map((row, index) => (
                <tr
                  key={`${row.direction}-${row.id}`}
                  onClick={() => openDocument(row)}
                  className="hover:bg-blue-50/60 cursor-pointer transition-colors group"
                >
                  <td className="registry-td text-center text-gray-400">{(page - 1) * pageSize + index + 1}</td>
                  <td className="registry-td font-mono font-semibold text-blue-700">{row.registryNo}</td>
                  {direction === "incoming" && role === "vtpb" && (
                    <td className="registry-td font-mono text-slate-600">{row.levelOneNo}</td>
                  )}
                  <td className="registry-td whitespace-nowrap text-gray-600">{row.date}</td>
                  <td className="registry-td font-mono font-medium text-slate-700">{row.refNo}</td>
                  <td className="registry-td">
                    <p className="font-medium text-slate-800 leading-5">{row.title}</p>
                    {role === "cv" && direction === "incoming" && (
                      <p className="text-[11px] text-orange-600 mt-0.5">Nhiệm vụ do Trưởng phòng phân công</p>
                    )}
                  </td>
                  <td className="registry-td text-gray-600">{row.partner}</td>
                  <td className="registry-td text-gray-600">{row.type}</td>
                  {direction === "incoming" ? (
                    <>
                      <td className="registry-td">
                        <span className={`registry-badge ${priorityClass[row.priority] || priorityClass.thuong}`}>
                          {PRIORITY_LABELS[row.priority] || row.priority}
                        </span>
                      </td>
                      <td className="registry-td">
                        <span className={`registry-badge ${confidentialityClass[row.confidentiality] || confidentialityClass.thuong}`}>
                          {CONFIDENTIALITY_LABELS[row.confidentiality as Confidentiality] || row.confidentiality}
                        </span>
                      </td>
                      <td className="registry-td text-gray-600">{row.handler}</td>
                    </>
                  ) : (
                    <>
                      <td className="registry-td text-gray-600">{row.department}</td>
                      <td className="registry-td text-gray-600">{row.signer}</td>
                      <td className="registry-td text-gray-600">{row.handler}</td>
                    </>
                  )}
                  <td className="registry-td">
                    <span className="registry-badge bg-slate-50 text-slate-700 border-slate-200">{row.status}</span>
                  </td>
                  <td className="registry-td text-gray-500 leading-5">{row.note}</td>
                  <td className="registry-td text-center">
                    <button
                      type="button"
                      onClick={event => {
                        event.stopPropagation();
                        openDocument(row);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                      title={getActionLabel(row, role, user?.id)}
                    >
                      {getActionLabel(row, role, user?.id)}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pageRows.length === 0 && (
            <div className="py-16 text-center border-t border-gray-100">
              <Search className="w-9 h-9 text-gray-200 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-500">Không có văn bản phù hợp</p>
              <p className="text-xs text-gray-400 mt-1">Kiểm tra phạm vi vai trò hoặc đặt lại bộ lọc.</p>
            </div>
          )}
        </div>

        <div className="px-4 lg:px-6 py-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-gray-500 print:hidden">
          <p>Hiển thị {startIndex} - {endIndex} trong tổng số <span className="font-semibold text-gray-700">{filteredRows.length}</span> bản ghi</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page === 1}
              className="pagination-button" aria-label="Trang trước">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).slice(0, 7).map(pageNumber => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setPage(pageNumber)}
                className={`pagination-button ${page === pageNumber ? "bg-blue-600 border-blue-600 text-white" : ""}`}
              >
                {pageNumber}
              </button>
            ))}
            <button type="button" onClick={() => setPage(value => Math.min(pageCount, value + 1))} disabled={page === pageCount}
              className="pagination-button" aria-label="Trang sau">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <select value={pageSize} onChange={event => setPageSize(Number(event.target.value))}
              className="border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-xs">
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
            </select>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
