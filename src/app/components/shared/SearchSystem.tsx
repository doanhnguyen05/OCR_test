import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Filter, FileText, Calendar, Building2, User, X } from "lucide-react";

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
}

const ALL_DOCS: SearchResult[] = [
  { id: "1", docNo: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB", type: "Công văn", from: "Bộ TT&TT", date: "10/06/2024", dept: "Toàn đơn vị", status: "Đang xử lý", role: "vtdv" },
  { id: "2", docNo: "ĐT-2024/151", title: "Thông báo họp Ban lãnh đạo tháng 6", type: "Thông báo", from: "VP UBND", date: "09/06/2024", dept: "Toàn đơn vị", status: "Đang xử lý", role: "vtdv" },
  { id: "3", docNo: "CV-2024/058", title: "Triển khai hệ thống chữ ký số", type: "Công văn", from: "Phòng CNTT", date: "10/06/2024", dept: "Phòng CNTT", status: "Chờ phê duyệt", role: "ld", signer: "Giám đốc" },
  { id: "4", docNo: "QĐ-2024/014", title: "Bổ nhiệm nhân sự phòng kỹ thuật", type: "Quyết định", from: "Phòng Nhân sự", date: "09/06/2024", dept: "Phòng Nhân sự", status: "Chờ phê duyệt", role: "ld", signer: "Giám đốc" },
  { id: "5", docNo: "BC-2024/022", title: "Báo cáo kết quả triển khai Q2/2024", type: "Báo cáo", from: "Phòng KH-TC", date: "09/06/2024", dept: "Phòng KH-TC", status: "Hoàn thành", role: "vtdv" },
  { id: "6", docNo: "CV-2024/061", title: "Báo cáo kết quả triển khai chuyển đổi số Q2/2024", type: "Báo cáo", from: "Nội bộ", date: "10/06/2024", dept: "Toàn đơn vị", status: "Chờ duyệt", role: "tp", signer: "Trưởng phòng" },
  { id: "7", docNo: "ĐT-2024/147", title: "Kết quả khảo sát chuyển đổi số", type: "Báo cáo", from: "Sở TT&TT", date: "05/06/2024", dept: "Phòng CNTT", status: "Hoàn thành", role: "vtpb" },
  { id: "8", docNo: "ĐT-2024/138", title: "Công văn phối hợp liên cơ quan", type: "Công văn", from: "Sở Tư pháp", date: "08/06/2024", dept: "Toàn đơn vị", status: "Hoàn thành", role: "vtpb" },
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

export default function SearchSystem() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [searched, setSearched] = useState(false);

  const results = ALL_DOCS.filter(d => {
    const matchQuery = !query || d.title.toLowerCase().includes(query.toLowerCase()) || d.docNo.toLowerCase().includes(query.toLowerCase()) || d.from.toLowerCase().includes(query.toLowerCase()) || (d.signer || "").toLowerCase().includes(query.toLowerCase());
    const matchType = typeFilter === "Tất cả" || d.type === typeFilter;
    const matchStatus = statusFilter === "Tất cả" || d.status === statusFilter;
    return matchQuery && matchType && matchStatus;
  });

  const doSearch = () => setSearched(true);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Tra cứu văn bản</h1>
        <p className="text-gray-500 text-sm mt-0.5">Tìm kiếm theo số công văn, trích yếu, loại VB, người ký, phòng ban, ngày</p>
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
          <button onClick={doSearch} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            Tìm kiếm
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="pt-3 border-t border-gray-100 grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block flex items-center gap-1"><FileText className="w-3 h-3" /> Loại văn bản</label>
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

      {/* Results */}
      <AnimatePresence>
        {searched && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600">Tìm thấy <span className="font-semibold text-gray-900">{results.length}</span> văn bản</p>
              {(query || typeFilter !== "Tất cả" || statusFilter !== "Tất cả") && (
                <button onClick={() => { setQuery(""); setTypeFilter("Tất cả"); setStatusFilter("Tất cả"); setSearched(false); }}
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
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((doc, i) => (
                      <motion.tr key={doc.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                        className="border-t border-gray-50 hover:bg-gray-50/50 cursor-pointer">
                        <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{doc.docNo}</td>
                        <td className="px-4 py-3 text-xs text-gray-800 max-w-xs">
                          <p className="font-medium truncate">{doc.title}</p>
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
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {!searched && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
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
