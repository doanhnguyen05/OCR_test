import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Save, Send, FileText, MessageSquare, User, ChevronDown } from "lucide-react";
import { useDocuments, INBOUND_STATUS_LABELS, PRIORITY_LABELS } from "../../context/DocumentContext";
import type { InboundDoc, InboundStatus } from "../../context/DocumentContext";

const STAFF = ["Lê V. Chiến", "Nguyễn T. Cường", "Trần T. Mai", "Phạm T. Hoa"];

const priorityColor: Record<string, string> = {
  khan: "bg-red-100 text-red-600",
  quan_trong: "bg-orange-100 text-orange-600",
  thuong: "bg-gray-100 text-gray-500",
};

const statusColor: Record<string, string> = {
  DA_CHUYEN_XU_LY: "bg-amber-100 text-amber-700",
  DANG_XU_LY: "bg-blue-100 text-blue-700",
  HOAN_TAT: "bg-green-100 text-green-700",
};

function now() {
  return new Date().toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function DocPanel({ doc, onClose }: { doc: InboundDoc; onClose: () => void }) {
  const { updateInboundStatus } = useDocuments();
  const [deptNo, setDeptNo] = useState(doc.deptBookEntryNo || "");
  const [staff, setStaff] = useState(doc.assignedStaff || "");
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<"info" | "history">("info");

  const placeholder = `PB/2024/${String(Math.floor(Math.random() * 20) + 20).padStart(3, "0")}`;

  const saveAndRegister = () => {
    if (!deptNo) { alert("Vui lòng nhập số sổ phòng ban"); return; }
    updateInboundStatus(doc.id, "DANG_XU_LY",
      { status: "DANG_XU_LY", actor: "Văn thư phòng ban", timestamp: now(), note: `Ghi sổ cấp 2: ${deptNo}${staff ? ` · Phân công: ${staff}` : ""}` },
      { deptBookEntryNo: deptNo, assignedStaff: staff || undefined });
    onClose();
  };

  const forwardToTP = () => {
    updateInboundStatus(doc.id, "DANG_XU_LY",
      { status: "DANG_XU_LY", actor: "Văn thư phòng ban", timestamp: now(), note: note || "Chuyển Trưởng phòng xem xét" },
      { deptBookEntryNo: deptNo || undefined });
    onClose();
  };

  return (
    <motion.div initial={{ x: 340, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 340, opacity: 0 }}
      className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-hidden shrink-0">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">Ghi sổ cấp 2 / Phòng ban</h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">{doc.refNo}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>
      <div className="flex border-b border-gray-100">
        {(["info", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${tab === t ? "text-indigo-600 border-b-2 border-indigo-600" : "text-gray-500"}`}>
            {t === "info" ? "Thông tin" : "Lịch sử"}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {tab === "info" ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1">Tiêu đề</p>
              <p className="text-sm text-gray-800">{doc.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><p className="text-gray-400 mb-0.5">Nơi gửi</p><p className="font-medium">{doc.from}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ngày</p><p className="font-medium">{doc.date}</p></div>
              <div><p className="text-gray-400 mb-0.5">Loại</p><p className="font-medium">{doc.type}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ưu tiên</p>
                <span className={`inline-block text-[10px] px-1.5 py-0.5 rounded font-medium ${priorityColor[doc.priority]}`}>{PRIORITY_LABELS[doc.priority]}</span>
              </div>
            </div>
            {doc.bookEntryNo && (
              <div className="bg-blue-50 rounded-lg p-3 text-xs">
                <p className="text-blue-700">Sổ VT đơn vị (cấp 1): <span className="font-mono font-semibold">{doc.bookEntryNo}</span></p>
              </div>
            )}
            {doc.assignedDept && (
              <div className="bg-amber-50 rounded-lg p-3 text-xs">
                <p className="text-amber-700 font-semibold">Phòng ban: {doc.assignedDept}</p>
                {doc.ldNote && <p className="text-amber-600 mt-0.5 italic">{doc.ldNote}</p>}
              </div>
            )}
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                Số sổ phòng ban (cấp 2) <span className="text-red-500">*</span>
              </label>
              <input value={deptNo} onChange={e => setDeptNo(e.target.value)}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <User className="w-3 h-3" /> Phân công cán bộ
              </label>
              <div className="relative">
                <select value={staff} onChange={e => setStaff(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none appearance-none">
                  <option value="">— Chưa phân công —</option>
                  {STAFF.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> Ghi chú
              </label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                placeholder="Ghi chú xử lý, hướng dẫn..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {[...doc.workflow].reverse().map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1 shrink-0" />
                  {i < doc.workflow.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1" />}
                </div>
                <div className="pb-3">
                  <p className="text-xs font-semibold text-gray-700">{INBOUND_STATUS_LABELS[step.status as keyof typeof INBOUND_STATUS_LABELS] || step.status}</p>
                  <p className="text-[10px] text-gray-400">{step.actor} · {step.timestamp}</p>
                  {step.note && <p className="text-[10px] text-gray-500 italic">{step.note}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {doc.current_status === "DA_CHUYEN_XU_LY" && (
        <div className="p-4 border-t border-gray-100 space-y-2">
          <button onClick={saveAndRegister}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700">
            <Save className="w-4 h-4" /> Lưu & Ghi sổ cấp 2
          </button>
          <button onClick={forwardToTP}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700">
            <Send className="w-4 h-4" /> Chuyển Trưởng phòng
          </button>
        </div>
      )}
    </motion.div>
  );
}

const FILTER_OPTIONS: { key: InboundStatus | "all"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "DA_CHUYEN_XU_LY", label: "Chờ ghi sổ" },
  { key: "DANG_XU_LY", label: "Đang xử lý" },
  { key: "HOAN_TAT", label: "Hoàn tất" },
];

export default function DeptIncoming() {
  const { inbound } = useDocuments();
  const [selected, setSelected] = useState<InboundDoc | null>(null);
  const [filter, setFilter] = useState<InboundStatus | "all">("all");

  const relevantDocs = inbound.filter(d =>
    d.current_status === "DA_CHUYEN_XU_LY" ||
    d.current_status === "DANG_XU_LY" ||
    d.current_status === "HOAN_TAT"
  );

  const filtered = filter === "all" ? relevantDocs : relevantDocs.filter(d => d.current_status === filter);
  const pendingCount = relevantDocs.filter(d => d.current_status === "DA_CHUYEN_XU_LY").length;

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 bg-white border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-900">Công văn đến phòng ban</h1>
          <p className="text-gray-500 text-xs mt-0.5">Ghi sổ cấp 2 · Phân công · Chuyển Trưởng phòng</p>
        </div>

        <div className="flex gap-1 px-6 py-3 bg-white border-b border-gray-100 flex-wrap">
          {FILTER_OPTIONS.map(({ key, label }) => {
            const count = key === "all" ? relevantDocs.length : relevantDocs.filter(d => d.current_status === key).length;
            return (
              <button key={key} onClick={() => setFilter(key)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${filter === key ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                {label}
                {key === "DA_CHUYEN_XU_LY" && pendingCount > 0
                  ? <span className="ml-1 bg-red-500 text-white rounded-full text-[10px] px-1.5">{pendingCount}</span>
                  : <span className={`ml-1 text-[10px] ${filter === key ? "text-white/70" : "text-gray-400"}`}>{count}</span>
                }
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Không có công văn nào</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100 sticky top-0">
                  <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
                  <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
                  <th className="text-left px-4 py-3 font-medium">Sổ PB (cấp 2)</th>
                  <th className="text-left px-4 py-3 font-medium">Cán bộ XL</th>
                  <th className="text-left px-4 py-3 font-medium">Ưu tiên</th>
                  <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                  <th className="text-left px-4 py-3 font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => (
                  <tr key={doc.id} className={`border-t border-gray-50 hover:bg-gray-50/50 ${selected?.id === doc.id ? "bg-indigo-50/20" : ""}`}>
                    <td className="px-5 py-3 font-mono text-xs text-indigo-600 font-semibold">{doc.refNo}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-gray-800 truncate max-w-[200px]">{doc.title}</p>
                      <p className="text-[10px] text-gray-400">{doc.from} · {doc.date}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 font-mono">{doc.deptBookEntryNo || "—"}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{doc.assignedStaff || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[doc.priority]}`}>{PRIORITY_LABELS[doc.priority]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[doc.current_status] || "bg-gray-100 text-gray-500"}`}>
                        {INBOUND_STATUS_LABELS[doc.current_status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {doc.current_status === "DA_CHUYEN_XU_LY" && (
                        <button onClick={() => setSelected(prev => prev?.id === doc.id ? null : doc)}
                          className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 flex items-center gap-1">
                          <Save className="w-3 h-3" /> Ghi sổ
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selected && <DocPanel key={selected.id} doc={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}
