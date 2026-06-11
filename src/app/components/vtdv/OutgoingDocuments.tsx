import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Send, FileText, MessageSquare, Package, CheckCircle, Plus, Search, X } from "lucide-react";
import { useDocuments, OUTBOUND_STATUS_LABELS } from "../../context/DocumentContext";
import type { OutboundDoc, OutboundStatus } from "../../context/DocumentContext";

const statusColor: Record<string, string> = {
  DU_THAO: "bg-gray-100 text-gray-500",
  CHO_DUYET_PHONG: "bg-yellow-100 text-yellow-700",
  CHO_DUYET_DON_VI: "bg-blue-100 text-blue-700",
  CHO_KY_SO: "bg-indigo-100 text-indigo-700",
  CHO_PHAT_HANH_GIAY: "bg-teal-100 text-teal-700",
  DA_KY_SO: "bg-purple-100 text-purple-700",
  DA_PHAT_HANH: "bg-orange-100 text-orange-700",
  DA_GUI: "bg-green-100 text-green-700",
  LUU_TRU: "bg-gray-100 text-gray-400",
};

function now() {
  return new Date().toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function DocPanel({ doc, onClose }: { doc: OutboundDoc; onClose: () => void }) {
  const { updateOutboundStatus } = useDocuments();
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<"info" | "history">("info");

  const publish = () => {
    updateOutboundStatus(doc.id, "DA_PHAT_HANH",
      { status: "DA_PHAT_HANH", actor: "Văn thư đơn vị", timestamp: now(), note: note || "Đã phát hành chính thức" });
    onClose();
  };

  const sendOut = () => {
    updateOutboundStatus(doc.id, "DA_GUI",
      { status: "DA_GUI", actor: "Văn thư đơn vị", timestamp: now(), note: note || `Đã gửi đến: ${doc.recipient}` });
    onClose();
  };

  const archive = () => {
    updateOutboundStatus(doc.id, "LUU_TRU",
      { status: "LUU_TRU", actor: "Văn thư đơn vị", timestamp: now(), note: note || "Đã lưu trữ" });
    onClose();
  };

  const canPublish = doc.current_status === "DA_KY_SO" || doc.current_status === "CHO_PHAT_HANH_GIAY";
  const canSend = doc.current_status === "DA_PHAT_HANH";

  return (
    <motion.div initial={{ x: 340, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 340, opacity: 0 }}
      className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-hidden shrink-0">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">Phát hành văn bản</h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">{doc.refNo}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>

      <div className="flex border-b border-gray-100">
        {(["info", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${tab === t ? "text-teal-600 border-b-2 border-teal-600" : "text-gray-500"}`}>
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
              <div><p className="text-gray-400 mb-0.5">Loại</p><p className="font-medium text-gray-700">{doc.type}</p></div>
              <div><p className="text-gray-400 mb-0.5">Người soạn</p><p className="font-medium text-gray-700">{doc.author}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ngày</p><p className="font-medium text-gray-700">{doc.date}</p></div>
              <div><p className="text-gray-400 mb-0.5">Hình thức</p>
                <p className="font-medium text-gray-700">{doc.signMethod === "paper" ? "Bản giấy" : "Ký số ĐT"}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1">Nơi nhận</p>
              <p className="text-sm text-gray-700">{doc.recipient}</p>
            </div>
            <div className={`rounded-lg p-3 text-xs ${canPublish ? "bg-teal-50" : "bg-green-50"}`}>
              <p className={`font-semibold mb-0.5 ${canPublish ? "text-teal-800" : "text-green-800"}`}>Trạng thái hiện tại</p>
              <p className={canPublish ? "text-teal-700" : "text-green-700"}>{OUTBOUND_STATUS_LABELS[doc.current_status]}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> Ghi chú phát hành
              </label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={2}
                placeholder="Ghi chú..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/20" />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {[...doc.workflow].reverse().map((step, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-teal-500 mt-1 shrink-0" />
                  {i < doc.workflow.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1" />}
                </div>
                <div className="pb-3">
                  <p className="text-xs font-semibold text-gray-700">
                    {OUTBOUND_STATUS_LABELS[step.status as keyof typeof OUTBOUND_STATUS_LABELS] || step.status}
                  </p>
                  <p className="text-[10px] text-gray-400">{step.actor} · {step.timestamp}</p>
                  {step.note && <p className="text-[10px] text-gray-500 mt-0.5 italic">{step.note}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-100 space-y-2">
        {canPublish && (
          <button onClick={publish}
            className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700">
            <Package className="w-4 h-4" /> Phát hành văn bản
          </button>
        )}
        {canSend && (
          <button onClick={sendOut}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <Send className="w-4 h-4" /> Ghi sổ & Gửi đi
          </button>
        )}
        {(canPublish || canSend) && (
          <button onClick={archive}
            className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">
            <CheckCircle className="w-4 h-4" /> Lưu trữ ngay
          </button>
        )}
      </div>
    </motion.div>
  );
}

const FILTER_TABS: { key: OutboundStatus | "all"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "DA_KY_SO", label: "Đã ký số" },
  { key: "CHO_PHAT_HANH_GIAY", label: "Chờ phát hành giấy" },
  { key: "DA_PHAT_HANH", label: "Đã phát hành" },
  { key: "DA_GUI", label: "Đã gửi" },
  { key: "LUU_TRU", label: "Lưu trữ" },
];

export default function OutgoingDocuments() {
  const { outbound } = useDocuments();
  const [selected, setSelected] = useState<OutboundDoc | null>(null);
  const [filter, setFilter] = useState<OutboundStatus | "all">("all");
  const [search, setSearch] = useState("");

  const publishable = outbound.filter(d =>
    ["DA_KY_SO", "CHO_PHAT_HANH_GIAY", "DA_PHAT_HANH", "DA_GUI", "LUU_TRU"].includes(d.current_status)
  );

  const filtered = publishable.filter(d => {
    const matchFilter = filter === "all" || d.current_status === filter;
    const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.refNo.includes(search);
    return matchFilter && matchSearch;
  });

  const getAction = (doc: OutboundDoc) => {
    if (doc.current_status === "DA_KY_SO" || doc.current_status === "CHO_PHAT_HANH_GIAY")
      return { label: "Phát hành", btnClass: "bg-teal-600 text-white hover:bg-teal-700" };
    if (doc.current_status === "DA_PHAT_HANH")
      return { label: "Gửi đi", btnClass: "bg-blue-600 text-white hover:bg-blue-700" };
    return null;
  };

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 bg-white border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-900">Công văn đi — Phát hành</h1>
          <p className="text-gray-500 text-xs mt-0.5">Phát hành · Ghi sổ phát hành · Gửi & Lưu trữ</p>
        </div>

        <div className="px-6 py-3 bg-white border-b border-gray-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Tìm kiếm số hiệu, tiêu đề..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20" />
            {search && <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2"><X className="w-3.5 h-3.5 text-gray-400" /></button>}
          </div>
        </div>

        <div className="flex gap-1 px-6 py-2.5 bg-white border-b border-gray-100 flex-wrap">
          {FILTER_TABS.map(({ key, label }) => {
            const count = key === "all" ? publishable.length : publishable.filter(d => d.current_status === key).length;
            return (
              <button key={key} onClick={() => setFilter(key)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${filter === key ? "bg-teal-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                {label} <span className={`ml-1 text-[10px] ${filter === key ? "text-white/70" : "text-gray-400"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Không có văn bản nào cần phát hành</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100 sticky top-0">
                  <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
                  <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
                  <th className="text-left px-4 py-3 font-medium">Người soạn</th>
                  <th className="text-left px-4 py-3 font-medium">Nơi nhận</th>
                  <th className="text-left px-4 py-3 font-medium">Hình thức</th>
                  <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                  <th className="text-left px-4 py-3 font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => {
                  const action = getAction(doc);
                  return (
                    <tr key={doc.id} className={`border-t border-gray-50 hover:bg-gray-50/50 ${selected?.id === doc.id ? "bg-teal-50/20" : ""}`}>
                      <td className="px-5 py-3 font-mono text-xs text-teal-600 font-semibold">{doc.refNo}</td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-gray-800 truncate max-w-[180px]">{doc.title}</p>
                        <p className="text-[10px] text-gray-400">{doc.date}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{doc.author}</td>
                      <td className="px-4 py-3 text-xs text-gray-500 truncate max-w-[100px]">{doc.recipient}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {doc.signMethod === "paper" ? "Bản giấy" : doc.signMethod === "electronic" ? "Ký số ĐT" : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[doc.current_status] || "bg-gray-100 text-gray-500"}`}>
                          {OUTBOUND_STATUS_LABELS[doc.current_status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {action && (
                          <button onClick={() => setSelected(prev => prev?.id === doc.id ? null : doc)}
                            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 font-medium ${action.btnClass}`}>
                            {doc.current_status === "DA_PHAT_HANH"
                              ? <><Send className="w-3 h-3" /> {action.label}</>
                              : <><Package className="w-3 h-3" /> {action.label}</>
                            }
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
