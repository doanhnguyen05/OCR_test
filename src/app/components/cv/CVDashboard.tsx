import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { ClipboardList, Send, CheckCircle, Clock, ArrowRight, AlertCircle } from "lucide-react";
import { CountUp, PulseDot } from "../shared/animations";

const myTasks = [
  { id: "T001", docNo: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB", from: "Bộ TT&TT", deadline: "20/06/2024", priority: "khan", status: "dang_xu_ly", assignedBy: "Lê Văn C" },
  { id: "T002", docNo: "ĐT-2024/151", title: "Thông báo họp Ban lãnh đạo tháng 6", from: "VP UBND", deadline: "15/06/2024", priority: "thuong", status: "cho_nhan", assignedBy: "Lê Văn C" },
  { id: "T003", docNo: "BC-2024/022", title: "Xử lý báo cáo kết quả Q2/2024", from: "KH-TC", deadline: "30/06/2024", priority: "quan_trong", status: "hoan_thanh", assignedBy: "Lê Văn C" },
];

const myDrafts = [
  { id: "D001", docNo: "DT-2024/007", title: "Đề xuất phương án triển khai chữ ký số", type: "Công văn", status: "DU_THAO", date: "10/06/2024" },
  { id: "D002", docNo: "DT-2024/008", title: "Báo cáo tổng kết Q2 phòng CNTT", type: "Báo cáo", status: "CHO_DUYET_PHONG", date: "09/06/2024" },
];

const priorityBadge: Record<string, { label: string; cls: string }> = {
  khan: { label: "Khẩn", cls: "bg-red-100 text-red-600" },
  quan_trong: { label: "Quan trọng", cls: "bg-orange-100 text-orange-600" },
  thuong: { label: "Thường", cls: "bg-gray-100 text-gray-500" },
};

const taskStatus: Record<string, { label: string; cls: string }> = {
  cho_nhan: { label: "Chờ nhận", cls: "bg-amber-100 text-amber-700" },
  dang_xu_ly: { label: "Đang xử lý", cls: "bg-blue-100 text-blue-700" },
  hoan_thanh: { label: "Hoàn thành", cls: "bg-green-100 text-green-700" },
};

const draftStatus: Record<string, { label: string; cls: string }> = {
  DU_THAO: { label: "Bản nháp", cls: "bg-gray-100 text-gray-500" },
  CHO_DUYET_PHONG: { label: "Chờ duyệt TP", cls: "bg-amber-100 text-amber-700" },
  DA_DUYET: { label: "Đã duyệt", cls: "bg-green-100 text-green-700" },
  TRA_LAI: { label: "Trả lại", cls: "bg-red-100 text-red-700" },
};

export default function CVDashboard() {
  const navigate = useNavigate();

  const pending = myTasks.filter(t => t.status !== "hoan_thanh").length;
  const urgent = myTasks.filter(t => t.priority === "khan" && t.status !== "hoan_thanh").length;
  const done = myTasks.filter(t => t.status === "hoan_thanh").length;
  const drafts = myDrafts.length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Dashboard — Chuyên viên</h1>
        <p className="text-gray-500 text-sm mt-0.5">Nhiệm vụ được giao · Soạn thảo công văn · Tra cứu</p>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Nhiệm vụ đang xử lý", numVal: pending, urgent: pending > 0, icon: <ClipboardList className="w-5 h-5" />, to: "/cv/tasks", color: "bg-blue-100 text-blue-600" },
          { label: "Nhiệm vụ khẩn cấp", numVal: urgent, urgent: urgent > 0, icon: <AlertCircle className="w-5 h-5" />, to: "/cv/tasks", color: "bg-red-100 text-red-600" },
          { label: "Đã hoàn thành", numVal: done, urgent: false, icon: <CheckCircle className="w-5 h-5" />, to: "/cv/tasks", color: "bg-green-100 text-green-600" },
          { label: "Văn bản đang soạn", numVal: drafts, urgent: false, icon: <Send className="w-5 h-5" />, to: "/cv/draft", color: "bg-purple-100 text-purple-600" },
        ].map((k) => (
          <motion.div key={k.label}
            className={`rounded-xl border p-5 cursor-pointer hover:shadow-md transition-all ${k.urgent ? "bg-red-50 border-red-200" : "bg-white border-gray-200"}`}
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }} whileTap={{ scale: 0.97 }} onClick={() => navigate(k.to)}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${k.urgent ? "bg-red-100 text-red-600" : k.color}`}>{k.icon}</div>
            <div className={`text-2xl font-bold ${k.urgent ? "text-red-600" : "text-gray-900"}`}><CountUp to={k.numVal} /></div>
            <div className="text-sm text-gray-600 mt-0.5">{k.label}</div>
            {k.urgent && <div className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Ưu tiên xử lý</div>}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* My tasks */}
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden"
          initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {urgent > 0 && <PulseDot color="bg-red-500" />}
              <h3 className="font-semibold text-gray-800 text-sm">Nhiệm vụ được giao</h3>
            </div>
            <button onClick={() => navigate("/cv/tasks")} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Xem tất cả <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {myTasks.map((t, i) => (
              <motion.div key={t.id} className="px-5 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors"
                initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}
                onClick={() => navigate("/cv/tasks")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-blue-600 font-semibold flex-shrink-0">{t.docNo}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${priorityBadge[t.priority].cls}`}>{priorityBadge[t.priority].label}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-800 truncate">{t.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Từ: {t.from} · Giao bởi: {t.assignedBy} · Hạn: {t.deadline}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${taskStatus[t.status].cls}`}>{taskStatus[t.status].label}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Drafts & quick actions */}
        <div className="space-y-4">
          <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
            initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-sm">Văn bản đang soạn</h3>
              <button onClick={() => navigate("/cv/draft")} className="text-xs text-blue-600 hover:underline">Tất cả</button>
            </div>
            <div className="divide-y divide-gray-50">
              {myDrafts.map((d, i) => (
                <motion.div key={d.id} className="px-4 py-3 hover:bg-gray-50 cursor-pointer"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                  onClick={() => navigate("/cv/draft")}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{d.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{d.type} · {d.date}</p>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${draftStatus[d.status].cls}`}>{draftStatus[d.status].label}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div className="space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <button onClick={() => navigate("/cv/draft")}
              className="w-full bg-blue-600 text-white rounded-xl px-4 py-3 text-sm font-semibold hover:bg-blue-700 flex items-center gap-2">
              <Send className="w-4 h-4" /> Soạn công văn mới
            </button>
            <button onClick={() => navigate("/search")}
              className="w-full border border-gray-200 text-gray-600 rounded-xl px-4 py-3 text-sm font-medium hover:bg-gray-50 flex items-center gap-2">
              <ClipboardList className="w-4 h-4" /> Tra cứu văn bản
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
