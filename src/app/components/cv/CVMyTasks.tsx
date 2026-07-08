import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { ClipboardList, CheckCircle, Clock, X, Save, ChevronDown, ChevronUp, FileText, AlertCircle } from "lucide-react";

interface Task {
  id: string;
  docNo: string;
  title: string;
  from: string;
  deadline: string;
  priority: "khan" | "quan_trong" | "thuong";
  status: "cho_nhan" | "dang_xu_ly" | "hoan_thanh" | "qua_han";
  assignedBy: string;
  assignedDate: string;
  instruction: string;
  result?: string;
}

const INIT_TASKS: Task[] = [
  {
    id: "T001", docNo: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB", from: "Bộ TT&TT",
    deadline: "20/06/2024", priority: "khan", status: "dang_xu_ly", assignedBy: "Lê Văn C",
    assignedDate: "11/06/2024",
    instruction: "Nghiên cứu công văn, lập kế hoạch triển khai, dự trù kinh phí và trình trưởng phòng trước 20/06.",
    result: "Đang soạn thảo kế hoạch triển khai. Dự kiến hoàn thành 18/06.",
  },
  {
    id: "T002", docNo: "ĐT-2024/151", title: "Thông báo họp Ban lãnh đạo tháng 6", from: "VP UBND",
    deadline: "15/06/2024", priority: "thuong", status: "cho_nhan", assignedBy: "Lê Văn C",
    assignedDate: "10/06/2024",
    instruction: "Chuẩn bị tài liệu, nội dung báo cáo cho cuộc họp Ban lãnh đạo ngày 15/06.",
  },
  {
    id: "T003", docNo: "BC-2024/022", title: "Xử lý báo cáo kết quả Q2/2024", from: "KH-TC",
    deadline: "30/06/2024", priority: "quan_trong", status: "hoan_thanh", assignedBy: "Lê Văn C",
    assignedDate: "09/06/2024",
    instruction: "Tổng hợp số liệu Q2, phân tích, soạn báo cáo tổng kết gửi trưởng phòng.",
    result: "Đã hoàn thành báo cáo Q2. Nộp trưởng phòng ngày 08/06/2024.",
  },
  {
    id: "T004", docNo: "CV-2024/033", title: "Rà soát quy trình nghiệp vụ QLVB", from: "Phòng CNTT",
    deadline: "25/06/2024", priority: "thuong", status: "dang_xu_ly", assignedBy: "Lê Văn C",
    assignedDate: "12/06/2024",
    instruction: "Phân tích quy trình hiện tại, đề xuất cải tiến dựa trên Nghị định 30/2020.",
  },
];

const priorityConf: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  khan: { label: "Khẩn", cls: "bg-red-100 text-red-700 border border-red-200", icon: <AlertCircle className="w-3 h-3" /> },
  quan_trong: { label: "Quan trọng", cls: "bg-orange-100 text-orange-700 border border-orange-200", icon: null },
  thuong: { label: "Thường", cls: "bg-gray-100 text-gray-500 border border-gray-200", icon: null },
};

const statusConf: Record<string, { label: string; cls: string }> = {
  cho_nhan: { label: "Chờ nhận", cls: "bg-amber-100 text-amber-700" },
  dang_xu_ly: { label: "Đang xử lý", cls: "bg-blue-100 text-blue-700" },
  hoan_thanh: { label: "Hoàn thành", cls: "bg-green-100 text-green-700" },
  qua_han: { label: "Quá hạn", cls: "bg-red-100 text-red-700" },
};

function TaskDetail({ task, onClose, onUpdate }: {
  task: Task; onClose: () => void; onUpdate: (t: Task) => void;
}) {
  const [result, setResult] = useState(task.result || "");
  const [status, setStatus] = useState(task.status);

  const save = () => onUpdate({ ...task, result, status });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Chi tiết nhiệm vụ</h3>
            <p className="text-xs font-mono text-blue-600 mt-0.5">{task.docNo}</p>
          </div>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">{task.title}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${priorityConf[task.priority].cls}`}>
                {priorityConf[task.priority].icon}{priorityConf[task.priority].label}
              </span>
              <span className="text-xs text-gray-400">Nơi gửi: {task.from}</span>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5">
            <p className="text-xs font-semibold text-blue-700 mb-1">Chỉ đạo từ {task.assignedBy}:</p>
            <p className="text-xs text-blue-800 leading-relaxed">{task.instruction}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-gray-50 rounded-lg p-2.5">
              <p className="text-gray-400 mb-0.5">Ngày giao</p>
              <p className="font-medium text-gray-700">{task.assignedDate}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5">
              <p className="text-gray-400 mb-0.5 flex items-center gap-1"><Clock className="w-3 h-3" /> Hạn hoàn thành</p>
              <p className="font-medium text-gray-700">{task.deadline}</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Trạng thái xử lý</label>
            <div className="grid grid-cols-3 gap-2">
              {(["cho_nhan", "dang_xu_ly", "hoan_thanh"] as const).map(s => (
                <button key={s} onClick={() => setStatus(s)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${status === s ? "bg-blue-600 text-white border-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                  {statusConf[s].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Kết quả / Báo cáo xử lý</label>
            <textarea value={result} onChange={e => setResult(e.target.value)} rows={3}
              placeholder="Mô tả tiến độ, kết quả xử lý, các vấn đề phát sinh..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
        </div>

        <div className="px-6 pb-5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Đóng</button>
          <button onClick={save}
            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> Cập nhật
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function CVMyTasks() {
  const [tasks, setTasks] = useState<Task[]>(INIT_TASKS);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Task | null>(null);

  const filtered = tasks.filter(t => filter === "all" || t.status === filter);

  const stats = {
    all: tasks.length,
    cho_nhan: tasks.filter(t => t.status === "cho_nhan").length,
    dang_xu_ly: tasks.filter(t => t.status === "dang_xu_ly").length,
    hoan_thanh: tasks.filter(t => t.status === "hoan_thanh").length,
  };

  const updateTask = (updated: Task) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    setSelected(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Nhiệm vụ của tôi</h1>
        <p className="text-gray-500 text-sm mt-0.5">Danh sách nhiệm vụ được trưởng phòng giao · Bấm vào để xem chi tiết và cập nhật</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { key: "all", label: "Tổng nhiệm vụ", color: "text-gray-800" },
          { key: "cho_nhan", label: "Chờ nhận", color: "text-amber-700" },
          { key: "dang_xu_ly", label: "Đang xử lý", color: "text-blue-700" },
          { key: "hoan_thanh", label: "Hoàn thành", color: "text-green-700" },
        ].map(s => (
          <motion.div key={s.key} className={`bg-white rounded-xl border border-gray-200 p-3.5 text-center cursor-pointer transition-all ${filter === s.key ? "ring-2 ring-blue-500 shadow-md" : "hover:shadow-sm"}`}
            initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            onClick={() => setFilter(s.key)}>
            <div className={`text-2xl font-bold ${s.color}`}>{stats[s.key as keyof typeof stats]}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
          {[
            { key: "all", label: "Tất cả" },
            { key: "cho_nhan", label: "Chờ nhận" },
            { key: "dang_xu_ly", label: "Đang xử lý" },
            { key: "hoan_thanh", label: "Hoàn thành" },
          ].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === f.key ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {filtered.map((task, i) => (
          <motion.div key={task.id}
            className="bg-white rounded-xl border border-gray-200 px-5 py-4 cursor-pointer hover:shadow-md hover:border-blue-200 transition-all"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            onClick={() => setSelected(task)}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-mono text-xs text-blue-600 font-semibold">{task.docNo}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${priorityConf[task.priority].cls}`}>
                    {priorityConf[task.priority].icon}{priorityConf[task.priority].label}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConf[task.status].cls}`}>
                    {statusConf[task.status].label}
                  </span>
                </div>
                <p className="font-medium text-gray-900 text-sm">{task.title}</p>
                <p className="text-xs text-gray-400 mt-1">Giao bởi {task.assignedBy} · Hạn: {task.deadline}</p>
                {task.result && (
                  <p className="text-xs text-gray-500 mt-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5 truncate">
                    <span className="font-medium">Cập nhật:</span> {task.result}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                {task.status !== "hoan_thanh" && (
                  <div className="flex items-center gap-1 text-xs text-amber-600">
                    <Clock className="w-3 h-3" /> {task.deadline}
                  </div>
                )}
                {task.status === "hoan_thanh" && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
                <button className="text-xs text-blue-600 hover:underline">Xem & Cập nhật →</button>
              </div>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <ClipboardList className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Không có nhiệm vụ nào trong mục này</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && <TaskDetail task={selected} onClose={() => setSelected(null)} onUpdate={updateTask} />}
      </AnimatePresence>
    </div>
  );
}
