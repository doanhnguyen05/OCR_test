import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { CheckCircle, Clock, AlertTriangle, Users, ArrowRight, FileCheck } from "lucide-react";
import { CountUp, PulseDot } from "../shared/animations";
import { GroupedBarChart } from "../shared/SVGCharts";
import { useDocuments, PRIORITY_LABELS } from "../../context/DocumentContext";

const weeklyData = [
  { day: "T2", received: 8, approved: 6, returned: 1 },
  { day: "T3", received: 5, approved: 5, returned: 0 },
  { day: "T4", received: 11, approved: 8, returned: 2 },
  { day: "T5", received: 7, approved: 7, returned: 0 },
  { day: "T6", received: 9, approved: 6, returned: 1 },
];

const staff = [
  { name: "Nguyễn T. Cường", task: 3, completed: 8, ontime: "95%" },
  { name: "Lê V. Chiến", task: 4, completed: 12, ontime: "92%" },
  { name: "Trần T. Mai", task: 2, completed: 6, ontime: "100%" },
];

const priorityColor: Record<string, string> = {
  khan: "bg-red-100 text-red-600",
  quan_trong: "bg-orange-100 text-orange-600",
  thuong: "bg-gray-100 text-gray-500",
};

export default function TPDashboard() {
  const navigate = useNavigate();
  const { inbound, outbound } = useDocuments();

  const waitApproveIn = inbound.filter(d => d.current_status === "DA_CHUYEN_XU_LY").length;
  const waitApproveOut = outbound.filter(d => d.current_status === "CHO_DUYET_PHONG").length;
  const processing = inbound.filter(d => d.current_status === "DANG_XU_LY").length;

  const kpis = [
    { label: "CV đến chờ duyệt", numericValue: waitApproveIn, urgent: waitApproveIn > 0, icon: <FileCheck className="w-5 h-5" />, to: "/tp/approve-incoming" },
    { label: "CV đi chờ duyệt", numericValue: waitApproveOut, urgent: waitApproveOut > 0, icon: <CheckCircle className="w-5 h-5" />, to: "/tp/approve-outgoing" },
    { label: "Đang xử lý", numericValue: processing, urgent: false, icon: <Clock className="w-5 h-5" />, to: "/tp/team" },
    { label: "Quá hạn", numericValue: 0, urgent: false, icon: <AlertTriangle className="w-5 h-5" />, to: "/tp/team" },
  ];

  const pendingDocs = inbound.filter(d => d.current_status === "DA_CHUYEN_XU_LY").slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Dashboard — Trưởng phòng</h1>
        <p className="text-gray-500 text-sm mt-0.5">Duyệt công văn · Phân công xử lý · Theo dõi tiến độ</p>
      </motion.div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Tình hình xử lý trong tuần</h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#3b82f6" }} />Nhận</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#10b981" }} />Đã duyệt</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: "#ef4444" }} />Trả lại</span>
          </div>
          <GroupedBarChart
            data={weeklyData}
            series={[
              { key: "received", label: "Nhận", color: "#3b82f6" },
              { key: "approved", label: "Đã duyệt", color: "#10b981" },
              { key: "returned", label: "Trả lại", color: "#ef4444" },
            ]}
            height={235}
            xKey="day"
          />
        </motion.div>

        <motion.div className="bg-white rounded-xl border border-gray-200 p-5"
          initial={{ x: 15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-blue-600" />
            <h3 className="font-semibold text-gray-800 text-sm">Nhân viên phòng</h3>
          </div>
          <div className="space-y-3">
            {staff.map((s) => (
              <div key={s.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">{s.name.charAt(0)}</div>
                  <div>
                    <div className="text-xs font-medium text-gray-800">{s.name}</div>
                    <div className="text-[10px] text-gray-400">{s.task} đang xử lý · {s.completed} hoàn thành</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">{s.ontime}</span>
              </div>
            ))}
          </div>
          <button onClick={() => navigate("/tp/team")}
            className="mt-4 w-full text-xs text-blue-600 flex items-center justify-center gap-1 hover:underline">
            Xem phân công chi tiết <ArrowRight className="w-3 h-3" />
          </button>
        </motion.div>
      </div>

      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {pendingDocs.length > 0 && <PulseDot />}
            <h3 className="font-semibold text-gray-800 text-sm">Công văn đến chờ duyệt ({pendingDocs.length})</h3>
          </div>
          <button onClick={() => navigate("/tp/approve-incoming")} className="text-xs text-blue-600 hover:underline">Xem tất cả</button>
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
            {pendingDocs.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-400 text-xs">Không có văn bản chờ duyệt</td></tr>
            ) : pendingDocs.map((d, index) => (
              <motion.tr key={d.id} className="border-t border-gray-50 hover:bg-gray-50"
                initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04, duration: 0.3 }}>
                <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{d.refNo}</td>
                <td className="px-4 py-3 text-gray-800 text-xs max-w-xs truncate">{d.title}</td>
                <td className="px-4 py-3 text-xs text-gray-500">{d.from}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[d.priority]}`}>{PRIORITY_LABELS[d.priority]}</span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => navigate("/tp/approve-incoming")}
                    className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">Xem xét</button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
