import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { FileInput, FileOutput, Bot, Clock, Send, ArrowRight } from "lucide-react";
import { CountUp } from "../shared/animations";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { GroupedBarChart } from "../shared/SVGCharts";
import { useDocuments, INBOUND_STATUS_LABELS, PRIORITY_LABELS } from "../../context/DocumentContext";

const weekData = [
  { day: "T2", den: 22, di: 14 }, { day: "T3", den: 18, di: 10 },
  { day: "T4", den: 35, di: 20 }, { day: "T5", den: 28, di: 18 },
  { day: "T6", den: 40, di: 24 },
];

const deptData = [
  { name: "Phòng CNTT", value: 32, color: "#3b82f6" },
  { name: "Văn thư LT", value: 45, color: "#10b981" },
  { name: "KH-TC", value: 28, color: "#f59e0b" },
  { name: "Nhân sự", value: 18, color: "#8b5cf6" },
  { name: "Khác", value: 25, color: "#6b7280" },
];

const priorityBadge: Record<string, string> = {
  khan: "bg-red-100 text-red-600",
  quan_trong: "bg-orange-100 text-orange-600",
  thuong: "bg-gray-100 text-gray-500",
};

const colorMap: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  amber: "bg-amber-100 text-amber-600",
  purple: "bg-purple-100 text-purple-600",
  teal: "bg-teal-100 text-teal-600",
};

export default function VTDVDashboard() {
  const navigate = useNavigate();
  const { inbound, outbound } = useDocuments();

  const totalIn = inbound.length;
  const totalOut = outbound.length;
  const waitOCR = inbound.filter(d => d.current_status === "CHO_OCR" || d.current_status === "CHO_NHAP_CHI_TIET").length;
  const waitLD = inbound.filter(d => d.current_status === "CHO_DUYET_LD").length;
  const waitPublish = outbound.filter(d => d.current_status === "DA_KY_SO" || d.current_status === "CHO_PHAT_HANH_GIAY").length;

  const kpis = [
    { label: "Tổng công văn đến", numericValue: totalIn, sub: "Tháng 6/2024", icon: <FileInput className="w-5 h-5" />, color: "blue", to: "/vtdv/incoming" },
    { label: "Tổng công văn đi", numericValue: totalOut, sub: "Tháng 6/2024", icon: <FileOutput className="w-5 h-5" />, color: "green", to: "/vtdv/outgoing" },
    { label: "Chờ OCR xử lý", numericValue: waitOCR, sub: "Cần xử lý ngay", icon: <Bot className="w-5 h-5" />, color: "amber", to: "/vtdv/incoming" },
    { label: "Chờ lãnh đạo duyệt", numericValue: waitLD, sub: "Đã chuyển lên", icon: <Clock className="w-5 h-5" />, color: "purple", to: "/vtdv/incoming" },
    { label: "Chờ phát hành", numericValue: waitPublish, sub: "Đã ký, chờ phát", icon: <Send className="w-5 h-5" />, color: "teal", to: "/vtdv/outgoing" },
  ];

  const recentDocs = [...inbound].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Dashboard — Văn thư đơn vị</h1>
        <p className="text-gray-500 text-sm mt-0.5">Tiếp nhận · OCR · Ghi sổ · Chuyển lãnh đạo · Phát hành</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {kpis.map((k, i) => (
          <motion.div key={k.label}
            className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-all"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07, type: "spring", stiffness: 400, damping: 25 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.09)" }} whileTap={{ scale: 0.97 }} onClick={() => navigate(k.to)}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${colorMap[k.color]}`}>{k.icon}</div>
            <div className="text-2xl font-bold text-gray-900"><CountUp to={k.numericValue} /></div>
            <div className="text-xs font-medium text-gray-700 mt-0.5">{k.label}</div>
            <div className="text-xs text-gray-400">{k.sub}</div>
          </motion.div>
        ))}
      </div>

      <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5"
        initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.38 }}>
        {[
          { label: "Tiếp nhận công văn", to: "/vtdv/receive", color: "bg-blue-600" },
          { label: "Trung tâm OCR AI", to: "/vtdv/ocr", color: "bg-purple-600" },
          { label: "Quản lý CV đến", to: "/vtdv/incoming", color: "bg-green-600" },
          { label: "Quản lý CV đi", to: "/vtdv/outgoing", color: "bg-teal-600" },
        ].map((a, i) => (
          <button key={i} onClick={() => navigate(a.to)}
            className={`${a.color} text-white rounded-xl px-4 py-3 text-sm font-medium hover:opacity-90 transition-opacity shadow-sm flex items-center justify-center gap-2`}>
            <ArrowRight className="w-4 h-4" /> {a.label}
          </button>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Công văn đến - đi theo ngày trong tuần</h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#3b82f6" }} />Công văn đến</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Công văn đi</span>
          </div>
          <GroupedBarChart
            data={weekData}
            series={[
              { key: "den", label: "Công văn đến", color: "#3b82f6" },
              { key: "di", label: "Công văn đi", color: "#10b981" },
            ]}
            height={235}
            xKey="day"
          />
        </motion.div>
        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Phân bổ theo phòng ban</h3>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={deptData} cx="50%" cy="50%" outerRadius={60} paddingAngle={2} dataKey="value">
                {deptData.map((e) => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 11 }} cursor={false} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-1">
            {deptData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-600">{d.name}</span>
                </div>
                <span className="font-medium text-gray-700">{d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-sm">Công văn đến mới nhất</h3>
          <button onClick={() => navigate("/vtdv/incoming")} className="text-xs text-blue-600 flex items-center gap-1 hover:underline">
            Xem tất cả <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs">
              <th className="text-left px-5 py-2.5 font-medium">Số hiệu</th>
              <th className="text-left px-4 py-2.5 font-medium">Trích yếu</th>
              <th className="text-left px-4 py-2.5 font-medium">Nơi gửi</th>
              <th className="text-left px-4 py-2.5 font-medium">Độ khẩn</th>
              <th className="text-left px-4 py-2.5 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {recentDocs.map((d, index) => (
              <motion.tr key={d.id} className="border-t border-gray-50 hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/vtdv/incoming")}
                initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04, duration: 0.3 }}>
                <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{d.refNo}</td>
                <td className="px-4 py-3 text-gray-800 text-xs max-w-xs truncate">{d.title}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{d.from}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityBadge[d.priority]}`}>{PRIORITY_LABELS[d.priority]}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{INBOUND_STATUS_LABELS[d.current_status]}</span>
                </td>
              </motion.tr>
            ))}
            {recentDocs.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-gray-400 text-xs">Chưa có công văn đến</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
