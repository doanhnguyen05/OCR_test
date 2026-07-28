import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useNavigate } from "react-router";
import { PulseDot } from "../shared/animations";
import { CheckCircle, RotateCcw, Send, FileText, MessageSquare, ChevronDown, PenTool } from "lucide-react";
import {
  useDocuments, INBOUND_STATUS_LABELS, OUTBOUND_STATUS_LABELS, PRIORITY_LABELS
} from "../../context/DocumentContext";
import type { InboundDoc, OutboundDoc } from "../../context/DocumentContext";

const DEPTS = ["Phòng CNTT", "Phòng Kế hoạch - Tài chính", "Phòng Nhân sự", "Phòng Hành chính"];

const priorityColor: Record<string, string> = {
  khan: "bg-red-100 text-red-600",
  quan_trong: "bg-orange-100 text-orange-600",
  thuong: "bg-gray-100 text-gray-500",
};

function now() {
  return new Date().toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

// ── Panel phê duyệt công văn đến ─────────────────────────────────────────────
function InboundPanel({ doc, onClose }: { doc: InboundDoc; onClose: () => void }) {
  const { updateInboundStatus } = useDocuments();
  const [dept, setDept] = useState(doc.assignedDept || "");
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<"info" | "history">("info");

  const approve = () => {
    if (!dept) { alert("Vui lòng chọn phòng ban xử lý"); return; }
    updateInboundStatus(doc.id, "DA_CHUYEN_XU_LY",
      { status: "DA_CHUYEN_XU_LY", actor: "Lãnh đạo", timestamp: now(), note: note || `Phê duyệt – chuyển ${dept}` },
      { assignedDept: dept, ldNote: note });
    onClose();
  };

  const reject = () => {
    updateInboundStatus(doc.id, "TU_CHOI",
      { status: "TU_CHOI", actor: "Lãnh đạo", timestamp: now(), note: note || "Không phê duyệt" },
      { ldNote: note });
    onClose();
  };

  return (
    <motion.div initial={{ x: 340, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 340, opacity: 0 }}
      className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-hidden shrink-0">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">Phê duyệt công văn đến</h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">{doc.refNo}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>
      <div className="flex border-b border-gray-100">
        {(["info", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${tab === t ? "text-amber-600 border-b-2 border-amber-600" : "text-gray-500"}`}>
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
                <p className="text-blue-700">Số sổ VT: <span className="font-mono font-semibold">{doc.bookEntryNo}</span></p>
              </div>
            )}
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
              <label className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> Ý kiến chỉ đạo
              </label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                placeholder="Nhập ý kiến chỉ đạo xử lý..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/20" />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {[...doc.workflow].reverse().map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-1 shrink-0" />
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
      {doc.current_status === "CHO_DUYET_LD" && (
        <div className="p-4 border-t border-gray-100 space-y-2">
          <button onClick={approve}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700">
            <CheckCircle className="w-4 h-4" /> Phê duyệt & Chuyển phòng
          </button>
          <button onClick={reject}
            className="w-full flex items-center justify-center gap-2 border border-red-300 text-red-600 py-2.5 rounded-xl text-sm font-medium hover:bg-red-50">
            <RotateCcw className="w-4 h-4" /> Từ chối
          </button>
        </div>
      )}
    </motion.div>
  );
}

// ── Panel phê duyệt công văn đi ──────────────────────────────────────────────
function OutboundPanel({ doc, onClose }: { doc: OutboundDoc; onClose: () => void }) {
  const { updateOutboundStatus } = useDocuments();
  const navigate = useNavigate();
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<"info" | "history">("info");

  const approveElectronic = () => {
    updateOutboundStatus(doc.id, "CHO_KY_SO",
      { status: "CHO_KY_SO", actor: "Lãnh đạo", timestamp: now(), note: note || "Phê duyệt – ký số điện tử" },
      { ldNote: note, signMethod: "electronic" });
    onClose();
    navigate("/ld/sign", { state: { docId: doc.id, refNo: doc.refNo, title: doc.title } });
  };

  const approvePaper = () => {
    updateOutboundStatus(doc.id, "CHO_PHAT_HANH_GIAY",
      { status: "CHO_PHAT_HANH_GIAY", actor: "Lãnh đạo", timestamp: now(), note: note || "Phê duyệt – phát hành bản giấy" },
      { ldNote: note, signMethod: "paper" });
    onClose();
  };

  const returnDoc = () => {
    updateOutboundStatus(doc.id, "DU_THAO",
      { status: "DU_THAO", actor: "Lãnh đạo", timestamp: now(), note: note || "Trả lại chỉnh sửa" },
      { ldNote: note });
    onClose();
  };

  return (
    <motion.div initial={{ x: 340, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 340, opacity: 0 }}
      className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-hidden shrink-0">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">Phê duyệt công văn đi</h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">{doc.refNo}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>
      <div className="flex border-b border-gray-100">
        {(["info", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${tab === t ? "text-green-600 border-b-2 border-green-600" : "text-gray-500"}`}>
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
              <div><p className="text-gray-400 mb-0.5">Loại</p><p className="font-medium">{doc.type}</p></div>
              <div><p className="text-gray-400 mb-0.5">Nơi nhận</p><p className="font-medium">{doc.recipient}</p></div>
              <div><p className="text-gray-400 mb-0.5">Người soạn</p><p className="font-medium">{doc.author}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ngày</p><p className="font-medium">{doc.date}</p></div>
            </div>
            {doc.tpNote && (
              <div className="bg-blue-50 rounded-lg p-3 text-xs">
                <p className="text-blue-700 font-semibold mb-0.5">Ý kiến Trưởng phòng:</p>
                <p className="text-blue-600">{doc.tpNote}</p>
              </div>
            )}
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-600 mb-1">Tóm tắt nội dung</p>
              <p className="text-xs text-gray-700">{doc.summary}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> Ý kiến lãnh đạo
              </label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                placeholder="Nhập ý kiến..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-green-500/20" />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {[...doc.workflow].reverse().map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-1 shrink-0" />
                  {i < doc.workflow.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1" />}
                </div>
                <div className="pb-3">
                  <p className="text-xs font-semibold text-gray-700">{OUTBOUND_STATUS_LABELS[step.status as keyof typeof OUTBOUND_STATUS_LABELS] || step.status}</p>
                  <p className="text-[10px] text-gray-400">{step.actor} · {step.timestamp}</p>
                  {step.note && <p className="text-[10px] text-gray-500 italic">{step.note}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {doc.current_status === "CHO_DUYET_DON_VI" && (
        <div className="p-4 border-t border-gray-100 space-y-2">
          <button onClick={approveElectronic}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <PenTool className="w-4 h-4" /> Duyệt & Chuyển sang Ký số
          </button>
          <button onClick={approvePaper}
            className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700">
            <Send className="w-4 h-4" /> Duyệt → Phát hành giấy
          </button>
          <button onClick={returnDoc}
            className="w-full flex items-center justify-center gap-2 border border-red-300 text-red-600 py-2.5 rounded-xl text-sm font-medium hover:bg-red-50">
            <RotateCcw className="w-4 h-4" /> Trả lại chỉnh sửa
          </button>
        </div>
      )}
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ApproveDocuments() {
  const navigate = useNavigate();
  const { inbound, outbound } = useDocuments();
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">("incoming");
  const [selectedIn, setSelectedIn] = useState<InboundDoc | null>(null);
  const [selectedOut, setSelectedOut] = useState<OutboundDoc | null>(null);

  const pendingIn = inbound.filter(d => d.current_status === "CHO_DUYET_LD").length;
  const pendingOut = outbound.filter(d => d.current_status === "CHO_DUYET_DON_VI").length;

  const handleSelectIn = (doc: InboundDoc) => {
    setSelectedOut(null);
    setSelectedIn(prev => prev?.id === doc.id ? null : doc);
  };
  const handleSelectOut = (doc: OutboundDoc) => {
    setSelectedIn(null);
    setSelectedOut(prev => prev?.id === doc.id ? null : doc);
  };

  const inStatusColor: Record<string, string> = {
    CHO_DUYET_LD: "bg-amber-100 text-amber-700",
    DA_CHUYEN_XU_LY: "bg-green-100 text-green-700",
    TU_CHOI: "bg-red-100 text-red-600",
  };
  const outStatusColor: Record<string, string> = {
    CHO_DUYET_DON_VI: "bg-amber-100 text-amber-700",
    CHO_KY_SO: "bg-blue-100 text-blue-700",
    CHO_PHAT_HANH_GIAY: "bg-teal-100 text-teal-700",
    DU_THAO: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 bg-white border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-900">Phê duyệt văn bản</h1>
          <p className="text-gray-500 text-xs mt-0.5">Xem xét · Phê duyệt công văn đến & đi · Ký số / Phát hành</p>
        </div>

        <div className="flex gap-1 px-6 py-3 bg-white border-b border-gray-100">
          <button onClick={() => { setActiveTab("incoming"); setSelectedIn(null); setSelectedOut(null); }}
            className={`text-xs px-4 py-1.5 rounded-lg font-medium transition-colors ${activeTab === "incoming" ? "bg-amber-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Công văn đến {pendingIn > 0 && <span className="ml-1 bg-red-500 text-white rounded-full text-[10px] px-1.5">{pendingIn}</span>}
          </button>
          <button onClick={() => { setActiveTab("outgoing"); setSelectedIn(null); setSelectedOut(null); }}
            className={`text-xs px-4 py-1.5 rounded-lg font-medium transition-colors ${activeTab === "outgoing" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Công văn đi {pendingOut > 0 && <span className="ml-1 bg-red-500 text-white rounded-full text-[10px] px-1.5">{pendingOut}</span>}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "incoming" ? (
            <>
              {inbound.length === 0 ? (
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
                    {inbound.map((doc, index) => (
                      <motion.tr key={doc.id}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04, duration: 0.3 }}
                        onClick={() => navigate(`/ld/documents/incoming/${doc.id}`)}
                        className="border-t border-gray-50 hover:bg-amber-50/30 cursor-pointer transition-colors">
                        <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{doc.refNo}</td>
                        <td className="px-4 py-3">
                          <p className="text-xs font-medium text-gray-800 truncate max-w-[200px]">{doc.title}</p>
                          <p className="text-[10px] text-gray-400">{doc.from} · {doc.date}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{doc.from}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[doc.priority]}`}>{PRIORITY_LABELS[doc.priority]}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${inStatusColor[doc.current_status] || "bg-gray-100 text-gray-500"}`}>
                            {INBOUND_STATUS_LABELS[doc.current_status]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={event => { event.stopPropagation(); navigate(`/ld/documents/incoming/${doc.id}`); }}
                            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 ${doc.current_status === "CHO_DUYET_LD" ? "bg-amber-500 text-white hover:bg-amber-600" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                            <CheckCircle className="w-3 h-3" /> {doc.current_status === "CHO_DUYET_LD" ? "Đọc & xem xét" : "Xem chi tiết"}
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          ) : (
            <>
              {outbound.length === 0 ? (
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
                      <th className="text-left px-4 py-3 font-medium">Người soạn</th>
                      <th className="text-left px-4 py-3 font-medium">Loại</th>
                      <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                      <th className="text-left px-4 py-3 font-medium">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {outbound.map((doc, index) => (
                      <motion.tr key={doc.id}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04, duration: 0.3 }}
                        onClick={() => navigate(`/ld/documents/outgoing/${doc.id}`)}
                        className="border-t border-gray-50 hover:bg-green-50/30 cursor-pointer transition-colors">
                        <td className="px-5 py-3 font-mono text-xs text-green-600 font-semibold">{doc.refNo}</td>
                        <td className="px-4 py-3">
                          <p className="text-xs font-medium text-gray-800 truncate max-w-[200px]">{doc.title}</p>
                          <p className="text-[10px] text-gray-400">{doc.author} · {doc.date}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{doc.author}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">{doc.type}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${outStatusColor[doc.current_status] || "bg-gray-100 text-gray-500"}`}>
                            {OUTBOUND_STATUS_LABELS[doc.current_status]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={event => { event.stopPropagation(); navigate(`/ld/documents/outgoing/${doc.id}`); }}
                            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 ${doc.current_status === "CHO_DUYET_DON_VI" ? "bg-green-600 text-white hover:bg-green-700" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                            <CheckCircle className="w-3 h-3" /> {doc.current_status === "CHO_DUYET_DON_VI" ? "Đọc & xem xét" : "Xem chi tiết"}
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      </div>

    </div>
  );
}
