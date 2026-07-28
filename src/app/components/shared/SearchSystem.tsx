import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Filter, FileText, Calendar, User, X, ArrowLeft, Download, Eye, Building2, Clock } from "lucide-react";
import { DocumentPaper } from "../documents/DocumentDetailPage";

interface SearchResult {
  id: string;
  docNo: string;
  title: string;
  type: string;
  from: string;
  date: string;
  dept: string;
  signer?: string;
  status: string;
  role: string;
  summary?: string;
  pages?: number;
}

const ALL_DOCS: SearchResult[] = [
  {
    id: "1", docNo: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB", type: "Công văn",
    from: "Bộ TT&TT", date: "10/06/2024", dept: "Toàn đơn vị", status: "Đang xử lý", role: "vtdv",
    summary: "Bộ Thông tin và Truyền thông hướng dẫn các Sở triển khai phần mềm quản lý văn bản điện tử theo Nghị định 30/2020/NĐ-CP. Yêu cầu hoàn thành trước 31/12/2024.", pages: 4,
  },
  {
    id: "2", docNo: "ĐT-2024/151", title: "Thông báo họp Ban lãnh đạo tháng 6", type: "Thông báo",
    from: "VP UBND", date: "09/06/2024", dept: "Toàn đơn vị", status: "Đang xử lý", role: "vtdv",
    summary: "Thông báo cuộc họp Ban lãnh đạo định kỳ tháng 6/2024. Thời gian: 8h00, ngày 15/06/2024 tại Phòng họp tầng 3.", pages: 1,
  },
  {
    id: "3", docNo: "CV-2024/058", title: "Triển khai hệ thống chữ ký số", type: "Công văn",
    from: "Phòng CNTT", date: "10/06/2024", dept: "Phòng CNTT", status: "Chờ phê duyệt", role: "ld",
    signer: "Giám đốc",
    summary: "Đề xuất triển khai hệ thống chữ ký số USB Token tích hợp với phần mềm QLVB. Kinh phí ước tính 850 triệu đồng từ ngân sách CNTT 2024.", pages: 6,
  },
  {
    id: "4", docNo: "QĐ-2024/014", title: "Bổ nhiệm nhân sự phòng kỹ thuật", type: "Quyết định",
    from: "Phòng Nhân sự", date: "09/06/2024", dept: "Phòng Nhân sự", status: "Chờ phê duyệt", role: "ld",
    signer: "Giám đốc",
    summary: "Quyết định bổ nhiệm Nguyễn Văn A vào vị trí Phó trưởng phòng Kỹ thuật từ 01/07/2024. Ứng viên đạt đủ tiêu chí, được Hội đồng bổ nhiệm nhất trí 100%.", pages: 2,
  },
  {
    id: "5", docNo: "BC-2024/022", title: "Báo cáo kết quả triển khai Q2/2024", type: "Báo cáo",
    from: "Phòng KH-TC", date: "09/06/2024", dept: "Phòng KH-TC", status: "Hoàn thành", role: "vtdv",
    summary: "Kết quả Q2/2024 đạt 87% kế hoạch. Doanh thu dịch vụ đạt 92% kế hoạch, chi phí vận hành giảm 8% so với Q1. Đề xuất điều chỉnh kế hoạch Q3.", pages: 12,
  },
  {
    id: "6", docNo: "CV-2024/061", title: "Báo cáo kết quả triển khai chuyển đổi số Q2", type: "Báo cáo",
    from: "Nội bộ", date: "10/06/2024", dept: "Toàn đơn vị", status: "Chờ duyệt", role: "tp",
    signer: "Trưởng phòng",
    summary: "Báo cáo kết quả chuyển đổi số Q2/2024. Đã hoàn thành 3/5 chỉ tiêu đề ra. Hai chỉ tiêu còn lại đang trong tiến trình thực hiện.", pages: 8,
  },
  {
    id: "7", docNo: "ĐT-2024/147", title: "Kết quả khảo sát chuyển đổi số", type: "Báo cáo",
    from: "Sở TT&TT", date: "05/06/2024", dept: "Phòng CNTT", status: "Hoàn thành", role: "vtpb",
    summary: "Kết quả khảo sát mức độ chuyển đổi số của các đơn vị trực thuộc năm 2024. Đơn vị đạt 78/100 điểm, tăng 12 điểm so với năm 2023.", pages: 20,
  },
  {
    id: "8", docNo: "ĐT-2024/138", title: "Công văn phối hợp liên cơ quan", type: "Công văn",
    from: "Sở Tư pháp", date: "08/06/2024", dept: "Toàn đơn vị", status: "Hoàn thành", role: "vtpb",
    summary: "Đề nghị phối hợp xây dựng cơ sở dữ liệu pháp lý liên ngành, chia sẻ thông tin giữa các Sở, ban, ngành theo chủ trương Chính phủ số.", pages: 3,
  },
];

const TYPES = ["Tất cả", "Công văn", "Quyết định", "Thông báo", "Báo cáo", "Kế hoạch"];
const STATUSES = ["Tất cả", "Đang xử lý", "Chờ phê duyệt", "Chờ duyệt", "Hoàn thành"];

const typeColor: Record<string, string> = {
  "Công văn": "bg-blue-100 text-blue-700",
  "Quyết định": "bg-purple-100 text-purple-700",
  "Thông báo": "bg-green-100 text-green-700",
  "Báo cáo": "bg-orange-100 text-orange-700",
  "Kế hoạch": "bg-cyan-100 text-cyan-700",
};

function DocDetailPanel({ doc, onClose }: { doc: SearchResult; onClose: () => void }) {
  const [showFullDocument, setShowFullDocument] = useState(false);

  return (
    <motion.div key="detail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <div className="mb-4 flex items-center gap-2">
        <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Quay lại kết quả
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main detail */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColor[doc.type] || "bg-gray-100 text-gray-500"}`}>{doc.type}</span>
                <h2 className="text-lg font-bold text-gray-900 mt-2">{doc.title}</h2>
                <p className="text-sm font-mono text-blue-600 font-semibold mt-0.5">{doc.docNo}</p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${doc.status === "Hoàn thành" ? "bg-green-100 text-green-700" : doc.status.includes("Chờ") ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"}`}>
                {doc.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span><span className="text-gray-400 text-xs">Nơi gửi:</span> {doc.from}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span><span className="text-gray-400 text-xs">Ngày:</span> {doc.date}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span><span className="text-gray-400 text-xs">Phòng ban:</span> {doc.dept}</span>
              </div>
              {doc.signer && (
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4 text-gray-400" />
                  <span><span className="text-gray-400 text-xs">Người ký:</span> {doc.signer}</span>
                </div>
              )}
              {doc.pages && (
                <div className="flex items-center gap-2 text-gray-600">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span><span className="text-gray-400 text-xs">Số trang:</span> {doc.pages} trang</span>
                </div>
              )}
            </div>

            {doc.summary && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tóm tắt nội dung</p>
                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 border border-gray-100 rounded-xl p-4">{doc.summary}</p>
              </div>
            )}
          </div>

          {/* Simulated document viewer */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-gray-500" />
                <span className="font-semibold text-gray-800 text-sm">Xem văn bản</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFullDocument(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700"
                >
                  <Eye className="w-3.5 h-3.5" /> Xem toàn văn
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded-lg">
                  <Download className="w-3.5 h-3.5" /> Tải xuống
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowFullDocument(true)}
              className="p-6 bg-gray-50 min-h-64 w-full flex items-center justify-center text-left group"
              title={`Mở toàn văn ${doc.docNo}`}
            >
              <div className="bg-white border border-gray-200 shadow-sm rounded-lg p-8 w-full max-w-md text-xs font-mono text-gray-600 space-y-2 leading-relaxed">
                <div className="text-center font-bold text-sm">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                <div className="text-center">Độc lập - Tự do - Hạnh phúc</div>
                <div className="text-center text-gray-300">━━━━━━━━━━━━━━━━━━━━━━</div>
                <div className="flex justify-between mt-2">
                  <span className="font-semibold">{doc.from.toUpperCase()}</span>
                  <span>Số: {doc.docNo}</span>
                </div>
                <div className="text-right text-gray-500">Ngày {doc.date}</div>
                <div className="text-center font-bold mt-3">{doc.type.toUpperCase()}</div>
                <div className="text-center text-gray-500">Về việc: {doc.title}</div>
                <div className="mt-3 text-blue-600 font-sans font-semibold text-center group-hover:underline">Bấm để đọc toàn bộ nội dung văn bản</div>
              </div>
            </button>
          </div>
        </div>

        {/* Sidebar: timeline & actions */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Thao tác</p>
            <div className="space-y-2">
              <button
                onClick={() => setShowFullDocument(true)}
                className="w-full flex items-center gap-2 px-3 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
              >
                <Eye className="w-4 h-4" /> Xem toàn văn
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
                <Download className="w-4 h-4" /> Tải xuống PDF
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">
                <FileText className="w-4 h-4" /> In văn bản
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Lịch sử xử lý</p>
            <div className="space-y-3">
              {[
                { action: "Tiếp nhận văn bản", who: "Văn thư đơn vị", time: doc.date, done: true },
                { action: "OCR và nhập metadata", who: "Hệ thống AI", time: doc.date, done: true },
                { action: "Chuyển lãnh đạo duyệt", who: "Văn thư đơn vị", time: doc.date, done: doc.status !== "Đang xử lý" },
                { action: "Phê duyệt & Giao xử lý", who: "Lãnh đạo", time: "—", done: doc.status === "Hoàn thành" },
              ].map((h, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${h.done ? "bg-green-100" : "bg-gray-100"}`}>
                    {h.done ? <div className="w-2 h-2 bg-green-500 rounded-full" /> : <Clock className="w-3 h-3 text-gray-400" />}
                  </div>
                  <div>
                    <p className={`text-xs font-medium ${h.done ? "text-gray-800" : "text-gray-400"}`}>{h.action}</p>
                    <p className="text-[10px] text-gray-400">{h.who} · {h.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showFullDocument && (
        <div className="document-reader-shell fixed inset-0 z-50 bg-gray-100 overflow-y-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-full">
            <div className="document-reader-header sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
                <button
                  onClick={() => setShowFullDocument(false)}
                  className="flex items-center gap-1.5 px-2.5 py-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl text-sm"
                >
                  <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Quay lại chi tiết</span>
                </button>
                <div className="w-px h-8 bg-gray-200" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-mono font-semibold text-blue-600">{doc.docNo}</p>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${doc.status === "Hoàn thành" ? "bg-green-100 text-green-700" : doc.status.includes("Chờ") ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"}`}>
                      {doc.status}
                    </span>
                  </div>
                  <h2 className="font-bold text-gray-900 mt-0.5 truncate">{doc.title}</h2>
                </div>
                <button className="hidden sm:flex items-center gap-2 px-3.5 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">
                  <Download className="w-4 h-4" /> Tải xuống
                </button>
                <button
                  onClick={() => setShowFullDocument(false)}
                  className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl"
                  title="Đóng trang đọc văn bản"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
              <DocumentPaper
                refNo={doc.docNo}
                title={doc.title}
                issuer={doc.from}
                date={doc.date}
                type={doc.type}
                summary={doc.summary || `Nội dung chi tiết của văn bản ${doc.docNo}.`}
              />

              <aside className="space-y-4 xl:sticky xl:top-24">
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Thông tin văn bản</p>
                  <div className="space-y-3 text-sm">
                    <div className="flex gap-2">
                      <FileText className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div><p className="text-xs text-gray-400">Số hiệu · Loại</p><p className="font-medium text-gray-800">{doc.docNo} · {doc.type}</p></div>
                    </div>
                    <div className="flex gap-2">
                      <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div><p className="text-xs text-gray-400">Cơ quan gửi</p><p className="font-medium text-gray-800">{doc.from}</p></div>
                    </div>
                    <div className="flex gap-2">
                      <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div><p className="text-xs text-gray-400">Ngày văn bản</p><p className="font-medium text-gray-800">{doc.date}</p></div>
                    </div>
                    <div className="flex gap-2">
                      <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div><p className="text-xs text-gray-400">Đơn vị xử lý</p><p className="font-medium text-gray-800">{doc.dept}</p></div>
                    </div>
                    {doc.signer && (
                      <div className="flex gap-2">
                        <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                        <div><p className="text-xs text-gray-400">Người ký</p><p className="font-medium text-gray-800">{doc.signer}</p></div>
                      </div>
                    )}
                    {doc.pages && (
                      <div className="flex gap-2">
                        <FileText className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                        <div><p className="text-xs text-gray-400">Độ dài</p><p className="font-medium text-gray-800">{doc.pages} trang</p></div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Lịch sử xử lý</p>
                  <div className="space-y-3">
                    {[
                      { action: "Tiếp nhận văn bản", who: "Văn thư đơn vị", time: doc.date, done: true },
                      { action: "OCR và nhập metadata", who: "Hệ thống AI", time: doc.date, done: true },
                      { action: "Chuyển lãnh đạo duyệt", who: "Văn thư đơn vị", time: doc.date, done: doc.status !== "Đang xử lý" },
                      { action: "Phê duyệt & Giao xử lý", who: "Lãnh đạo", time: "—", done: doc.status === "Hoàn thành" },
                    ].map((history, index) => (
                      <div key={index} className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${history.done ? "bg-green-100" : "bg-gray-100"}`}>
                          {history.done ? <div className="w-2 h-2 bg-green-500 rounded-full" /> : <Clock className="w-3 h-3 text-gray-400" />}
                        </div>
                        <div>
                          <p className={`text-xs font-medium ${history.done ? "text-gray-800" : "text-gray-400"}`}>{history.action}</p>
                          <p className="text-[10px] text-gray-400">{history.who} · {history.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

export default function SearchSystem() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [searched, setSearched] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<SearchResult | null>(null);

  const results = ALL_DOCS.filter(d => {
    const matchQuery = !query || d.title.toLowerCase().includes(query.toLowerCase()) || d.docNo.toLowerCase().includes(query.toLowerCase()) || d.from.toLowerCase().includes(query.toLowerCase()) || (d.signer || "").toLowerCase().includes(query.toLowerCase());
    const matchType = typeFilter === "Tất cả" || d.type === typeFilter;
    const matchStatus = statusFilter === "Tất cả" || d.status === statusFilter;
    const [day, month, year] = d.date.split("/");
    const normalizedDate = `${year}-${month}-${day}`;
    const matchDateFrom = !dateFrom || normalizedDate >= dateFrom;
    const matchDateTo = !dateTo || normalizedDate <= dateTo;
    return matchQuery && matchType && matchStatus && matchDateFrom && matchDateTo;
  });

  const doSearch = () => { setSearched(true); setSelectedDoc(null); };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Tra cứu văn bản</h1>
        <p className="text-gray-500 text-sm mt-0.5">Danh sách hiển thị tự động và cập nhật ngay khi nhập từ khóa hoặc thay đổi bộ lọc</p>
      </motion.div>

      {/* Search bar */}
      <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
        <div className="flex gap-3 mb-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && doSearch()}
              placeholder="Tìm theo số công văn, trích yếu, người ký, cơ quan gửi..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${showFilters ? "border-blue-400 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            <Filter className="w-4 h-4" /> Bộ lọc
          </button>
          <button onClick={() => { setQuery(""); setTypeFilter("Tất cả"); setStatusFilter("Tất cả"); setDateFrom(""); setDateTo(""); setSelectedDoc(null); }}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            Xem tất cả
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="pt-3 border-t border-gray-100 grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Loại văn bản</label>
                  <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none">
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Trạng thái</label>
                  <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none">
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block flex items-center gap-1"><Calendar className="w-3 h-3" /> Từ ngày</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block flex items-center gap-1"><Calendar className="w-3 h-3" /> Đến ngày</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results or Detail */}
      <AnimatePresence mode="wait">
        {selectedDoc ? (
          <DocDetailPanel key="detail" doc={selectedDoc} onClose={() => setSelectedDoc(null)} />
        ) : searched ? (
          <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600">Tìm thấy <span className="font-semibold text-gray-900">{results.length}</span> văn bản · Bấm vào dòng để xem chi tiết</p>
              {(query || typeFilter !== "Tất cả" || statusFilter !== "Tất cả" || dateFrom || dateTo) && (
                <button onClick={() => { setQuery(""); setTypeFilter("Tất cả"); setStatusFilter("Tất cả"); setDateFrom(""); setDateTo(""); setSearched(true); }}
                  className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                  <X className="w-3 h-3" /> Xóa bộ lọc
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
                <Search className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Không tìm thấy văn bản phù hợp</p>
                <p className="text-gray-300 text-xs mt-1">Thử thay đổi từ khóa hoặc bộ lọc</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100">
                      <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
                      <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
                      <th className="text-left px-4 py-3 font-medium">Loại</th>
                      <th className="text-left px-4 py-3 font-medium">Nơi gửi</th>
                      <th className="text-left px-4 py-3 font-medium">Ngày</th>
                      <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                      <th className="text-left px-4 py-3 font-medium">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((doc, i) => (
                      <motion.tr key={doc.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                        className="border-t border-gray-50 hover:bg-blue-50/30 cursor-pointer group transition-colors"
                        onClick={() => setSelectedDoc(doc)}>
                        <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{doc.docNo}</td>
                        <td className="px-4 py-3 text-xs text-gray-800 max-w-xs">
                          <p className="font-medium truncate group-hover:text-blue-700 transition-colors">{doc.title}</p>
                          {doc.signer && <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5"><User className="w-2.5 h-2.5" />Người ký: {doc.signer}</p>}
                        </td>
                        <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColor[doc.type] || "bg-gray-100 text-gray-500"}`}>{doc.type}</span></td>
                        <td className="px-4 py-3 text-xs text-gray-500">{doc.from}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{doc.date}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${doc.status === "Hoàn thành" ? "bg-green-100 text-green-700" : doc.status.includes("Chờ") ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"}`}>
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-blue-600 flex items-center gap-1 group-hover:underline">
                            <Eye className="w-3.5 h-3.5" /> Xem
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center py-20">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-400 text-sm">Nhập từ khóa để tìm kiếm văn bản</p>
            <p className="text-gray-300 text-xs mt-1">Có thể tìm theo số công văn, trích yếu, người ký, phòng ban...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
