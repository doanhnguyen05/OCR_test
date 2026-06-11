import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Bot, CheckCircle, FileText, Clock, ChevronDown, Save, Send, X } from "lucide-react";
import {
  useDocuments,
  INBOUND_STATUS_LABELS,
  PRIORITY_LABELS,
} from "../../context/DocumentContext";
import type { InboundDoc, InboundStatus } from "../../context/DocumentContext";

const priorityColor: Record<string, string> = {
  khan: "bg-red-100 text-red-600",
  quan_trong: "bg-orange-100 text-orange-600",
  thuong: "bg-gray-100 text-gray-500",
};

const statusColor: Record<string, string> = {
  MOI_TIEP_NHAN: "bg-blue-100 text-blue-700",
  CHO_NHAP_CHI_TIET: "bg-yellow-100 text-yellow-700",
  CHO_OCR: "bg-purple-100 text-purple-700",
  DA_OCR: "bg-indigo-100 text-indigo-700",
  CHO_DUYET_LD: "bg-orange-100 text-orange-700",
  DA_CHUYEN_XU_LY: "bg-teal-100 text-teal-700",
  DANG_XU_LY: "bg-cyan-100 text-cyan-700",
  HOAN_TAT: "bg-green-100 text-green-700",
  LUU_TRU: "bg-gray-100 text-gray-500",
  TU_CHOI: "bg-red-100 text-red-600",
};

const DEPTS = ["Phòng CNTT", "Văn thư LT", "KH-TC", "Nhân sự", "Phòng Hành chính"];

function now() {
  return new Date().toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function DetailPanel({ doc, onClose }: { doc: InboundDoc; onClose: () => void }) {
  const { updateInboundStatus } = useDocuments();
  const [tab, setTab] = useState<"info" | "ocr" | "history">("info");
  const [bookNo, setBookNo] = useState(doc.bookEntryNo || "");
  const [dept, setDept] = useState(doc.assignedDept || "");
  const [ldNote, setLdNote] = useState(doc.ldNote || "");

  // Step: CHO_NHAP_CHI_TIET → CHO_OCR
  const sendToOCR = () => {
    updateInboundStatus(doc.id, "CHO_OCR",
      { status: "CHO_OCR", actor: "VTDV", timestamp: now(), note: "Gửi OCR xử lý" }
    );
    onClose();
  };

  // Step: CHO_OCR → DA_OCR (simulate OCR)
  const runOCR = () => {
    updateInboundStatus(doc.id, "DA_OCR",
      { status: "DA_OCR", actor: "AI OCR", timestamp: now(), note: "Độ chính xác 94%" },
      { ocrConfidence: 94, ocrFields: { "Số hiệu": doc.refNo, "Ngày ban hành": doc.date, "Cơ quan gửi": doc.from } }
    );
    onClose();
  };

  // Step: MOI_TIEP_NHAN → CHO_NHAP_CHI_TIET
  const acceptDoc = () => {
    updateInboundStatus(doc.id, "CHO_NHAP_CHI_TIET",
      { status: "CHO_NHAP_CHI_TIET", actor: "VTDV", timestamp: now(), note: "Tiếp nhận và cập nhật chi tiết" }
    );
    onClose();
  };

  // Step: DA_OCR → CHO_DUYET_LD
  const registerAndForward = () => {
    if (!bookNo) { alert("Vui lòng nhập số sổ văn thư"); return; }
    if (!dept) { alert("Vui lòng chọn phòng ban"); return; }
    updateInboundStatus(doc.id, "CHO_DUYET_LD",
      { status: "CHO_DUYET_LD", actor: "VTDV", timestamp: now(), note: `Ghi sổ ${bookNo} · Chuyển ${dept}` },
      { bookEntryNo: bookNo, assignedDept: dept, ldNote: ldNote || undefined }
    );
    onClose();
  };

  return (
    <motion.div initial={{ x: 360, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 360, opacity: 0 }}
      className="w-96 bg-white border-l border-gray-200 flex flex-col overflow-hidden shrink-0">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">Chi tiết công văn đến</h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">{doc.refNo}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none"><X className="w-4 h-4" /></button>
      </div>
      <div className="flex border-b border-gray-100">
        {(["info", "ocr", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${tab === t ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500"}`}>
            {t === "info" ? "Thông tin" : t === "ocr" ? "OCR" : "Lịch sử"}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {tab === "info" && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1">Tiêu đề</p>
              <p className="text-sm text-gray-800">{doc.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><p className="text-gray-400 mb-0.5">Nơi gửi</p><p className="font-medium">{doc.from}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ngày</p><p className="font-medium">{doc.date}</p></div>
              <div><p className="text-gray-400 mb-0.5">Loại văn bản</p><p className="font-medium">{doc.type}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ưu tiên</p>
                <span className={`inline-block text-[10px] px-1.5 py-0.5 rounded font-medium ${priorityColor[doc.priority]}`}>{PRIORITY_LABELS[doc.priority]}</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1">Trạng thái hiện tại</p>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[doc.current_status]}`}>
                {INBOUND_STATUS_LABELS[doc.current_status]}
              </span>
            </div>
            {(doc.current_status === "DA_OCR" || doc.current_status === "CHO_NHAP_CHI_TIET") && (
              <>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                    Số sổ văn thư (cấp 1) <span className="text-red-500">*</span>
                  </label>
                  <input value={bookNo} onChange={e => setBookNo(e.target.value)}
                    placeholder="VT/2024/xxx"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Phòng ban xử lý <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <select value={dept} onChange={e => setDept(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none appearance-none">
                      <option value="">— Chọn phòng ban —</option>
                      {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ghi chú lãnh đạo</label>
                  <textarea value={ldNote} onChange={e => setLdNote(e.target.value)} rows={2}
                    placeholder="Hướng dẫn xử lý, ưu tiên..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </>
            )}
          </div>
        )}
        {tab === "ocr" && (
          <div className="space-y-3">
            {doc.ocrConfidence ? (
              <>
                <div className="flex items-center gap-2 bg-green-50 rounded-lg p-3">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-green-700 font-medium">OCR hoàn tất — độ chính xác {doc.ocrConfidence}%</span>
                </div>
                {doc.ocrFields && (
                  <div className="space-y-2">
                    {Object.entries(doc.ocrFields).map(([k, v]) => (
                      <div key={k} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-[10px] text-gray-400 mb-0.5">{k}</p>
                        <p className="text-xs text-gray-800 font-medium">{v}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Bot className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">Chưa có dữ liệu OCR</p>
              </div>
            )}
          </div>
        )}
        {tab === "history" && (
          <div className="space-y-3">
            {[...doc.workflow].reverse().map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0" />
                  {i < doc.workflow.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1" />}
                </div>
                <div className="pb-3">
                  <p className="text-xs font-semibold text-gray-700">
                    {INBOUND_STATUS_LABELS[step.status as InboundStatus] || step.status}
                  </p>
                  <p className="text-[10px] text-gray-400">{step.actor} · {step.timestamp}</p>
                  {step.note && <p className="text-[10px] text-gray-500 italic">{step.note}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-4 border-t border-gray-100 space-y-2">
        {doc.current_status === "MOI_TIEP_NHAN" && (
          <button onClick={acceptDoc}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <CheckCircle className="w-4 h-4" /> Tiếp nhận & Nhập chi tiết
          </button>
        )}
        {doc.current_status === "CHO_NHAP_CHI_TIET" && (
          <button onClick={sendToOCR}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700">
            <Bot className="w-4 h-4" /> Gửi OCR
          </button>
        )}
        {doc.current_status === "CHO_OCR" && (
          <button onClick={runOCR}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700">
            <Bot className="w-4 h-4" /> Chạy OCR (mô phỏng)
          </button>
        )}
        {(doc.current_status === "DA_OCR" || doc.current_status === "CHO_NHAP_CHI_TIET") && (
          <button onClick={registerAndForward}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700">
            <Save className="w-4 h-4" /> Ghi sổ & Chuyển lãnh đạo
          </button>
        )}
      </div>
    </motion.div>
  );
}

const FILTER_OPTIONS: { key: InboundStatus | "all"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "MOI_TIEP_NHAN", label: "Mới tiếp nhận" },
  { key: "CHO_NHAP_CHI_TIET", label: "Chờ nhập" },
  { key: "CHO_OCR", label: "Chờ OCR" },
  { key: "DA_OCR", label: "Đã OCR" },
  { key: "CHO_DUYET_LD", label: "Chờ lãnh đạo" },
  { key: "HOAN_TAT", label: "Hoàn tất" },
];

export default function IncomingDocuments() {
  const { inbound } = useDocuments();
  const [selected, setSelected] = useState<InboundDoc | null>(null);
  const [filter, setFilter] = useState<InboundStatus | "all">("all");
  const [search, setSearch] = useState("");

  const filtered = inbound
    .filter(d => filter === "all" || d.current_status === filter)
    .filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.refNo.toLowerCase().includes(search.toLowerCase()));

  const urgentCount = inbound.filter(d => d.current_status === "MOI_TIEP_NHAN" || d.current_status === "CHO_NHAP_CHI_TIET").length;

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-gray-900">Quản lý công văn đến</h1>
              <p className="text-gray-500 text-xs mt-0.5">Tiếp nhận · OCR · Ghi sổ · Chuyển lãnh đạo</p>
            </div>
            {urgentCount > 0 && (
              <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5">
                <Clock className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-xs font-semibold text-orange-700">{urgentCount} cần xử lý</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3 bg-white border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm..."
              className="w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div className="flex gap-1 flex-wrap">
            {FILTER_OPTIONS.map(({ key, label }) => {
              const count = key === "all" ? inbound.length : inbound.filter(d => d.current_status === key).length;
              return (
                <button key={key} onClick={() => setFilter(key)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${filter === key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                  {label} <span className={`ml-0.5 text-[10px] ${filter === key ? "text-white/70" : "text-gray-400"}`}>{count}</span>
                </button>
              );
            })}
          </div>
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
                  <th className="text-left px-4 py-3 font-medium">Nơi gửi</th>
                  <th className="text-left px-4 py-3 font-medium">Ưu tiên</th>
                  <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                  <th className="text-left px-4 py-3 font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => (
                  <tr key={doc.id} className={`border-t border-gray-50 hover:bg-gray-50/50 cursor-pointer ${selected?.id === doc.id ? "bg-blue-50/30" : ""}`}
                    onClick={() => setSelected(prev => prev?.id === doc.id ? null : doc)}>
                    <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{doc.refNo}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-gray-800 truncate max-w-[220px]">{doc.title}</p>
                      <p className="text-[10px] text-gray-400">{doc.date}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{doc.from}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[doc.priority]}`}>{PRIORITY_LABELS[doc.priority]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[doc.current_status] || "bg-gray-100 text-gray-500"}`}>
                        {INBOUND_STATUS_LABELS[doc.current_status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {(doc.current_status === "MOI_TIEP_NHAN" || doc.current_status === "CHO_NHAP_CHI_TIET" || doc.current_status === "CHO_OCR" || doc.current_status === "DA_OCR") && (
                        <button onClick={e => { e.stopPropagation(); setSelected(prev => prev?.id === doc.id ? null : doc); }}
                          className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">
                          Xử lý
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
        {selected && <DetailPanel key={selected.id} doc={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}
