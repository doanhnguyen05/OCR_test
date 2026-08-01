import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { FileInput, FileOutput, Bot, Clock, Send, ArrowRight } from "lucide-react";
import { CountUp } from "../shared/animations";
import { useDocuments, INBOUND_STATUS_LABELS, PRIORITY_LABELS } from "../../context/DocumentContext";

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
  const registeredLevelOne = inbound.filter(d => Boolean(d.bookEntryNo)).length;
  const waitPublish = outbound.filter(d => d.current_status === "DA_KY_SO" || d.current_status === "CHO_PHAT_HANH_GIAY").length;

  const kpis = [
    { label: "Tổng công văn đến", numericValue: totalIn, sub: "Tháng 6/2024", icon: <FileInput className="w-5 h-5" />, color: "blue", to: "/vtdv/documents?direction=incoming&queue=all" },
    { label: "Tổng công văn đi", numericValue: totalOut, sub: "Tháng 6/2024", icon: <FileOutput className="w-5 h-5" />, color: "green", to: "/vtdv/documents?direction=outgoing&queue=all" },
    { label: "Chờ OCR xử lý", numericValue: waitOCR, sub: "Cần xử lý ngay", icon: <Bot className="w-5 h-5" />, color: "amber", to: "/vtdv/documents?direction=incoming&queue=actionable" },
    { label: "Đã ghi sổ cấp 1", numericValue: registeredLevelOne, sub: "Bản ghi gốc", icon: <Clock className="w-5 h-5" />, color: "purple", to: "/vtdv/search" },
    { label: "Chờ phát hành", numericValue: waitPublish, sub: "Đã ký, chờ phát", icon: <Send className="w-5 h-5" />, color: "teal", to: "/vtdv/documents?direction=outgoing&queue=actionable" },
  ];

  const recentDocs = [...inbound].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 6);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Dashboard — Văn thư đơn vị</h1>
        <p className="text-gray-500 text-sm mt-0.5">Tiếp nhận · OCR · Ghi sổ cấp 1 · Chuyển phòng ban · Phát hành</p>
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

      <motion.div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6"
        initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.38 }}>
        {[
          { label: "Tiếp nhận công văn", to: "/vtdv/receive", color: "bg-blue-600", desc: "Upload → OCR → Ghi sổ cấp 1 → Chuyển phòng" },
          { label: "Cần ghi sổ cấp 1", to: "/vtdv/documents?direction=incoming&queue=unregistered", color: "bg-green-600", desc: "Mở đúng hàng đợi chưa có bản ghi gốc" },
          { label: "Quản lý công văn Đến & Đi", to: "/vtdv/documents?queue=all", color: "bg-teal-600", desc: "Một nơi theo dõi, ghi sổ, phát hành và tra cứu" },
        ].map((a, i) => (
          <button key={i} onClick={() => navigate(a.to)}
            className={`${a.color} text-white rounded-xl px-4 py-4 text-left hover:opacity-90 transition-opacity shadow-sm`}>
            <div className="flex items-center gap-2 mb-1">
              <ArrowRight className="w-4 h-4" />
              <span className="text-sm font-semibold">{a.label}</span>
            </div>
            <p className="text-xs text-white/70 ml-6">{a.desc}</p>
          </button>
        ))}
      </motion.div>

      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-sm">Công văn đến mới nhất</h3>
          <button onClick={() => navigate("/vtdv/documents?direction=incoming&queue=all")} className="text-xs text-blue-600 flex items-center gap-1 hover:underline">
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
              <motion.tr key={d.id} className="border-t border-gray-50 hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/vtdv/documents/incoming/${d.id}`)}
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
