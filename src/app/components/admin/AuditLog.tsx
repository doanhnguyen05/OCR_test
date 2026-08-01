import { useState } from "react";
import { motion } from "motion/react";
import { Search, Activity, Shield, AlertTriangle, User, Download, Eye, X } from "lucide-react";

interface LogEntry {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  resource: string;
  ip: string;
  status: "success" | "warning" | "error";
  detail: string;
}

const LOGS: LogEntry[] = [
  { id: "1", timestamp: "10/06/2024 14:32:15", user: "Nguyễn T. Cường", role: "Admin", action: "LOGIN", resource: "Hệ thống", ip: "192.168.1.10", status: "success", detail: "Đăng nhập thành công" },
  { id: "2", timestamp: "10/06/2024 14:35:02", user: "Lê V. Chiến", role: "VTDV", action: "CREATE_DOC", resource: "CV-2024/062", ip: "192.168.1.15", status: "success", detail: "Tạo công văn đi mới" },
  { id: "3", timestamp: "10/06/2024 13:58:44", user: "Trần T. Mai", role: "TP", action: "APPROVE", resource: "ĐT-2024/152", ip: "192.168.1.22", status: "success", detail: "Phê duyệt công văn đến" },
  { id: "4", timestamp: "10/06/2024 13:20:11", user: "Unknown", role: "—", action: "LOGIN_FAIL", resource: "Hệ thống", ip: "203.113.45.10", status: "error", detail: "Đăng nhập thất bại - sai mật khẩu (3 lần)" },
  { id: "5", timestamp: "10/06/2024 12:45:30", user: "Phạm T. Hoa", role: "LD", action: "SIGN", resource: "CV-2024/058", ip: "192.168.1.30", status: "success", detail: "Ký số điện tử thành công" },
  { id: "6", timestamp: "10/06/2024 11:30:20", user: "Nguyễn T. Cường", role: "Admin", action: "DELETE_USER", resource: "user_045", ip: "192.168.1.10", status: "warning", detail: "Xóa tài khoản người dùng" },
  { id: "7", timestamp: "10/06/2024 10:15:55", user: "Hệ thống", role: "SYSTEM", action: "OCR_PROCESS", resource: "ĐT-2024/151", ip: "127.0.0.1", status: "success", detail: "OCR xử lý thành công (độ chính xác 94%)" },
  { id: "8", timestamp: "10/06/2024 09:05:40", user: "Lê V. Chiến", role: "VTDV", action: "EXPORT", resource: "Báo cáo tháng 6", ip: "192.168.1.15", status: "warning", detail: "Xuất báo cáo dữ liệu nhạy cảm" },
  { id: "9", timestamp: "09/06/2024 17:45:12", user: "Hệ thống", role: "SYSTEM", action: "BACKUP", resource: "Database", ip: "127.0.0.1", status: "success", detail: "Sao lưu dữ liệu tự động hoàn thành" },
  { id: "10", timestamp: "09/06/2024 16:20:08", user: "Trần T. Mai", role: "VTPB", action: "UPDATE_PERMISSION", resource: "user_012", ip: "192.168.1.22", status: "error", detail: "Không đủ quyền thực hiện hành động này" },
];

const statusConfig = {
  success: { label: "Thành công", color: "bg-green-100 text-green-700" },
  warning: { label: "Cảnh báo", color: "bg-amber-100 text-amber-700" },
  error: { label: "Lỗi", color: "bg-red-100 text-red-700" },
};

const actionIcon = (action: string) => {
  if (action.includes("LOGIN")) return <User className="w-3.5 h-3.5" />;
  if (action.includes("SIGN") || action.includes("APPROVE")) return <Shield className="w-3.5 h-3.5" />;
  if (action.includes("DELETE") || action.includes("FAIL")) return <AlertTriangle className="w-3.5 h-3.5" />;
  return <Activity className="w-3.5 h-3.5" />;
};

export default function AuditLog() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "success" | "warning" | "error">("all");
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  const filtered = LOGS
    .filter(l => statusFilter === "all" || l.status === statusFilter)
    .filter(l => !search || l.user.toLowerCase().includes(search.toLowerCase()) || l.action.toLowerCase().includes(search.toLowerCase()) || l.resource.toLowerCase().includes(search.toLowerCase()));

  const exportLogs = () => {
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [
      ["Thời gian", "Người dùng", "Vai trò", "Hành động", "Tài nguyên", "IP", "Kết quả", "Mô tả"],
      ...filtered.map(log => [log.timestamp, log.user, log.role, log.action, log.resource, log.ip, statusConfig[log.status].label, log.detail]),
    ];
    const csv = "\uFEFF" + rows.map(row => row.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "nhat-ky-he-thong.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Nhật ký Hệ thống</h1>
        <p className="text-gray-500 text-sm mt-0.5">Audit log · Theo dõi hoạt động · Bảo mật</p>
      </motion.div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Tổng sự kiện hôm nay", value: LOGS.length, icon: <Activity className="w-5 h-5" />, color: "bg-blue-100 text-blue-600" },
          { label: "Cảnh báo bảo mật", value: LOGS.filter(l => l.status === "warning" || l.status === "error").length, icon: <AlertTriangle className="w-5 h-5" />, color: "bg-amber-100 text-amber-600" },
          { label: "Đăng nhập thất bại", value: LOGS.filter(l => l.action === "LOGIN_FAIL").length, icon: <Shield className="w-5 h-5" />, color: "bg-red-100 text-red-600" },
        ].map((s, i) => (
          <motion.div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.06 }}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${s.color}`}>{s.icon}</div>
            <div className="text-2xl font-bold text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div className="flex gap-1">
            {(["all", "success", "warning", "error"] as const).map(key => (
              <button key={key} onClick={() => setStatusFilter(key)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium ${statusFilter === key ? "bg-gray-800 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                {key === "all" ? "Tất cả" : statusConfig[key].label}
              </button>
            ))}
          </div>
          <button type="button" onClick={exportLogs} className="flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-800 ml-auto">
            <Download className="w-4 h-4" /> Xuất log
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs">
              <th className="text-left px-5 py-3 font-medium">Thời gian</th>
              <th className="text-left px-4 py-3 font-medium">Người dùng</th>
              <th className="text-left px-4 py-3 font-medium">Hành động</th>
              <th className="text-left px-4 py-3 font-medium">Tài nguyên</th>
              <th className="text-left px-4 py-3 font-medium">IP</th>
              <th className="text-left px-4 py-3 font-medium">Mô tả</th>
              <th className="text-left px-4 py-3 font-medium">Kết quả</th>
              <th className="px-4 py-3 font-medium text-center">Xem</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(log => (
              <tr
                key={log.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedLog(log)}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") setSelectedLog(log);
                }}
                className={`border-t border-gray-50 cursor-pointer hover:bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-400 ${log.status === "error" ? "bg-red-50/20" : log.status === "warning" ? "bg-amber-50/20" : ""}`}
              >
                <td className="px-5 py-3 font-mono text-xs text-gray-500">{log.timestamp}</td>
                <td className="px-4 py-3">
                  <div className="text-xs font-medium text-gray-800">{log.user}</div>
                  <div className="text-[10px] text-gray-400">{log.role}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-600">
                    {actionIcon(log.action)} {log.action}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600">{log.resource}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{log.ip}</td>
                <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">{log.detail}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConfig[log.status].color}`}>
                    {statusConfig[log.status].label}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={event => { event.stopPropagation(); setSelectedLog(log); }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    aria-label={`Xem chi tiết sự kiện ${log.action}`}
                    title="Xem chi tiết"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedLog && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/45 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onMouseDown={event => event.target === event.currentTarget && setSelectedLog(null)}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="audit-detail-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Sự kiện #{selectedLog.id}</p>
                <h2 id="audit-detail-title" className="mt-1 text-base font-bold text-gray-900">Chi tiết nhật ký hệ thống</h2>
              </div>
              <button type="button" onClick={() => setSelectedLog(null)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" aria-label="Đóng">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
              {[
                ["Thời gian", selectedLog.timestamp],
                ["Người dùng", `${selectedLog.user} · ${selectedLog.role}`],
                ["Hành động", selectedLog.action],
                ["Tài nguyên", selectedLog.resource],
                ["Địa chỉ IP", selectedLog.ip],
                ["Kết quả", statusConfig[selectedLog.status].label],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
                  <p className="mt-1 break-words text-sm font-medium text-gray-800">{value}</p>
                </div>
              ))}
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 sm:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Mô tả đầy đủ</p>
                <p className="mt-1 text-sm leading-6 text-gray-800">{selectedLog.detail}</p>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </div>
  );
}
