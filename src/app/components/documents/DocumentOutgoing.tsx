import { useState } from "react";
import { motion } from "motion/react";
import { Search, Plus, FileText, PenTool, Clock, CheckCircle, Send, Archive, Eye } from "lucide-react";
import { useNavigate } from "react-router";

const docs = [
  { id: "CV-2024/058", title: "Triển khai hệ thống chữ ký số tại đơn vị", to: "Các phòng ban", type: "Công văn", priority: "Khẩn", status: "pending_sign", date: "10/06/2024", step: "Chờ ký số" },
  { id: "QĐ-2024/012", title: "Quyết định bổ nhiệm nhân sự phòng IT", to: "Phòng Nhân sự", type: "Quyết định", priority: "Thường", status: "issued", date: "09/06/2024", step: "Đã phát hành" },
  { id: "TB-2024/034", title: "Thông báo họp Ban lãnh đạo tháng 6", to: "Toàn đơn vị", type: "Thông báo", priority: "Thường", status: "draft", date: "08/06/2024", step: "Soạn thảo" },
  { id: "BC-2024/021", title: "Báo cáo tình hình hoạt động tháng 5/2024", to: "UBND Tỉnh", type: "Báo cáo", priority: "Thường", status: "approved", date: "07/06/2024", step: "Đã phê duyệt" },
  { id: "TT-2024/008", title: "Tờ trình đề nghị phê duyệt đầu tư CNTT", to: "Giám đốc Sở", type: "Tờ trình", priority: "Quan trọng", status: "reviewing", date: "06/06/2024", step: "Đang xem xét" },
];

const statusConf: Record<string, { color: string; label: string }> = {
  draft: { color: "bg-gray-100 text-gray-600", label: "Soạn thảo" },
  reviewing: { color: "bg-blue-100 text-blue-700", label: "Đang xem xét" },
  approved: { color: "bg-teal-100 text-teal-700", label: "Đã phê duyệt" },
  pending_sign: { color: "bg-amber-100 text-amber-700", label: "Chờ ký số" },
  issued: { color: "bg-green-100 text-green-700", label: "Đã phát hành" },
};

const workflowSteps = ["Soạn thảo", "Trưởng phòng duyệt", "Lãnh đạo phê duyệt", "Ký số", "Phát hành", "Lưu trữ"];

export default function DocumentOutgoing() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const filtered = docs.filter(d =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.id.toLowerCase().includes(search.toLowerCase())
  );

  const getStepIndex = (status: string) => {
    const map: Record<string, number> = { draft: 0, reviewing: 1, approved: 2, pending_sign: 3, issued: 4 };
    return map[status] ?? 0;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Văn bản đi</h1>
          <p className="text-gray-500 text-sm mt-0.5">Soạn thảo, phê duyệt và phát hành văn bản</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Soạn văn bản mới
        </button>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-5 gap-3 mb-5">
        {[
          { label: "Soạn thảo", count: docs.filter(d => d.status === "draft").length, step: 0 },
          { label: "Đang xem xét", count: docs.filter(d => d.status === "reviewing").length, step: 1 },
          { label: "Đã phê duyệt", count: docs.filter(d => d.status === "approved").length, step: 2 },
          { label: "Chờ ký số", count: docs.filter(d => d.status === "pending_sign").length, step: 3 },
          { label: "Đã phát hành", count: docs.filter(d => d.status === "issued").length, step: 4 },
        ].map((s, i) => (
          <motion.div key={i} className="bg-white rounded-xl border border-gray-200 p-3"
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}>
            <div className="text-xl font-bold text-gray-800">{s.count}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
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
              placeholder="Tìm kiếm..." className="bg-transparent text-sm outline-none flex-1 placeholder-gray-400" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
                <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
                <th className="text-left px-4 py-3 font-medium">Gửi tới</th>
                <th className="text-left px-4 py-3 font-medium">Quy trình</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Ngày</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc, i) => {
                const sc = statusConf[doc.status];
                const step = getStepIndex(doc.status);
                return (
                  <motion.tr key={doc.id} className="border-t border-gray-50 hover:bg-gray-50"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                    <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{doc.id}</td>
                    <td className="px-4 py-3">
                      <div className="text-gray-800 font-medium truncate max-w-[220px]">{doc.title}</div>
                      <div className="text-xs text-gray-400">{doc.type}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{doc.to}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5">
                        {workflowSteps.slice(0, 5).map((_, si) => (
                          <div key={si} className={`h-1.5 rounded-full flex-1 max-w-[16px] ${si <= step ? "bg-blue-500" : "bg-gray-200"}`} />
                        ))}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">{workflowSteps[step]}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sc.color}`}>{sc.label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{doc.date}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1"><Eye className="w-3 h-3" /> Xem</button>
                        {doc.status === "pending_sign" && (
                          <button onClick={() => navigate("/signature/placement")} className="text-xs text-blue-600 flex items-center gap-1">
                            <PenTool className="w-3 h-3" /> Ký số
                          </button>
                        )}
                        {doc.status === "approved" && (
                          <button className="text-xs text-green-600 flex items-center gap-1"><Send className="w-3 h-3" /> Phát hành</button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Create Doc Modal */}
      {showCreate && (
        <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <motion.div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl"
            initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Soạn văn bản mới</h3>
              <button onClick={() => setShowCreate(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Loại văn bản</label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    {["Công văn", "Quyết định", "Thông báo", "Báo cáo", "Tờ trình"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Mức độ ưu tiên</label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    {["Thường", "Quan trọng", "Khẩn"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Tiêu đề văn bản</label>
                <input className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="Nhập tiêu đề..." />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Gửi tới</label>
                <input className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="Tên cơ quan, phòng ban..." />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Nội dung tóm tắt</label>
                <textarea rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none" placeholder="Tóm tắt nội dung..." />
              </div>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm">Hủy</button>
              <button className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">Tạo & Chuyển duyệt</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
