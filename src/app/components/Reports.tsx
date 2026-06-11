import { motion } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { Download, TrendingUp, TrendingDown, FileText, Shield, Users, Clock } from "lucide-react";

const monthData = [
  { name: "T1", incoming: 120, outgoing: 85, signed: 78 },
  { name: "T2", incoming: 98, outgoing: 72, signed: 65 },
  { name: "T3", incoming: 145, outgoing: 103, signed: 95 },
  { name: "T4", incoming: 132, outgoing: 91, signed: 88 },
  { name: "T5", incoming: 158, outgoing: 115, signed: 108 },
  { name: "T6", incoming: 148, outgoing: 86, signed: 80 },
];

const deptData = [
  { name: "Ban GĐ", docs: 45 }, { name: "CNTT", docs: 32 },
  { name: "Văn thư", docs: 89 }, { name: "KH-TC", docs: 56 }, { name: "NS", docs: 28 },
];

const typeData = [
  { name: "Công văn", value: 42, color: "#3b82f6" },
  { name: "Quyết định", value: 18, color: "#8b5cf6" },
  { name: "Thông báo", value: 25, color: "#10b981" },
  { name: "Báo cáo", value: 15, color: "#f59e0b" },
];

const processingTime = [
  { name: "T1", avg: 2.4 }, { name: "T2", avg: 2.1 }, { name: "T3", avg: 1.8 },
  { name: "T4", avg: 1.5 }, { name: "T5", avg: 1.3 }, { name: "T6", avg: 1.1 },
];

export default function Reports() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Báo cáo & Thống kê</h1>
          <p className="text-gray-500 text-sm mt-0.5">Thống kê 6 tháng đầu năm 2024</p>
        </div>
        <button className="flex items-center gap-2 border border-gray-200 bg-white text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
          <Download className="w-4 h-4" /> Xuất báo cáo
        </button>
      </motion.div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Tổng văn bản đến", value: "801", change: "+15%", up: true, icon: <FileText className="w-5 h-5" /> },
          { label: "Tổng văn bản đi", value: "552", change: "+8%", up: true, icon: <FileText className="w-5 h-5" /> },
          { label: "Văn bản đã ký số", value: "514", change: "+24%", up: true, icon: <Shield className="w-5 h-5" /> },
          { label: "Thời gian xử lý TB", value: "1.1 ngày", change: "-54%", up: false, icon: <Clock className="w-5 h-5" /> },
        ].map((card, i) => (
          <motion.div key={i} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}>
            <div className="flex items-start justify-between mb-2">
              <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">{card.icon}</div>
              <span className={`text-xs font-medium flex items-center gap-0.5 ${card.up ? "text-green-600" : "text-blue-600"}`}>
                {card.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {card.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{card.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3 className="font-semibold text-gray-800 mb-4">Thống kê văn bản theo tháng</h3>
          <ResponsiveContainer width="100%" height={285}>
            <BarChart data={monthData} barSize={14} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Bar dataKey="incoming" name="Văn bản đến" fill="#3b82f6" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="outgoing" name="Văn bản đi" fill="#10b981" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="signed" name="Đã ký số" fill="#8b5cf6" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="font-semibold text-gray-800 mb-4">Phân loại văn bản</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={typeData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                {typeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {typeData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-gray-600">{d.name} ({d.value}%)</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="font-semibold text-gray-800 mb-4">Thời gian xử lý trung bình (ngày)</h3>
          <ResponsiveContainer width="100%" height={235}>
            <AreaChart data={processingTime}>
              <defs>
                <linearGradient id="timeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Area type="monotone" dataKey="avg" stroke="#3b82f6" strokeWidth={2} fill="url(#timeGrad)" name="Trung bình (ngày)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
          <h3 className="font-semibold text-gray-800 mb-4">Văn bản theo phòng ban</h3>
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={deptData} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={55} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Bar dataKey="docs" name="Số văn bản" fill="#3b82f6" radius={[0, 3, 3, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
