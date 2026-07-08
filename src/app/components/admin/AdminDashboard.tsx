import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { Users, Building2, FileText, Bot, Shield, AlertTriangle, Activity, Download, TrendingUp, BarChart2 } from "lucide-react";
import { GroupedBarChart, AreaChart, LineChart } from "../shared/SVGCharts";
import { CountUp } from "../shared/animations";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const kpis = [
  { label: "Tổng người dùng", value: "48", numericValue: 48, change: "+4", icon: <Users className="w-5 h-5" />, color: "blue", to: "/admin/users" },
  { label: "Phòng ban", value: "12", numericValue: 12, change: "+0", icon: <Building2 className="w-5 h-5" />, color: "teal", to: "/admin/departments" },
  { label: "Tổng văn bản", value: "2,847", numericValue: null, change: "+186", icon: <FileText className="w-5 h-5" />, color: "green", to: "/admin/dashboard" },
  { label: "OCR jobs hôm nay", value: "34", numericValue: 34, change: "+12", icon: <Bot className="w-5 h-5" />, color: "purple", to: "/admin/ocr" },
  { label: "Chữ ký số tháng này", value: "312", numericValue: 312, change: "+24", icon: <Shield className="w-5 h-5" />, color: "indigo", to: "/admin/certificates" },
  { label: "Sự kiện nhật ký", value: "1,204", numericValue: null, change: "+89", icon: <AlertTriangle className="w-5 h-5" />, color: "amber", to: "/admin/audit" },
];

const monthlyDocs = [
  { m: "T1", docs: 380, ocr: 320, signs: 280 },
  { m: "T2", docs: 290, ocr: 250, signs: 200 },
  { m: "T3", docs: 450, ocr: 390, signs: 340 },
  { m: "T4", docs: 410, ocr: 360, signs: 310 },
  { m: "T5", docs: 520, ocr: 460, signs: 400 },
  { m: "T6", docs: 480, ocr: 420, signs: 360 },
];

const userGrowth = [
  { m: "T1", users: 28 }, { m: "T2", users: 32 }, { m: "T3", users: 35 },
  { m: "T4", users: 40 }, { m: "T5", users: 44 }, { m: "T6", users: 48 },
];

const systemUsage = [
  { t: "00:00", cpu: 12, mem: 40 }, { t: "04:00", cpu: 8, mem: 38 }, { t: "08:00", cpu: 45, mem: 55 },
  { t: "12:00", cpu: 78, mem: 68 }, { t: "16:00", cpu: 65, mem: 62 }, { t: "20:00", cpu: 35, mem: 50 },
];

const monthlyInOut = [
  { m: "T1", inbound: 380, outbound: 210, ocr: 320, signs: 280 },
  { m: "T2", inbound: 290, outbound: 175, ocr: 250, signs: 200 },
  { m: "T3", inbound: 450, outbound: 260, ocr: 390, signs: 340 },
  { m: "T4", inbound: 410, outbound: 230, ocr: 360, signs: 310 },
  { m: "T5", inbound: 520, outbound: 300, ocr: 460, signs: 400 },
  { m: "T6", inbound: 480, outbound: 275, ocr: 420, signs: 360 },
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

const colorMap: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600",
  teal: "bg-teal-100 text-teal-600",
  green: "bg-green-100 text-green-600",
  purple: "bg-purple-100 text-purple-600",
  indigo: "bg-indigo-100 text-indigo-600",
  amber: "bg-amber-100 text-amber-600",
};

type Tab = "overview" | "reports";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("overview");

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Tổng quan Hệ thống — Admin</h1>
            <p className="text-gray-500 text-sm mt-0.5">Giám sát toàn diện: Người dùng · Văn bản · OCR · Chữ ký số</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
              <button onClick={() => setTab("overview")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === "overview" ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                <Activity className="w-3.5 h-3.5" /> Tổng quan
              </button>
              <button onClick={() => setTab("reports")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === "reports" ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                <BarChart2 className="w-3.5 h-3.5" /> Báo cáo thống kê
              </button>
            </div>
            {tab === "reports" && (
              <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700">
                <Download className="w-4 h-4" /> Xuất báo cáo
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        {kpis.map((k, i) => (
          <motion.div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-all group"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.06, type: "spring", stiffness: 400, damping: 25 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }} whileTap={{ scale: 0.97 }} onClick={() => navigate(k.to)}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${colorMap[k.color]}`}>{k.icon}</div>
            <div className="text-xl font-bold text-gray-900">{k.numericValue !== null ? <CountUp to={k.numericValue!} /> : k.value}</div>
            <div className="text-xs text-gray-500 mt-0.5 leading-tight">{k.label}</div>
            <div className="text-xs text-green-600 font-medium mt-1">{k.change} tháng này</div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "overview" && (
          <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-800">Thống kê văn bản - OCR - Chữ ký số (6 tháng)</h3>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-blue-500 rounded-sm inline-block" /> Văn bản</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-purple-500 rounded-sm inline-block" /> OCR</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm inline-block" /> Chữ ký số</span>
                  </div>
                </div>
                <GroupedBarChart data={monthlyDocs} xKey="m" series={[
                  { key: "docs", label: "Văn bản", color: "#3b82f6" },
                  { key: "ocr", label: "OCR", color: "#8b5cf6" },
                  { key: "signs", label: "Chữ ký số", color: "#10b981" },
                ]} height={260} />
              </motion.div>
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
                <h3 className="font-semibold text-gray-800 mb-4">Tăng trưởng người dùng</h3>
                <AreaChart data={userGrowth} xKey="m" series={[{ key: "users", label: "Người dùng", color: "#3b82f6" }]} height={260} />
              </motion.div>
            </div>
            <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
              initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-gray-500" />
                <h3 className="font-semibold text-gray-800">Tải hệ thống theo giờ (hôm nay)</h3>
                <div className="ml-auto flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2 bg-blue-500 rounded-sm inline-block" /> CPU</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2 bg-green-500 rounded-sm inline-block" /> Memory</span>
                </div>
              </div>
              <LineChart data={systemUsage} xKey="t"
                series={[{ key: "cpu", label: "CPU", color: "#3b82f6" }, { key: "mem", label: "Memory", color: "#10b981" }]}
                yMin={0} yMax={100} yUnit="%" height={160} />
            </motion.div>
          </motion.div>
        )}

        {tab === "reports" && (
          <motion.div key="reports" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Tổng văn bản (T6)", value: "2,847", numVal: null as number | null, change: "+186", icon: <FileText className="w-5 h-5" />, color: "bg-blue-100 text-blue-600" },
                { label: "OCR jobs (T6)", value: "420", numVal: 420, change: "+34", icon: <Bot className="w-5 h-5" />, color: "bg-purple-100 text-purple-600" },
                { label: "Chữ ký số (T6)", value: "360", numVal: 360, change: "+28", icon: <Shield className="w-5 h-5" />, color: "bg-green-100 text-green-600" },
                { label: "Người dùng mới", value: "4", numVal: 4, change: "+4", icon: <Users className="w-5 h-5" />, color: "bg-amber-100 text-amber-600" },
              ].map((k, i) => (
                <motion.div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4"
                  initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
                  whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${k.color}`}>{k.icon}</div>
                  <div className="text-2xl font-bold text-gray-900">{k.numVal !== null ? <CountUp to={k.numVal!} /> : k.value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{k.label}</div>
                  <div className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {k.change} so với tháng trước
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Văn bản đến / đi theo tháng</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#3b82f6" }} />Văn bản đến</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Văn bản đi</span>
                </div>
                <GroupedBarChart data={monthlyInOut} series={[
                  { key: "inbound", label: "Văn bản đến", color: "#3b82f6" },
                  { key: "outbound", label: "Văn bản đi", color: "#10b981" },
                ]} height={260} />
              </motion.div>
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Phân bổ theo phòng ban</h3>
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Tăng trưởng người dùng</h3>
                <AreaChart data={userGrowth} series={[{ key: "users", label: "Người dùng", color: "#3b82f6" }]} height={210} />
              </motion.div>
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Độ chính xác OCR theo tháng (%)</h3>
                <LineChart data={ocrAccuracy} series={[{ key: "acc", label: "Độ chính xác", color: "#8b5cf6" }]}
                  height={210} yMin={80} yMax={100} yUnit="%" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
