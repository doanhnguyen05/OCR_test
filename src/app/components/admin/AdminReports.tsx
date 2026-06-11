import { motion } from "motion/react";
import { BarChart2, TrendingUp, FileText, Bot, Shield, Users, Download } from "lucide-react";
import { CountUp } from "../shared/animations";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from "recharts";
import { GroupedBarChart, AreaChart, LineChart } from "../shared/SVGCharts";

const monthlyData = [
  { m: "T1", inbound: 380, outbound: 210, ocr: 320, signs: 280 },
  { m: "T2", inbound: 290, outbound: 175, ocr: 250, signs: 200 },
  { m: "T3", inbound: 450, outbound: 260, ocr: 390, signs: 340 },
  { m: "T4", inbound: 410, outbound: 230, ocr: 360, signs: 310 },
  { m: "T5", inbound: 520, outbound: 300, ocr: 460, signs: 400 },
  { m: "T6", inbound: 480, outbound: 275, ocr: 420, signs: 360 },
];

const userGrowth = [
  { m: "T1", users: 28 }, { m: "T2", users: 32 }, { m: "T3", users: 35 },
  { m: "T4", users: 40 }, { m: "T5", users: 44 }, { m: "T6", users: 48 },
];

const deptDocs = [
  { name: "Phòng CNTT", value: 32, color: "#3b82f6" },
  { name: "VT-LT", value: 45, color: "#10b981" },
  { name: "KH-TC", value: 28, color: "#f59e0b" },
  { name: "Nhân sự", value: 18, color: "#8b5cf6" },
  { name: "HCTH", value: 22, color: "#ef4444" },
];

const ocrAccuracy = [
  { m: "T1", acc: 88 }, { m: "T2", acc: 90 }, { m: "T3", acc: 92 },
  { m: "T4", acc: 91 }, { m: "T5", acc: 94 }, { m: "T6", acc: 95 },
];

export default function AdminReports() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Báo cáo Thống kê</h1>
            <p className="text-gray-500 text-sm mt-0.5">Tổng hợp · Phân tích · Xu hướng hệ thống</p>
          </div>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <Download className="w-4 h-4" /> Xuất báo cáo
          </button>
        </div>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Tổng văn bản (T6)", value: "2,847", change: "+186", icon: <FileText className="w-5 h-5" />, color: "bg-blue-100 text-blue-600" },
          { label: "OCR jobs (T6)", value: "420", change: "+34", icon: <Bot className="w-5 h-5" />, color: "bg-purple-100 text-purple-600" },
          { label: "Chữ ký số (T6)", value: "360", change: "+28", icon: <Shield className="w-5 h-5" />, color: "bg-green-100 text-green-600" },
          { label: "Người dùng mới", value: "4", change: "+4", icon: <Users className="w-5 h-5" />, color: "bg-amber-100 text-amber-600" },
        ].map((k, i) => (
          <motion.div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }} whileTap={{ scale: 0.97 }}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${k.color}`}>{k.icon}</div>
            <div className="text-2xl font-bold text-gray-900">
              {k.value.includes(",") ? k.value : <CountUp to={parseInt(k.value)} />}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">{k.label}</div>
            <div className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> {k.change} so với tháng trước
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Văn bản đến / đi theo tháng</h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#3b82f6" }} />Văn bản đến</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Văn bản đi</span>
          </div>
          <GroupedBarChart
            data={monthlyData}
            series={[
              { key: "inbound", label: "Văn bản đến", color: "#3b82f6" },
              { key: "outbound", label: "Văn bản đi", color: "#10b981" },
            ]}
            height={260}
          />
        </motion.div>
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Phân bổ theo phòng ban</h3>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={deptDocs} cx="50%" cy="50%" outerRadius={60} dataKey="value" paddingAngle={2}>
                {deptDocs.map(e => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {deptDocs.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-600">{d.name}</span>
                </div>
                <span className="font-medium text-gray-700">{d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Tăng trưởng người dùng</h3>
          <AreaChart
            data={userGrowth}
            series={[{ key: "users", label: "Người dùng", color: "#3b82f6" }]}
            height={210}
          />
        </motion.div>
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Độ chính xác OCR theo tháng (%)</h3>
          <LineChart
            data={ocrAccuracy}
            series={[{ key: "acc", label: "Độ chính xác", color: "#8b5cf6" }]}
            height={210}
            yMin={80}
            yMax={100}
            yUnit="%"
          />
        </motion.div>
      </div>
    </div>
  );
}
