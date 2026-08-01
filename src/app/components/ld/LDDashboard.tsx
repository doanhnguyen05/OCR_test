import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { CheckSquare, PenTool, Send, Archive, Clock, Download, TrendingUp, FileText, BarChart2, Activity } from "lucide-react";
import { CountUp, PulseDot } from "../shared/animations";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { GroupedBarChart, AreaChart, HorizontalGroupedBarChart } from "../shared/SVGCharts";
import { useDocuments, PRIORITY_LABELS } from "../../context/DocumentContext";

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

const priorityColor: Record<string, string> = {
  khan: "bg-red-100 text-red-600",
  quan_trong: "bg-orange-100 text-orange-600",
  thuong: "bg-gray-100 text-gray-500",
};

type Tab = "dashboard" | "reports";

export default function LDDashboard() {
  const navigate = useNavigate();
  const { inbound, outbound } = useDocuments();
  const [tab, setTab] = useState<Tab>("dashboard");

  const waitApproveIn = inbound.filter(d => d.current_status === "CHO_DUYET_LD").length;
  const waitApproveOut = outbound.filter(d => d.current_status === "CHO_DUYET_DON_VI").length;
  const waitSign = outbound.filter(d => d.current_status === "CHO_KY_SO").length;
  const signedThisMonth = outbound.filter(d => d.current_status === "DA_KY_SO" || d.current_status === "DA_PHAT_HANH" || d.current_status === "DA_GUI").length;

  const totalApproved = outbound.filter(d => d.current_status !== "DU_THAO" && d.current_status !== "CHO_DUYET_PHONG").length;
  const totalSigned = outbound.filter(d => d.current_status === "DA_KY_SO" || d.current_status === "DA_PHAT_HANH" || d.current_status === "DA_GUI").length;
  const pendingApprove = inbound.filter(d => d.current_status === "CHO_DUYET_LD").length;

  const kpis = [
    { label: "Kết quả CV đến chờ duyệt", numericValue: waitApproveIn, urgent: waitApproveIn > 0, icon: <CheckSquare className="w-5 h-5" />, to: "/ld/approve" },
    { label: "CV đi chờ duyệt", numericValue: waitApproveOut, urgent: waitApproveOut > 0, icon: <Send className="w-5 h-5" />, to: "/ld/approve" },
    { label: "Chờ ký số", numericValue: waitSign, urgent: waitSign > 0, icon: <PenTool className="w-5 h-5" />, to: "/ld/sign" },
    { label: "Đã ký tháng này", numericValue: signedThisMonth, urgent: false, icon: <Archive className="w-5 h-5" />, to: "/ld/sign" },
  ];

  const pendingIn = inbound.filter(d => d.current_status === "CHO_DUYET_LD").slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Executive Dashboard — Lãnh đạo đơn vị</h1>
            <p className="text-gray-500 text-sm mt-0.5">Phê duyệt · Ký số · Báo cáo điều hành</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
              <button onClick={() => setTab("dashboard")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === "dashboard" ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                <Activity className="w-3.5 h-3.5" /> Dashboard
              </button>
              <button onClick={() => setTab("reports")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === "reports" ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                <BarChart2 className="w-3.5 h-3.5" /> Báo cáo điều hành
              </button>
            </div>
            {tab === "reports" && (
              <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700">
                <Download className="w-4 h-4" /> Xuất báo cáo PDF
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* KPIs always shown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {kpis.map((k) => (
          <motion.div key={k.label}
            className={`rounded-xl border p-5 cursor-pointer hover:shadow-md transition-all ${k.urgent ? "bg-red-50 border-red-200" : "bg-white border-gray-200"}`}
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }} whileTap={{ scale: 0.97 }} onClick={() => navigate(k.to)}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${k.urgent ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>{k.icon}</div>
            <div className={`text-2xl font-bold ${k.urgent ? "text-red-600" : "text-gray-900"}`}><CountUp to={k.numericValue} /></div>
            <div className="text-sm text-gray-600 mt-0.5">{k.label}</div>
            {k.urgent && <div className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Cần xử lý</div>}
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "dashboard" && (
          <motion.div key="dashboard" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
              <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
                <h3 className="font-semibold text-gray-800 mb-4 text-sm">Hiệu suất xử lý theo phòng ban (tháng này)</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Hoàn thành</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#ef4444" }} />Quá hạn</span>
                </div>
                <HorizontalGroupedBarChart
                  data={deptPerformance}
                  series={[
                    { key: "ontime", label: "Đúng hạn", color: "#10b981" },
                    { key: "late", label: "Trễ hạn", color: "#ef4444" },
                  ]}
                  height={235}
                  yKey="dept"
                />
              </motion.div>
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                <h3 className="font-semibold text-gray-800 mb-4 text-sm">Phân loại văn bản đi</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={docTypeDist} cx="50%" cy="50%" outerRadius={60} dataKey="value" paddingAngle={2}>
                      {docTypeDist.map((e) => <Cell key={e.name} fill={e.color} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 8,
                        fontSize: 11,
                        backgroundColor: "var(--chart-tooltip-bg)",
                        borderColor: "var(--chart-tooltip-border)",
                        color: "var(--chart-tooltip-text)",
                      }}
                      labelStyle={{ color: "var(--chart-tooltip-text)" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1 mt-1">
                  {docTypeDist.map((d) => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} /><span className="text-gray-600">{d.name}</span></div>
                      <span className="font-medium">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {pendingIn.length > 0 && <PulseDot />}
                  <h3 className="font-semibold text-gray-800 text-sm">Kết quả công văn đến chờ phê duyệt ({pendingIn.length})</h3>
                </div>
                <button onClick={() => navigate("/ld/approve")} className="text-xs text-blue-600 hover:underline">Xem tất cả</button>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs">
                    <th className="text-left px-5 py-2.5 font-medium">Số hiệu</th>
                    <th className="text-left px-4 py-2.5 font-medium">Tiêu đề</th>
                    <th className="text-left px-4 py-2.5 font-medium">Nơi gửi</th>
                    <th className="text-left px-4 py-2.5 font-medium">Ưu tiên</th>
                    <th className="text-left px-4 py-2.5 font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingIn.length === 0 ? (
                    <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400 text-xs">Không có văn bản chờ phê duyệt</td></tr>
                  ) : pendingIn.map((d, index) => (
                    <motion.tr key={d.id} className="border-t border-gray-50 hover:bg-gray-50"
                      initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04, duration: 0.3 }}>
                      <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{d.refNo}</td>
                      <td className="px-4 py-3 text-gray-800 text-xs max-w-xs truncate">{d.title}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{d.from}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[d.priority]}`}>{PRIORITY_LABELS[d.priority]}</span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => navigate(`/ld/documents/incoming/${d.id}`)} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">Duyệt kết quả</button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          </motion.div>
        )}

        {tab === "reports" && (
          <motion.div key="reports" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {/* Reports KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Đã phê duyệt (tháng này)", value: totalApproved, icon: <CheckSquare className="w-5 h-5" />, color: "bg-green-100 text-green-600", change: "+15%" },
                { label: "Chữ ký số (tháng này)", value: totalSigned, icon: <PenTool className="w-5 h-5" />, color: "bg-indigo-100 text-indigo-600", change: "+8%" },
                { label: "Chờ phê duyệt hiện tại", value: pendingApprove, icon: <Clock className="w-5 h-5" />, color: "bg-amber-100 text-amber-600", change: "" },
                { label: "Tổng công văn đến", value: inbound.length, icon: <FileText className="w-5 h-5" />, color: "bg-blue-100 text-blue-600", change: "+12%" },
              ].map((k, i) => (
                <motion.div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4"
                  initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
                  whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }}>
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Phê duyệt / Từ chối / Ký số theo tháng</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Phê duyệt</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#ef4444" }} />Từ chối</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#6366f1" }} />Ký số</span>
                </div>
                <GroupedBarChart data={monthlyApprovals} series={[
                  { key: "approved", label: "Phê duyệt", color: "#10b981" },
                  { key: "rejected", label: "Từ chối", color: "#ef4444" },
                  { key: "signed", label: "Ký số", color: "#6366f1" },
                ]} height={260} />
              </motion.div>
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Cơ cấu loại văn bản đi</h3>
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie data={docTypeDist} cx="50%" cy="50%" outerRadius={60} dataKey="value" paddingAngle={2}>
                      {docTypeDist.map(e => <Cell key={e.name} fill={e.color} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 8,
                        fontSize: 11,
                        backgroundColor: "var(--chart-tooltip-bg)",
                        borderColor: "var(--chart-tooltip-border)",
                        color: "var(--chart-tooltip-text)",
                      }}
                      labelStyle={{ color: "var(--chart-tooltip-text)" }}
                    />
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Xu hướng ký số vs ký giấy</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#6366f1" }} />Ký số điện tử</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#f59e0b" }} />Ký giấy</span>
                </div>
                <AreaChart data={signTrend} series={[
                  { key: "digital", label: "Ký số điện tử", color: "#6366f1" },
                  { key: "paper", label: "Ký giấy", color: "#f59e0b" },
                ]} height={220} />
              </motion.div>
              <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
                initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Tỷ lệ xử lý đúng hạn theo phòng ban (%)</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Đúng hạn</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#ef4444" }} />Trễ hạn</span>
                </div>
                <HorizontalGroupedBarChart data={deptPerformance} series={[
                  { key: "ontime", label: "Đúng hạn", color: "#10b981" },
                  { key: "late", label: "Trễ hạn", color: "#ef4444" },
                ]} height={220} yKey="dept" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
