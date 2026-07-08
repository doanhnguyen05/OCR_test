import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { Plus, FileText, Edit3, Send, CheckCircle, X, Save, Eye, Trash2, Clock, RotateCcw } from "lucide-react";

interface Draft {
  id: string;
  docNo: string;
  title: string;
  type: string;
  to: string;
  content: string;
  note: string;
  status: "DU_THAO" | "CHO_DUYET_PHONG" | "CHO_DUYET_DON_VI" | "DA_DUYET" | "TRA_LAI" | "DA_PHAT_HANH";
  date: string;
  version: number;
  feedback?: string;
}

const INIT_DRAFTS: Draft[] = [
  {
    id: "D001", docNo: "DT-2024/007", title: "Đề xuất phương án triển khai chữ ký số", type: "Công văn",
    to: "Trưởng phòng CNTT", date: "10/06/2024",
    content: "Kính gửi Trưởng phòng CNTT,\n\nCăn cứ vào công văn số 45/2024/CV-BTTTT của Bộ TT&TT về việc triển khai chữ ký số, tôi xin đề xuất phương án triển khai như sau:\n\n1. Lựa chọn nhà cung cấp CA đã được Bộ TT&TT công nhận\n2. Dự trù kinh phí: 850 triệu đồng\n3. Lộ trình: 3 tháng (7-9/2024)\n\nKính trình Trưởng phòng xem xét và phê duyệt.",
    note: "", status: "DU_THAO", version: 1,
  },
  {
    id: "D002", docNo: "DT-2024/008", title: "Báo cáo tổng kết Q2 phòng CNTT", type: "Báo cáo",
    to: "Lãnh đạo đơn vị", date: "09/06/2024",
    content: "BÁO CÁO TỔNG KẾT HOẠT ĐỘNG Q2/2024\nPhòng Công nghệ thông tin\n\n1. Kết quả đạt được\n- Triển khai thành công 3/5 hệ thống CNTT theo kế hoạch\n- Đào tạo 45 cán bộ sử dụng phần mềm mới\n\n2. Tồn tại, hạn chế\n- Chưa hoàn thành 2 hệ thống do khó khăn ngân sách\n\n3. Kế hoạch Q3...",
    note: "Chú ý bổ sung số liệu cụ thể cho phần 2", status: "CHO_DUYET_PHONG", version: 2,
    feedback: "Bổ sung thêm số liệu chi tiết phần kết quả. Revise lại format theo mẫu BM-BC-01.",
  },
];

const TYPES = ["Công văn", "Quyết định", "Thông báo", "Báo cáo", "Kế hoạch", "Tờ trình"];

const statusConf: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  DU_THAO: { label: "Bản nháp", cls: "bg-gray-100 text-gray-600", icon: <Edit3 className="w-3 h-3" /> },
  CHO_DUYET_PHONG: { label: "Chờ duyệt TP", cls: "bg-amber-100 text-amber-700", icon: <Clock className="w-3 h-3" /> },
  CHO_DUYET_DON_VI: { label: "Chờ duyệt LD", cls: "bg-blue-100 text-blue-700", icon: <Clock className="w-3 h-3" /> },
  DA_DUYET: { label: "Đã phê duyệt", cls: "bg-green-100 text-green-700", icon: <CheckCircle className="w-3 h-3" /> },
  TRA_LAI: { label: "Trả lại", cls: "bg-red-100 text-red-700", icon: <RotateCcw className="w-3 h-3" /> },
  DA_PHAT_HANH: { label: "Đã phát hành", cls: "bg-indigo-100 text-indigo-700", icon: <Send className="w-3 h-3" /> },
};

function DraftEditor({ draft, onSave, onClose, isNew }: {
  draft: Draft; onSave: (d: Draft) => void; onClose: () => void; isNew: boolean;
}) {
  const [form, setForm] = useState(draft);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{isNew ? "Soạn văn bản mới" : `Chỉnh sửa — ${draft.docNo}`}</h3>
              <p className="text-xs text-gray-400">Version {form.version}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
              <button onClick={() => setActiveTab("edit")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${activeTab === "edit" ? "bg-white shadow-sm text-gray-800" : "text-gray-500"}`}>
                <Edit3 className="w-3 h-3 inline mr-1" />Soạn thảo
              </button>
              <button onClick={() => setActiveTab("preview")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${activeTab === "preview" ? "bg-white shadow-sm text-gray-800" : "text-gray-500"}`}>
                <Eye className="w-3 h-3 inline mr-1" />Xem trước
              </button>
            </div>
            <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "edit" ? (
            <div className="p-6 space-y-4">
              {form.feedback && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2">
                  <RotateCcw className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-amber-700">Nhận xét từ Trưởng phòng:</p>
                    <p className="text-xs text-amber-800 mt-0.5">{form.feedback}</p>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Tiêu đề văn bản <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Loại văn bản</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ngày soạn</label>
                  <input value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Kính gửi</label>
                  <input value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Nội dung văn bản <span className="text-red-500">*</span></label>
                <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={12}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono leading-relaxed" />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ghi chú / Lý do chỉnh sửa</label>
                <input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
            </div>
          ) : (
            <div className="p-6 bg-gray-50 min-h-full">
              <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-8 max-w-2xl mx-auto">
                <div className="text-center mb-6 space-y-1">
                  <p className="text-xs font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="text-xs">Độc lập - Tự do - Hạnh phúc</p>
                  <div className="w-24 h-px bg-gray-400 mx-auto mt-1" />
                </div>
                <div className="flex justify-between text-xs mb-4">
                  <div>
                    <p className="font-bold">SỞ TT&TT — PHÒNG CNTT</p>
                    <p className="text-gray-500">Số: {form.docNo}</p>
                  </div>
                  <div className="text-right text-gray-500">
                    <p>Ngày {form.date}</p>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <p className="font-bold text-sm">{form.type.toUpperCase()}</p>
                  <p className="text-xs font-medium mt-0.5">{form.title}</p>
                </div>
                <p className="text-xs text-gray-600 mb-3">Kính gửi: {form.to}</p>
                <p className="text-xs text-gray-700 whitespace-pre-line leading-relaxed">{form.content}</p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">Hủy</button>
          <button onClick={() => onSave({ ...form, status: "DU_THAO", version: form.version })}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">
            <Save className="w-3.5 h-3.5" /> Lưu nháp
          </button>
          <button onClick={() => onSave({ ...form, status: "CHO_DUYET_PHONG", version: form.version + (form.feedback ? 1 : 0) })}
            className="ml-auto flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <Send className="w-3.5 h-3.5" /> Trình duyệt Trưởng phòng
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const newDraft = (): Draft => ({
  id: Date.now().toString(), docNo: `DT-2024/${String(Math.floor(Math.random() * 900) + 100)}`,
  title: "", type: "Công văn", to: "", content: "", note: "", status: "DU_THAO",
  date: new Date().toLocaleDateString("vi-VN"), version: 1,
});

export default function CVDraftDoc() {
  const [drafts, setDrafts] = useState<Draft[]>(INIT_DRAFTS);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);

  const saveDraft = (d: Draft) => {
    setDrafts(prev => prev.find(x => x.id === d.id) ? prev.map(x => x.id === d.id ? d : x) : [d, ...prev]);
    setEditing(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Soạn thảo công văn đi</h1>
            <p className="text-gray-500 text-sm mt-0.5">Soạn thảo → Trình duyệt Trưởng phòng → Lãnh đạo phê duyệt → Phát hành</p>
          </div>
          <button onClick={() => { const d = newDraft(); setEditing(d); setIsNew(true); }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Soạn văn bản mới
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: "Bản nháp", count: drafts.filter(d => d.status === "DU_THAO").length, cls: "text-gray-800" },
          { label: "Đang chờ duyệt", count: drafts.filter(d => d.status === "CHO_DUYET_PHONG" || d.status === "CHO_DUYET_DON_VI").length, cls: "text-amber-700" },
          { label: "Đã phát hành", count: drafts.filter(d => d.status === "DA_PHAT_HANH" || d.status === "DA_DUYET").length, cls: "text-green-700" },
        ].map(s => (
          <motion.div key={s.label} className="bg-white rounded-xl border border-gray-200 p-3.5 text-center"
            initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className={`text-2xl font-bold ${s.cls}`}>{s.count}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Draft list */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-sm">Danh sách văn bản đang soạn thảo</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {drafts.map((d, i) => {
            const sc = statusConf[d.status];
            return (
              <motion.div key={d.id} className="px-5 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-mono text-xs text-blue-600 font-semibold">{d.docNo}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${sc.cls}`}>
                        {sc.icon} {sc.label}
                      </span>
                      <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{d.type}</span>
                      {d.version > 1 && <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">v{d.version}</span>}
                    </div>
                    <p className="font-medium text-gray-900 text-sm">{d.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Kính gửi: {d.to} · {d.date}</p>
                    {d.feedback && (
                      <p className="text-xs text-amber-700 mt-1.5 bg-amber-50 px-2.5 py-1.5 rounded-lg truncate">
                        <span className="font-medium">Nhận xét:</span> {d.feedback}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {(d.status === "DU_THAO" || d.status === "TRA_LAI") && (
                      <button onClick={() => { setEditing(d); setIsNew(false); }}
                        className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                        <Edit3 className="w-3.5 h-3.5" /> Chỉnh sửa
                      </button>
                    )}
                    {d.status === "DU_THAO" && (
                      <button onClick={() => setDrafts(prev => prev.filter(x => x.id !== d.id))}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {d.status !== "DU_THAO" && d.status !== "TRA_LAI" && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> Đang xử lý
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          {drafts.length === 0 && (
            <div className="text-center py-16">
              <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Chưa có văn bản nào</p>
              <button onClick={() => { const d = newDraft(); setEditing(d); setIsNew(true); }}
                className="mt-3 text-xs text-blue-600 hover:underline">Soạn văn bản đầu tiên →</button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {editing && <DraftEditor draft={editing} onSave={saveDraft} onClose={() => setEditing(null)} isNew={isNew} />}
      </AnimatePresence>
    </div>
  );
}
