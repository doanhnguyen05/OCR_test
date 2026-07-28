import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Calendar, AlertCircle, Eye, X, Save, Download, Building2, User, Clock3 } from "lucide-react";

type CardStatus = "new" | "processing" | "pending_approval" | "completed";

interface KanbanCard {
  id: string;
  docId: string;
  title: string;
  from: string;
  priority: string;
  assignee: string;
  dueDate: string;
  status: CardStatus;
  overdue?: boolean;
}

const COLUMNS: { id: CardStatus; label: string; color: string; headerBg: string }[] = [
  { id: "new", label: "Mới nhận", color: "bg-blue-500", headerBg: "bg-blue-50 border-blue-200" },
  { id: "processing", label: "Đang xử lý", color: "bg-amber-500", headerBg: "bg-amber-50 border-amber-200" },
  { id: "pending_approval", label: "Chờ duyệt", color: "bg-purple-500", headerBg: "bg-purple-50 border-purple-200" },
  { id: "completed", label: "Hoàn thành", color: "bg-green-500", headerBg: "bg-green-50 border-green-200" },
];

const INIT_CARDS: KanbanCard[] = [
  { id: "1", docId: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB", from: "Bộ TT&TT", priority: "Khẩn", assignee: "Lê V. C.", dueDate: "12/06", status: "new" },
  { id: "2", docId: "ĐT-2024/151", title: "Thông báo họp Ban lãnh đạo tháng 6", from: "VP UBND", priority: "Thường", assignee: "Nguyễn T. C.", dueDate: "15/06", status: "new" },
  { id: "3", docId: "ĐT-2024/148", title: "Kế hoạch đào tạo chuyển đổi số", from: "Sở Nội vụ", priority: "Thường", assignee: "Lê V. C.", dueDate: "10/06", status: "processing", overdue: true },
  { id: "4", docId: "ĐT-2024/146", title: "Quy định bảo mật thông tin nội bộ", from: "Phòng CNTT", priority: "Quan trọng", assignee: "Nguyễn T. C.", dueDate: "14/06", status: "processing" },
  { id: "5", docId: "ĐT-2024/143", title: "Báo cáo kết quả triển khai Q2/2024", from: "Văn thư đơn vị", priority: "Thường", assignee: "Lê V. C.", dueDate: "11/06", status: "pending_approval" },
  { id: "6", docId: "ĐT-2024/138", title: "Công văn phối hợp liên cơ quan", from: "Sở Tư pháp", priority: "Thường", assignee: "Nguyễn T. C.", dueDate: "08/06", status: "completed" },
  { id: "7", docId: "ĐT-2024/135", title: "Đề xuất nâng cấp hạ tầng CNTT", from: "Phòng CNTT", priority: "Quan trọng", assignee: "Lê V. C.", dueDate: "07/06", status: "completed" },
];

const STAFF = ["Lê V. Chiến", "Nguyễn T. Cường", "Trần T. Mai", "Phạm T. Hoa"];

const priorityColor: Record<string, string> = {
  "Khẩn": "bg-red-100 text-red-600",
  "Quan trọng": "bg-orange-100 text-orange-600",
  "Thường": "bg-gray-100 text-gray-500",
};

function AddCardModal({ colId, colLabel, onAdd, onClose }: {
  colId: CardStatus; colLabel: string; onAdd: (card: KanbanCard) => void; onClose: () => void;
}) {
  const [form, setForm] = useState({ docId: "", title: "", from: "", priority: "Thường", assignee: STAFF[0], dueDate: "" });

  const handleAdd = () => {
    if (!form.title || !form.docId) { alert("Vui lòng nhập số hiệu và tiêu đề"); return; }
    onAdd({ ...form, id: Date.now().toString(), status: colId });
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Thêm thẻ công văn</h3>
            <p className="text-xs text-gray-400 mt-0.5">Cột: <span className="font-medium">{colLabel}</span></p>
          </div>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Số hiệu <span className="text-red-500">*</span></label>
              <input value={form.docId} onChange={e => setForm({ ...form, docId: e.target.value })}
                placeholder="ĐT-2024/xxx"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Độ ưu tiên</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none appearance-none">
                <option>Khẩn</option>
                <option>Quan trọng</option>
                <option>Thường</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Tiêu đề <span className="text-red-500">*</span></label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Tiêu đề công văn..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Nơi gửi</label>
            <input value={form.from} onChange={e => setForm({ ...form, from: e.target.value })}
              placeholder="Cơ quan gửi..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Phân công</label>
              <select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none appearance-none">
                {STAFF.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Hạn xử lý</label>
              <input value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })}
                placeholder="DD/MM"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
          </div>
        </div>
        <div className="px-6 pb-5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Hủy</button>
          <button onClick={handleAdd}
            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> Thêm thẻ
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CardDetail({ card, onClose }: { card: KanbanCard; onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-gray-100 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-5 py-3 z-10">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <button onClick={onClose} className="p-2 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50" title="Đóng chi tiết">
            <X className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-gray-900 truncate">{card.title}</h2>
            <p className="text-xs font-mono text-indigo-600 mt-0.5">{card.docId}</p>
          </div>
          <button className="flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-4 py-2 text-xs font-semibold">
            <Download className="w-3.5 h-3.5" /> Tải PDF
          </button>
        </div>
      </div>
      <div className="max-w-6xl mx-auto p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5">
        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl min-h-[800px] px-8 sm:px-14 py-12 text-gray-800">
          <div className="grid grid-cols-2 gap-8 text-center text-xs leading-relaxed">
            <div><p className="font-bold uppercase">{card.from}</p><p>Số: {card.docId}</p></div>
            <div><p className="font-bold uppercase">Cộng hòa xã hội chủ nghĩa Việt Nam</p><p>Độc lập - Tự do - Hạnh phúc</p></div>
          </div>
          <div className="text-center mt-14">
            <p className="font-bold">CÔNG VĂN</p>
            <h3 className="text-lg font-bold mt-2">Về việc: {card.title}</h3>
          </div>
          <div className="mt-12 space-y-5 text-sm leading-8 text-justify">
            <p><span className="font-semibold">Kính gửi:</span> Phòng CNTT và các đơn vị liên quan.</p>
            <p>Văn bản đề nghị các bộ phận được phân công nghiên cứu, tổ chức thực hiện và cập nhật đầy đủ kết quả xử lý trên hệ thống quản lý văn bản.</p>
            <p>Đơn vị chủ trì có trách nhiệm phối hợp với các đầu mối liên quan, bảo đảm tiến độ, chất lượng hồ sơ và tuân thủ quy định về bảo mật thông tin.</p>
            <p>Trong quá trình thực hiện, trường hợp phát sinh khó khăn, vướng mắc, đề nghị báo cáo Trưởng phòng để xem xét, chỉ đạo kịp thời.</p>
          </div>
        </div>
        <aside className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="font-bold text-sm text-gray-900 mb-4">Thông tin được phép xem</h3>
            <div className="space-y-4 text-xs">
              <div className="flex gap-2"><Building2 className="w-4 h-4 text-gray-400" /><div><p className="text-gray-400">Nơi gửi</p><p className="font-medium text-gray-800">{card.from}</p></div></div>
              <div className="flex gap-2"><User className="w-4 h-4 text-gray-400" /><div><p className="text-gray-400">Cán bộ xử lý</p><p className="font-medium text-gray-800">{card.assignee}</p></div></div>
              <div className="flex gap-2"><Clock3 className="w-4 h-4 text-gray-400" /><div><p className="text-gray-400">Hạn xử lý</p><p className="font-medium text-gray-800">{card.dueDate}</p></div></div>
              <div className="flex justify-between"><span className="text-gray-400">Độ ưu tiên</span><span className={`px-2 py-0.5 rounded-full ${priorityColor[card.priority]}`}>{card.priority}</span></div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <h3 className="font-bold text-sm text-gray-900 mb-3">Lịch sử xử lý</h3>
            <div className="space-y-3 text-xs">
              <div className="flex gap-2"><div className="w-2 h-2 bg-green-500 rounded-full mt-1.5" /><div><p className="font-medium text-gray-800">Đã tiếp nhận tại đơn vị</p><p className="text-gray-400">Văn thư đơn vị</p></div></div>
              <div className="flex gap-2"><div className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5" /><div><p className="font-medium text-gray-800">Đã chuyển đến phòng ban</p><p className="text-gray-400">Lãnh đạo đơn vị</p></div></div>
              <div className="flex gap-2"><div className="w-2 h-2 bg-amber-500 rounded-full mt-1.5" /><div><p className="font-medium text-gray-800">Đang xử lý</p><p className="text-gray-400">{card.assignee}</p></div></div>
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}

export default function KanbanBoard() {
  const [cards, setCards] = useState(INIT_CARDS);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<CardStatus | null>(null);
  const [addingTo, setAddingTo] = useState<{ id: CardStatus; label: string } | null>(null);
  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);

  const handleDragStart = (id: string) => setDragging(id);
  const handleDragOver = (e: React.DragEvent, col: CardStatus) => { e.preventDefault(); setDragOver(col); };
  const handleDrop = (col: CardStatus) => {
    if (!dragging) return;
    setCards(prev => prev.map(c => c.id === dragging ? { ...c, status: col } : c));
    setDragging(null); setDragOver(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Kanban Board — Xử lý công văn</h1>
          <p className="text-gray-500 text-xs mt-0.5">Kéo thả thẻ để cập nhật trạng thái · Nhấn + để thêm thẻ mới</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="bg-red-50 text-red-600 px-2 py-1 rounded-lg font-medium">{cards.filter(c => c.overdue).length} Quá hạn</span>
          <span className="bg-gray-100 px-2 py-1 rounded-lg">{cards.length} tổng</span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-4">
        <div className="flex gap-4 h-full min-w-[900px]">
          {COLUMNS.map(col => {
            const colCards = cards.filter(c => c.status === col.id);
            return (
              <div key={col.id}
                className={`flex-1 flex flex-col rounded-2xl border ${dragOver === col.id ? "border-blue-400 bg-blue-50/40" : "border-gray-200 bg-gray-50"} transition-colors`}
                onDragOver={e => handleDragOver(e, col.id)}
                onDrop={() => handleDrop(col.id)}
                onDragLeave={() => setDragOver(null)}>
                <div className={`flex items-center justify-between px-4 py-3 rounded-t-2xl border-b ${col.headerBg}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                    <span className="text-sm font-semibold text-gray-800">{col.label}</span>
                    <span className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-xs font-bold text-gray-600 shadow-sm">
                      {colCards.length}
                    </span>
                  </div>
                  <button onClick={() => setAddingTo({ id: col.id, label: col.label })}
                    className="p-1 hover:bg-white rounded-lg text-gray-400 hover:text-blue-600 transition-colors"
                    title={`Thêm thẻ vào cột ${col.label}`}>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  <AnimatePresence>
                    {colCards.map(card => (
                      <motion.div key={card.id} layout
                        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                        className={`bg-white rounded-xl border shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-all group ${card.overdue ? "border-red-300 bg-red-50/20" : "border-gray-200"}`}
                        draggable onDragStart={() => handleDragStart(card.id)}>
                        <div className="p-3.5">
                          {card.overdue && (
                            <div className="flex items-center gap-1 text-xs text-red-500 font-medium mb-2">
                              <AlertCircle className="w-3 h-3" /> Quá hạn
                            </div>
                          )}
                          <div className="text-xs font-mono text-blue-600 font-semibold mb-1">{card.docId}</div>
                          <p className="text-sm text-gray-800 font-medium leading-snug mb-2 line-clamp-2">{card.title}</p>
                          <div className="text-xs text-gray-400 mb-2.5">Từ: {card.from}</div>
                          <div className="flex items-center justify-between">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[card.priority]}`}>{card.priority}</span>
                            <span className="flex items-center gap-0.5 text-xs text-gray-400">
                              <Calendar className="w-3 h-3" />{card.dueDate}
                            </span>
                          </div>
                          <div className="mt-2.5 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-[10px]">
                                {card.assignee.charAt(0)}
                              </div>
                              {card.assignee}
                            </div>
                            <button onClick={event => { event.stopPropagation(); setSelectedCard(card); }}
                              className="p-1.5 hover:bg-indigo-50 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors"
                              title="Xem chi tiết công văn">
                              <Eye className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Add card inline button */}
                  <button onClick={() => setAddingTo({ id: col.id, label: col.label })}
                    className="w-full py-2 border border-dashed border-gray-300 rounded-xl text-xs text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all flex items-center justify-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Thêm thẻ
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedCard && <CardDetail card={selectedCard} onClose={() => setSelectedCard(null)} />}
        {addingTo && (
          <AddCardModal
            colId={addingTo.id}
            colLabel={addingTo.label}
            onAdd={card => setCards(prev => [card, ...prev])}
            onClose={() => setAddingTo(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
