import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { Users, Building2, FileText, Bot, Shield, AlertTriangle, Activity } from "lucide-react";
import { GroupedBarChart, AreaChart, LineChart } from "../shared/SVGCharts";
import { CountUp } from "../shared/animations";

const kpis = [
  { label: "Tổng người dùng", value: "48", numericValue: 48, change: "+4", icon: <Users className="w-5 h-5" />, color: "blue", to: "/admin/users" },
  { label: "Phòng ban", value: "12", numericValue: 12, change: "+0", icon: <Building2 className="w-5 h-5" />, color: "teal", to: "/admin/departments" },
  { label: "Tổng văn bản", value: "2,847", numericValue: null, change: "+186", icon: <FileText className="w-5 h-5" />, color: "green", to: "/admin/reports" },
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

const colorMap: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600",
  teal: "bg-teal-100 text-teal-600",
  green: "bg-green-100 text-green-600",
  purple: "bg-purple-100 text-purple-600",
  indigo: "bg-indigo-100 text-indigo-600",
  amber: "bg-amber-100 text-amber-600",
};


export default function AdminDashboard() {
  const navigate = useNavigate();
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Tổng quan Hệ thống — Admin</h1>
        <p className="text-gray-500 text-sm mt-0.5">Giám sát toàn diện: Người dùng · Văn bản · OCR · Chữ ký số</p>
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
    </div>
  );
}
