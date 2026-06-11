import { motion } from "motion/react";
import { useNavigate } from "react-router";
import {
  FileInput, FileOutput, Clock, CheckCircle, AlertCircle, TrendingUp,
  PenTool, Shield, ArrowRight, Users, FileText, BarChart2, Calendar
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const barData = [
  { name: "T1", den: 42, di: 28 }, { name: "T2", den: 38, di: 32 },
  { name: "T3", den: 55, di: 40 }, { name: "T4", den: 48, di: 35 },
  { name: "T5", den: 62, di: 48 }, { name: "T6", den: 58, di: 52 },
];

const pieData = [
  { name: "Đã xử lý", value: 68, color: "#3b82f6" },
  { name: "Đang xử lý", value: 22, color: "#f59e0b" },
  { name: "Chờ duyệt", value: 10, color: "#ef4444" },
];

const recentDocs = [
  { id: "CV-2024/058", title: "Kế hoạch triển khai chữ ký số Q4/2024", type: "Công văn", status: "Chờ ký", priority: "Khẩn", date: "10/06/2024" },
  { id: "QĐ-2024/012", title: "Quyết định bổ nhiệm nhân sự phòng IT", type: "Quyết định", status: "Đang duyệt", priority: "Thường", date: "09/06/2024" },
  { id: "TB-2024/034", title: "Thông báo họp Ban lãnh đạo tháng 6", type: "Thông báo", status: "Đã ký", priority: "Thường", date: "08/06/2024" },
  { id: "BC-2024/021", title: "Báo cáo tình hình hoạt động tháng 5", type: "Báo cáo", status: "Hoàn thành", priority: "Thường", date: "07/06/2024" },
  { id: "CV-2024/057", title: "Công văn phối hợp xây dựng phần mềm", type: "Công văn", status: "Chờ ký", priority: "Quan trọng", date: "06/06/2024" },
];

const statusColor: Record<string, string> = {
  "Chờ ký": "bg-amber-100 text-amber-700",
  "Đang duyệt": "bg-blue-100 text-blue-700",
  "Đã ký": "bg-green-100 text-green-700",
  "Hoàn thành": "bg-gray-100 text-gray-600",
};
const priorityColor: Record<string, string> = {
  "Khẩn": "bg-red-100 text-red-600",
  "Quan trọng": "bg-orange-100 text-orange-600",
  "Thường": "bg-gray-100 text-gray-500",
};

const statCards = [
  { label: "Văn bản đến", value: "148", change: "+12%", icon: <FileInput className="w-5 h-5" />, color: "blue", to: "/documents/incoming" },
  { label: "Văn bản đi", value: "86", change: "+8%", icon: <FileOutput className="w-5 h-5" />, color: "green", to: "/documents/outgoing" },
  { label: "Chờ xử lý", value: "23", change: "-5%", icon: <Clock className="w-5 h-5" />, color: "amber", to: "/documents/incoming" },
  { label: "Đã ký số", value: "312", change: "+24%", icon: <Shield className="w-5 h-5" />, color: "purple", to: "/signature/preview" },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        className="mb-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-xl font-bold text-gray-900">Dashboard tổng quan</h1>
        <p className="text-gray-500 text-sm mt-1">Hệ thống Quản lý Văn bản & Chữ ký số — Ngày 10/06/2024</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition-all cursor-pointer group"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            whileHover={{ y: -2 }}
            onClick={() => navigate(card.to)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                card.color === "blue" ? "bg-blue-100 text-blue-600" :
                card.color === "green" ? "bg-green-100 text-green-600" :
                card.color === "amber" ? "bg-amber-100 text-amber-600" :
                "bg-purple-100 text-purple-600"
              }`}>
                {card.icon}
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                card.change.startsWith("+") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
              }`}>
                {card.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            <div className="text-gray-500 text-sm mt-0.5 flex items-center justify-between">
              {card.label}
              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-blue-600" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.4 }}
      >
        {[
          { label: "Đặt chữ ký", icon: <PenTool className="w-4 h-4" />, to: "/signature/placement", color: "bg-blue-600" },
          { label: "Hồ sơ chữ ký", icon: <Shield className="w-4 h-4" />, to: "/signature/profiles", color: "bg-indigo-600" },
          { label: "Xác thực chữ ký", icon: <CheckCircle className="w-4 h-4" />, to: "/signature/validation", color: "bg-green-600" },
          { label: "Quy trình phê duyệt", icon: <FileText className="w-4 h-4" />, to: "/workflow", color: "bg-purple-600" },
        ].map((a, i) => (
          <button
            key={i}
            onClick={() => navigate(a.to)}
            className={`${a.color} text-white rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity shadow-sm`}
          >
            {a.icon} {a.label}
          </button>
        ))}
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <motion.div
          className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-100"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Thống kê văn bản 6 tháng gần nhất</h3>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-3 h-2 bg-blue-500 rounded-sm inline-block" /> Văn bản đến</span>
              <span className="flex items-center gap-1"><span className="w-3 h-2 bg-green-500 rounded-sm inline-block" /> Văn bản đi</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} barSize={20} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Bar dataKey="den" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="di" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl p-5 border border-gray-100"
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
        >
          <h3 className="font-semibold text-gray-800 mb-4">Trạng thái xử lý</h3>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-600">{d.name}</span>
                </div>
                <span className="font-medium text-gray-800">{d.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent documents */}
      <motion.div
        className="bg-white rounded-xl border border-gray-100 overflow-hidden"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="px-5 py-4 flex items-center justify-between border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Văn bản gần đây cần xử lý</h3>
          <button onClick={() => navigate("/documents/incoming")} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
            Xem tất cả <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
                <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
                <th className="text-left px-4 py-3 font-medium">Loại</th>
                <th className="text-left px-4 py-3 font-medium">Ưu tiên</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Ngày</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {recentDocs.map((doc, i) => (
                <tr key={i} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-600">{doc.id}</td>
                  <td className="px-4 py-3 text-gray-800 max-w-xs truncate">{doc.title}</td>
                  <td className="px-4 py-3 text-gray-600">{doc.type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityColor[doc.priority]}`}>{doc.priority}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[doc.status]}`}>{doc.status}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{doc.date}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => navigate("/signature/placement")}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                      Xem / Ký
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
