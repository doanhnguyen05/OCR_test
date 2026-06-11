import { useState } from "react";
import { motion } from "motion/react";
import { Search, Filter, Download, AlertCircle, CheckCircle, Shield, User, FileText, Settings, ChevronDown } from "lucide-react";

const logs = [
  { id: 1, time: "10/06/2024 14:32:05", user: "nvana", action: "SIGN_DOCUMENT", target: "CV-2024/058", ip: "192.168.1.101", status: "success", detail: "Ký số văn bản CV-2024/058 bằng USB Token" },
  { id: 2, time: "10/06/2024 14:15:20", user: "tthib", action: "LOGIN", target: "Hệ thống", ip: "192.168.1.105", status: "success", detail: "Đăng nhập thành công" },
  { id: 3, time: "10/06/2024 13:50:11", user: "unknown", action: "LOGIN_FAILED", target: "Hệ thống", ip: "10.0.0.45", status: "error", detail: "Sai mật khẩu 3 lần liên tiếp" },
  { id: 4, time: "10/06/2024 11:22:33", user: "lvanc", action: "APPROVE_DOCUMENT", target: "QĐ-2024/012", ip: "192.168.1.108", status: "success", detail: "Phê duyệt quyết định QĐ-2024/012" },
  { id: 5, time: "10/06/2024 10:05:44", user: "vthif", action: "CREATE_USER", target: "pthid", ip: "192.168.1.100", status: "success", detail: "Tạo tài khoản người dùng mới: pthid" },
  { id: 6, time: "10/06/2024 09:30:00", user: "nvana", action: "VALIDATE_CERT", target: "CERT-3AF2", ip: "192.168.1.101", status: "success", detail: "Xác minh chứng thư số 3A:F2:8B:1C" },
  { id: 7, time: "09/06/2024 16:45:22", user: "tthib", action: "UPLOAD_DOCUMENT", target: "BC-2024/021", ip: "192.168.1.105", status: "success", detail: "Tải lên văn bản BC-2024/021.pdf" },
  { id: 8, time: "09/06/2024 15:10:05", user: "pthid", action: "ACCESS_DENIED", target: "/admin/settings", ip: "192.168.1.112", status: "warning", detail: "Truy cập bị từ chối: không đủ quyền" },
  { id: 9, time: "09/06/2024 14:00:00", user: "lvanc", action: "REVOKE_CERT", target: "CERT-4FC3", ip: "192.168.1.108", status: "success", detail: "Thu hồi chứng thư số 4F:C3:7A:8D" },
  { id: 10, time: "09/06/2024 11:30:00", user: "vthif", action: "CONFIG_CHANGE", target: "OCR_SETTINGS", ip: "192.168.1.100", status: "success", detail: "Cập nhật cấu hình OCR Engine" },
];

const actionConfig: Record<string, { label: string; icon: JSX.Element; color: string }> = {
  SIGN_DOCUMENT: { label: "Ký số", icon: <Shield className="w-3.5 h-3.5" />, color: "bg-blue-100 text-blue-700" },
  LOGIN: { label: "Đăng nhập", icon: <User className="w-3.5 h-3.5" />, color: "bg-green-100 text-green-700" },
  LOGIN_FAILED: { label: "Đăng nhập thất bại", icon: <AlertCircle className="w-3.5 h-3.5" />, color: "bg-red-100 text-red-700" },
  APPROVE_DOCUMENT: { label: "Phê duyệt", icon: <CheckCircle className="w-3.5 h-3.5" />, color: "bg-teal-100 text-teal-700" },
  CREATE_USER: { label: "Tạo người dùng", icon: <User className="w-3.5 h-3.5" />, color: "bg-purple-100 text-purple-700" },
  VALIDATE_CERT: { label: "Xác minh chứng thư", icon: <Shield className="w-3.5 h-3.5" />, color: "bg-indigo-100 text-indigo-700" },
  UPLOAD_DOCUMENT: { label: "Tải văn bản", icon: <FileText className="w-3.5 h-3.5" />, color: "bg-gray-100 text-gray-600" },
  ACCESS_DENIED: { label: "Bị từ chối", icon: <AlertCircle className="w-3.5 h-3.5" />, color: "bg-amber-100 text-amber-700" },
  REVOKE_CERT: { label: "Thu hồi chứng thư", icon: <Shield className="w-3.5 h-3.5" />, color: "bg-orange-100 text-orange-700" },
  CONFIG_CHANGE: { label: "Thay đổi cấu hình", icon: <Settings className="w-3.5 h-3.5" />, color: "bg-gray-100 text-gray-600" },
};

export default function AuditLog() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered = logs.filter(l =>
    (filterStatus === "all" || l.status === filterStatus) &&
    (l.user.includes(search) || l.action.toLowerCase().includes(search.toLowerCase()) || l.detail.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Nhật ký hệ thống</h1>
          <p className="text-gray-500 text-sm mt-0.5">Theo dõi mọi hoạt động trong hệ thống</p>
        </div>
        <button className="flex items-center gap-2 border border-gray-200 bg-white text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
          <Download className="w-4 h-4" /> Xuất báo cáo
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: "Tổng thao tác hôm nay", value: logs.filter(l => l.time.startsWith("10/06")).length, color: "text-blue-600" },
          { label: "Thành công", value: logs.filter(l => l.status === "success").length, color: "text-green-600" },
          { label: "Cảnh báo", value: logs.filter(l => l.status === "warning").length, color: "text-amber-600" },
          { label: "Lỗi / Thất bại", value: logs.filter(l => l.status === "error").length, color: "text-red-600" },
        ].map((s, i) => (
          <motion.div key={i} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-xs">
            <Search className="w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Tìm kiếm..." className="bg-transparent text-sm outline-none flex-1 placeholder-gray-400" />
          </div>
          <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
            {["all", "success", "warning", "error"].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${filterStatus === s ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                {s === "all" ? "Tất cả" : s === "success" ? "Thành công" : s === "warning" ? "Cảnh báo" : "Lỗi"}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-left px-5 py-3 font-medium">Thời gian</th>
                <th className="text-left px-4 py-3 font-medium">Người dùng</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
                <th className="text-left px-4 py-3 font-medium">Đối tượng</th>
                <th className="text-left px-4 py-3 font-medium">IP</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Mô tả</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => {
                const ac = actionConfig[log.action] || { label: log.action, icon: <Settings className="w-3.5 h-3.5" />, color: "bg-gray-100 text-gray-600" };
                return (
                  <motion.tr key={log.id} className="border-t border-gray-50 hover:bg-gray-50"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                    <td className="px-5 py-3 font-mono text-xs text-gray-500">{log.time}</td>
                    <td className="px-4 py-3 font-medium text-gray-700">{log.user}</td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1.5 w-fit px-2 py-0.5 rounded-full text-xs font-medium ${ac.color}`}>
                        {ac.icon} {ac.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs font-mono">{log.target}</td>
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{log.ip}</td>
                    <td className="px-4 py-3">
                      <span className={`w-2 h-2 rounded-full inline-block mr-1.5 ${log.status === "success" ? "bg-green-500" : log.status === "warning" ? "bg-amber-500" : "bg-red-500"}`} />
                      <span className={`text-xs ${log.status === "success" ? "text-green-600" : log.status === "warning" ? "text-amber-600" : "text-red-600"}`}>
                        {log.status === "success" ? "Thành công" : log.status === "warning" ? "Cảnh báo" : "Lỗi"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">{log.detail}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
