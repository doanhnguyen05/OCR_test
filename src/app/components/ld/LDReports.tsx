import { motion } from "motion/react";
import { Download, TrendingUp, CheckSquare, PenTool, FileText, Clock } from "lucide-react";
import { CountUp } from "../shared/animations";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from "recharts";
import { GroupedBarChart, AreaChart, HorizontalGroupedBarChart } from "../shared/SVGCharts";
import { useDocuments } from "../../context/DocumentContext";

const monthlyApprovals = [
  { m: "T1", approved: 32, rejected: 2, signed: 28 },
  { m: "T2", approved: 25, rejected: 1, signed: 22 },
  { m: "T3", approved: 41, rejected: 3, signed: 38 },
  { m: "T4", approved: 38, rejected: 2, signed: 35 },
  { m: "T5", approved: 47, rejected: 4, signed: 43 },
  { m: "T6", approved: 44, rejected: 2, signed: 40 },
];

const deptPerformance = [
  { dept: "Phòng CNTT", ontime: 92, late: 8 },
  { dept: "VT-LT", ontime: 98, late: 2 },
  { dept: "KH-TC", ontime: 85, late: 15 },
  { dept: "Nhân sự", ontime: 90, late: 10 },
];

const docTypeDist = [
  { name: "Công văn", value: 45, color: "#3b82f6" },
  { name: "Quyết định", value: 20, color: "#8b5cf6" },
  { name: "Thông báo", value: 25, color: "#10b981" },
  { name: "Báo cáo", value: 10, color: "#f59e0b" },
];

const signTrend = [
  { m: "T1", digital: 28, paper: 12 }, { m: "T2", digital: 22, paper: 10 },
  { m: "T3", digital: 38, paper: 8 }, { m: "T4", digital: 35, paper: 9 },
  { m: "T5", digital: 43, paper: 7 }, { m: "T6", digital: 40, paper: 6 },
];

export default function LDReports() {
  const { inbound, outbound } = useDocuments();

  const totalApproved = outbound.filter(d => d.current_status !== "DU_THAO" && d.current_status !== "CHO_DUYET_PHONG").length;
  const totalSigned = outbound.filter(d => d.current_status === "DA_KY_SO" || d.current_status === "DA_PHAT_HANH" || d.current_status === "DA_GUI").length;
  const pendingApprove = inbound.filter(d => d.current_status === "CHO_DUYET_LD").length;
  const totalInbound = inbound.length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Báo cáo Điều hành</h1>
            <p className="text-gray-500 text-sm mt-0.5">Tổng hợp phê duyệt · Ký số · Hiệu suất phòng ban</p>
          </div>
          <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700">
            <Download className="w-4 h-4" /> Xuất báo cáo PDF
          </button>
        </div>
      </motion.div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Đã phê duyệt (tháng này)", value: totalApproved, icon: <CheckSquare className="w-5 h-5" />, color: "bg-green-100 text-green-600", change: "+15%" },
          { label: "Chữ ký số (tháng này)", value: totalSigned, icon: <PenTool className="w-5 h-5" />, color: "bg-indigo-100 text-indigo-600", change: "+8%" },
          { label: "Chờ phê duyệt hiện tại", value: pendingApprove, icon: <Clock className="w-5 h-5" />, color: "bg-amber-100 text-amber-600", change: "" },
          { label: "Tổng công văn đến", value: totalInbound, icon: <FileText className="w-5 h-5" />, color: "bg-blue-100 text-blue-600", change: "+12%" },
        ].map((k, i) => (
          <motion.div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }} whileTap={{ scale: 0.97 }}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${k.color}`}>{k.icon}</div>
            <div className="text-2xl font-bold text-gray-900"><CountUp to={k.value} /></div>
            <div className="text-xs text-gray-500 mt-0.5">{k.label}</div>
            {k.change && (
              <div className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {k.change} so với tháng trước
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Phê duyệt / Từ chối / Ký số theo tháng</h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Phê duyệt</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#ef4444" }} />Từ chối</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#6366f1" }} />Ký số</span>
          </div>
          <GroupedBarChart
            data={monthlyApprovals}
            series={[
              { key: "approved", label: "Phê duyệt", color: "#10b981" },
              { key: "rejected", label: "Từ chối", color: "#ef4444" },
              { key: "signed", label: "Ký số", color: "#6366f1" },
            ]}
            height={260}
          />
        </motion.div>
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Cơ cấu loại văn bản đi</h3>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={docTypeDist} cx="50%" cy="50%" outerRadius={60} dataKey="value" paddingAngle={2}>
                {docTypeDist.map(e => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {docTypeDist.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-600">{d.name}</span>
                </div>
                <span className="font-medium text-gray-700">{d.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Xu hướng ký số vs ký giấy</h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#6366f1" }} />Ký số điện tử</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#f59e0b" }} />Ký giấy</span>
          </div>
          <AreaChart
            data={signTrend}
            series={[
              { key: "digital", label: "Ký số điện tử", color: "#6366f1" },
              { key: "paper", label: "Ký giấy", color: "#f59e0b" },
            ]}
            height={220}
          />
        </motion.div>
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Tỷ lệ xử lý đúng hạn theo phòng ban (%)</h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Đúng hạn</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#ef4444" }} />Trễ hạn</span>
          </div>
          <HorizontalGroupedBarChart
            data={deptPerformance}
            series={[
              { key: "ontime", label: "Đúng hạn", color: "#10b981" },
              { key: "late", label: "Trễ hạn", color: "#ef4444" },
            ]}
            height={220}
            yKey="dept"
          />
        </motion.div>
      </div>
    </div>
  );
}
