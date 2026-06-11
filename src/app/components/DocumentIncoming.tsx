import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Plus, Filter, Download, Eye, PenTool, CheckCircle, Clock, AlertCircle, FileText, X, Bot, Upload, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router";

const docs = [
  { id: "ĐT-2024/152", title: "Công văn hướng dẫn triển khai phần mềm quản lý", from: "Bộ Thông tin và Truyền thông", date: "10/06/2024", priority: "Khẩn", status: "pending_sign", type: "Công văn", ocr: "done" },
  { id: "ĐT-2024/151", title: "Thông báo lịch họp Ban lãnh đạo tháng 6", from: "Văn phòng UBND", date: "09/06/2024", priority: "Thường", status: "processing", type: "Thông báo", ocr: "done" },
  { id: "ĐT-2024/150", title: "Báo cáo công tác chuyển đổi số Q2/2024", from: "Sở Nội vụ", date: "08/06/2024", priority: "Thường", status: "completed", type: "Báo cáo", ocr: "done" },
  { id: "ĐT-2024/149", title: "Đề nghị phê duyệt kế hoạch đầu tư hạ tầng CNTT", from: "Phòng Tài chính", date: "07/06/2024", priority: "Quan trọng", status: "pending_review", type: "Tờ trình", ocr: "processing" },
  { id: "ĐT-2024/148", title: "Quyết định về việc điều chỉnh tổ chức bộ máy", from: "Giám đốc Sở", date: "06/06/2024", priority: "Khẩn", status: "completed", type: "Quyết định", ocr: "done" },
];

const statusConf: Record<string, { label: string; color: string }> = {
  pending_sign: { label: "Chờ ký số", color: "bg-amber-100 text-amber-700" },
  processing: { label: "Đang xử lý", color: "bg-blue-100 text-blue-700" },
  completed: { label: "Hoàn thành", color: "bg-green-100 text-green-700" },
  pending_review: { label: "Chờ xem xét", color: "bg-purple-100 text-purple-700" },
};

export default function DocumentIncoming() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrDone, setOcrDone] = useState(false);

  const filtered = docs.filter(d =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.id.toLowerCase().includes(search.toLowerCase())
  );

  const runOCR = async () => {
    setOcrProgress(0);
    setOcrDone(false);
    for (let i = 0; i <= 100; i += 20) {
      await new Promise(r => setTimeout(r, 300));
      setOcrProgress(i);
    }
    setOcrDone(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Văn bản đến</h1>
          <p className="text-gray-500 text-sm mt-0.5">Tiếp nhận và xử lý văn bản đến từ các đơn vị</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowOCR(true)}
            className="flex items-center gap-2 border border-gray-200 bg-white text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
            <Bot className="w-4 h-4" /> OCR AI
          </button>
          <button onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 shadow-sm">
            <Plus className="w-4 h-4" /> Tiếp nhận văn bản
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: "Chờ xử lý", value: docs.filter(d => d.status === "pending_review" || d.status === "pending_sign").length, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Đang xử lý", value: docs.filter(d => d.status === "processing").length, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Hoàn thành", value: docs.filter(d => d.status === "completed").length, color: "text-green-600", bg: "bg-green-50" },
          { label: "Tổng tháng này", value: docs.length, color: "text-gray-700", bg: "bg-gray-100" },
        ].map((s, i) => (
          <motion.div key={i} className={`${s.bg} rounded-xl p-4`}
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-sm text-gray-600 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Tìm kiếm văn bản..." className="bg-transparent text-sm outline-none flex-1 placeholder-gray-400" />
          </div>
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500"><Filter className="w-4 h-4" /></button>
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500"><Download className="w-4 h-4" /></button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
                <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
                <th className="text-left px-4 py-3 font-medium">Từ cơ quan</th>
                <th className="text-left px-4 py-3 font-medium">Ưu tiên</th>
                <th className="text-left px-4 py-3 font-medium">OCR</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Ngày</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc, i) => {
                const sc = statusConf[doc.status];
                return (
                  <motion.tr key={doc.id} className="border-t border-gray-50 hover:bg-gray-50"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                    <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{doc.id}</td>
                    <td className="px-4 py-3">
                      <div className="text-gray-800 max-w-xs truncate font-medium">{doc.title}</div>
                      <div className="text-xs text-gray-400">{doc.type}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs max-w-[150px] truncate">{doc.from}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${doc.priority === "Khẩn" ? "bg-red-100 text-red-600" : doc.priority === "Quan trọng" ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-500"}`}>
                        {doc.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {doc.ocr === "done" ? (
                        <span className="flex items-center gap-1 text-xs text-green-600"><CheckCircle className="w-3 h-3" /> Xong</span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-blue-500"><RefreshCw className="w-3 h-3 animate-spin" /> Đang xử lý</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sc.color}`}>{sc.label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{doc.date}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1"><Eye className="w-3 h-3" /> Xem</button>
                        <button onClick={() => navigate("/signature/placement")}
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"><PenTool className="w-3 h-3" /> Ký</button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && setShowUpload(false)}>
            <motion.div className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}>
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">Tiếp nhận văn bản mới</h3>
                <button onClick={() => setShowUpload(false)}><X className="w-4 h-4 text-gray-500" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-400 cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Kéo thả hoặc <span className="text-blue-600">chọn file PDF</span></p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Số hiệu</label>
                    <input className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="ĐT-2024/..." />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Ngày nhận</label>
                    <input type="date" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Cơ quan ban hành</label>
                  <input className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="Tên cơ quan..." />
                </div>
              </div>
              <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
                <button onClick={() => setShowUpload(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600">Hủy</button>
                <button className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">Tiếp nhận</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OCR Modal */}
      <AnimatePresence>
        {showOCR && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && setShowOCR(false)}>
            <motion.div className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-purple-600" />
                  <h3 className="font-bold text-gray-900">Xử lý OCR AI</h3>
                </div>
                <button onClick={() => setShowOCR(false)}><X className="w-4 h-4 text-gray-500" /></button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm text-gray-500">Nhận dạng và trích xuất thông tin văn bản tự động bằng AI.</p>
                {ocrProgress > 0 && (
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                      <span>{ocrDone ? "Hoàn thành!" : "Đang xử lý OCR..."}</span>
                      <span>{ocrProgress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div className="h-full bg-purple-500 rounded-full" animate={{ width: `${ocrProgress}%` }} />
                    </div>
                    {ocrDone && (
                      <div className="mt-4 bg-green-50 rounded-xl p-4 space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-green-700 font-semibold mb-2">
                          <CheckCircle className="w-4 h-4" /> Kết quả trích xuất
                        </div>
                        {[["Số hiệu", "CV-2024/NEW-001"], ["Ngày ban hành", "10/06/2024"], ["Loại văn bản", "Công văn"], ["Cơ quan ban hành", "Bộ TT&TT"], ["Người ký", "Nguyễn Thanh Bình"]].map(([k, v]) => (
                          <div key={k} className="flex justify-between text-xs">
                            <span className="text-gray-500">{k}:</span>
                            <span className="font-medium text-gray-800">{v}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <div className="flex gap-3">
                  <button onClick={runOCR} className="flex-1 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 flex items-center justify-center gap-2">
                    <Bot className="w-4 h-4" /> {ocrDone ? "Xử lý lại" : "Bắt đầu OCR"}
                  </button>
                  {ocrDone && <button className="flex-1 py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700">Lưu kết quả</button>}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
