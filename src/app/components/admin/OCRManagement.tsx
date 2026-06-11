import { useState } from "react";
import { motion } from "motion/react";
import { Bot, RefreshCw, AlertCircle, CheckCircle, Clock, Play, RotateCcw, BarChart2, Settings, Zap } from "lucide-react";

const ocrQueue = [
  { id: "OCR-001", file: "CV-2024-152.pdf", pages: 4, status: "processing", progress: 65, started: "14:28:05", user: "Trần Thị B" },
  { id: "OCR-002", file: "QD-2024-012.pdf", pages: 2, status: "queued", progress: 0, started: "14:29:10", user: "Trần Thị B" },
  { id: "OCR-003", file: "TB-2024-034.pdf", pages: 1, status: "completed", progress: 100, started: "14:15:00", user: "Trần Thị B" },
  { id: "OCR-004", file: "BC-2024-021.pdf", pages: 6, status: "error", progress: 30, started: "13:50:00", user: "Nguyễn Thị C" },
  { id: "OCR-005", file: "TT-2024-008.pdf", pages: 3, status: "completed", progress: 100, started: "13:30:00", user: "Nguyễn Thị C" },
];

const statusConf: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  processing: { label: "Đang xử lý", color: "bg-blue-100 text-blue-700", icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" /> },
  queued: { label: "Chờ xử lý", color: "bg-amber-100 text-amber-700", icon: <Clock className="w-3.5 h-3.5" /> },
  completed: { label: "Hoàn thành", color: "bg-green-100 text-green-700", icon: <CheckCircle className="w-3.5 h-3.5" /> },
  error: { label: "Lỗi", color: "bg-red-100 text-red-700", icon: <AlertCircle className="w-3.5 h-3.5" /> },
};

export default function OCRManagement() {
  const [filter, setFilter] = useState("all");

  const filtered = ocrQueue.filter(j => filter === "all" || j.status === filter);
  const stats = {
    total: ocrQueue.length,
    processing: ocrQueue.filter(j => j.status === "processing").length,
    queued: ocrQueue.filter(j => j.status === "queued").length,
    completed: ocrQueue.filter(j => j.status === "completed").length,
    error: ocrQueue.filter(j => j.status === "error").length,
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Quản lý OCR AI</h1>
        <p className="text-gray-500 text-sm mt-0.5">Giám sát hàng đợi OCR, lỗi và hiệu suất xử lý</p>
      </motion.div>

      {/* Engine status */}
      <motion.div className="bg-white rounded-xl border border-gray-200 p-4 mb-5 flex items-center gap-4"
        initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
          <Zap className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <div className="font-semibold text-gray-900 text-sm">OCR Engine: Tesseract AI + Enhancement</div>
          <div className="text-xs text-green-600 flex items-center gap-1 mt-0.5">
            <div className="w-2 h-2 bg-green-500 rounded-full" /> Đang hoạt động · Ngôn ngữ: Tiếng Việt + English
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-gray-500">Độ chính xác TB</div>
            <div className="font-bold text-gray-900">96.4%</div>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
            <Settings className="w-4 h-4" /> Cấu hình
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3 mb-5">
        {[
          { label: "Tổng jobs", v: stats.total, c: "text-gray-800" },
          { label: "Đang xử lý", v: stats.processing, c: "text-blue-600" },
          { label: "Chờ xử lý", v: stats.queued, c: "text-amber-600" },
          { label: "Hoàn thành", v: stats.completed, c: "text-green-600" },
          { label: "Lỗi", v: stats.error, c: "text-red-600" },
        ].map((s, i) => (
          <motion.div key={i} className="bg-white rounded-xl border border-gray-200 p-3.5 text-center"
            initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.06 }}>
            <div className={`text-2xl font-bold ${s.c}`}>{s.v}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Queue table */}
      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3">
          <h3 className="font-semibold text-gray-900 text-sm">Hàng đợi OCR</h3>
          <div className="flex items-center gap-1 ml-2 bg-gray-50 border border-gray-200 rounded-xl p-1">
            {["all", "processing", "queued", "completed", "error"].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${filter === f ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                {f === "all" ? "Tất cả" : statusConf[f].label}
              </button>
            ))}
          </div>
          <button className="ml-auto flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700">
            <RefreshCw className="w-3.5 h-3.5" /> Làm mới
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs">
              <th className="text-left px-5 py-3 font-medium">Job ID</th>
              <th className="text-left px-4 py-3 font-medium">File</th>
              <th className="text-left px-4 py-3 font-medium">Trang</th>
              <th className="text-left px-4 py-3 font-medium">Tiến độ</th>
              <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
              <th className="text-left px-4 py-3 font-medium">Bắt đầu</th>
              <th className="text-left px-4 py-3 font-medium">Người dùng</th>
              <th className="text-left px-4 py-3 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((job, i) => {
              const sc = statusConf[job.status];
              return (
                <motion.tr key={job.id} className="border-t border-gray-50 hover:bg-gray-50"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td className="px-5 py-3 font-mono text-xs text-gray-600">{job.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{job.file}</td>
                  <td className="px-4 py-3 text-gray-600">{job.pages}</td>
                  <td className="px-4 py-3 w-36">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div className={`h-full rounded-full ${job.status === "error" ? "bg-red-400" : "bg-blue-500"}`}
                          initial={{ width: 0 }} animate={{ width: `${job.progress}%` }} transition={{ duration: 0.8 }} />
                      </div>
                      <span className="text-xs text-gray-500 w-8">{job.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1.5 w-fit text-xs font-medium px-2 py-0.5 rounded-full ${sc.color}`}>
                      {sc.icon} {sc.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 font-mono">{job.started}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{job.user}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {job.status === "error" && (
                        <button className="text-xs text-blue-600 flex items-center gap-1 hover:underline">
                          <RotateCcw className="w-3 h-3" /> Thử lại
                        </button>
                      )}
                      {job.status === "queued" && (
                        <button className="text-xs text-green-600 flex items-center gap-1 hover:underline">
                          <Play className="w-3 h-3" /> Chạy ngay
                        </button>
                      )}
                      {job.status === "completed" && (
                        <button className="text-xs text-gray-500 hover:text-blue-600">Xem KQ</button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
