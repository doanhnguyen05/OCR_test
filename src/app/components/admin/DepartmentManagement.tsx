import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Building2, Plus, Search, Users, Edit2, Trash2, X, Save, Download, Filter, ToggleLeft, ToggleRight } from "lucide-react";

interface Dept {
  id: string;
  name: string;
  code: string;
  head: string;
  members: number;
  type: string;
  active: boolean;
}

const INIT_DEPTS: Dept[] = [
  { id: "1", name: "Phòng Công nghệ thông tin", code: "CNTT", head: "Nguyễn T. Cường", members: 8, type: "Chuyên môn", active: true },
  { id: "2", name: "Văn thư - Lưu trữ", code: "VTLT", head: "Trần T. Mai", members: 5, type: "Hành chính", active: true },
  { id: "3", name: "Kế hoạch - Tài chính", code: "KHTC", head: "Lê V. Chiến", members: 7, type: "Chuyên môn", active: true },
  { id: "4", name: "Phòng Nhân sự", code: "NS", head: "Phạm T. Hoa", members: 4, type: "Hành chính", active: true },
  { id: "5", name: "Phòng Hành chính - Tổng hợp", code: "HCTH", head: "Nguyễn V. An", members: 6, type: "Hành chính", active: true },
  { id: "6", name: "Phòng Kỹ thuật", code: "KT", head: "Trần V. Bình", members: 9, type: "Chuyên môn", active: false },
];

function DeptForm({ dept, onSave, onClose }: { dept?: Dept; onSave: (d: Dept) => void; onClose: () => void }) {
  const [form, setForm] = useState<Dept>(dept || { id: Date.now().toString(), name: "", code: "", head: "", members: 0, type: "Chuyên môn", active: true });
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">{dept ? "Chỉnh sửa phòng ban" : "Thêm phòng ban"}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Tên phòng ban <span className="text-red-500">*</span></label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Mã phòng ban</label>
              <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Loại</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none appearance-none">
                <option>Chuyên môn</option>
                <option>Hành chính</option>
                <option>Hỗ trợ</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Trưởng phòng</label>
            <input value={form.head} onChange={e => setForm({ ...form, head: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Số nhân viên</label>
            <input type="number" value={form.members} onChange={e => setForm({ ...form, members: Number(e.target.value) })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-2 block">Trạng thái hoạt động</label>
            <button type="button" onClick={() => setForm({ ...form, active: !form.active })}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border text-sm font-medium transition-all w-full ${form.active ? "border-green-200 bg-green-50 text-green-700" : "border-gray-200 bg-gray-50 text-gray-500"}`}>
              {form.active ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
              {form.active ? "Đang hoạt động" : "Ngừng hoạt động"}
            </button>
          </div>
        </div>
        <div className="px-6 pb-5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Hủy</button>
          <button onClick={() => { if (!form.name) return alert("Nhập tên phòng ban"); onSave(form); }}
            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> Lưu
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function exportCSV(depts: Dept[]) {
  const rows = [["Tên phòng ban", "Mã", "Trưởng phòng", "Nhân sự", "Loại", "Trạng thái"],
    ...depts.map(d => [d.name, d.code, d.head, d.members, d.type, d.active ? "Hoạt động" : "Ngừng"])];
  const csv = rows.map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "phong-ban.csv"; a.click();
  URL.revokeObjectURL(url);
}

export default function DepartmentManagement() {
  const [depts, setDepts] = useState(INIT_DEPTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Dept | undefined>();

  const filtered = depts.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.code.toLowerCase().includes(search.toLowerCase()) || d.head.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "Tất cả" || d.type === typeFilter;
    const matchStatus = statusFilter === "Tất cả" || (statusFilter === "Hoạt động" ? d.active : !d.active);
    return matchSearch && matchType && matchStatus;
  });

  const saveDept = (d: Dept) => {
    setDepts(prev => prev.find(x => x.id === d.id) ? prev.map(x => x.id === d.id ? d : x) : [d, ...prev]);
    setShowForm(false);
    setEditing(undefined);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Quản lý Phòng ban</h1>
            <p className="text-gray-500 text-sm mt-0.5">Cơ cấu tổ chức · Nhân sự · Phân công</p>
          </div>
          <button onClick={() => exportCSV(filtered)}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">
            <Download className="w-4 h-4" /> Xuất file
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Tổng phòng ban", value: depts.length, color: "bg-blue-100 text-blue-600" },
          { label: "Đang hoạt động", value: depts.filter(d => d.active).length, color: "bg-green-100 text-green-600" },
          { label: "Tổng nhân sự", value: depts.reduce((s, d) => s + d.members, 0), color: "bg-purple-100 text-purple-600" },
        ].map(s => (
          <motion.div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2 ${s.color}`}>
              <Building2 className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm phòng ban, mã, trưởng phòng..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none text-gray-600">
              <option>Tất cả</option>
              <option>Chuyên môn</option>
              <option>Hành chính</option>
              <option>Hỗ trợ</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
            {["Tất cả", "Hoạt động", "Ngừng"].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${statusFilter === s ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                {s}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-gray-400">{filtered.length} kết quả</span>
            <button onClick={() => { setEditing(undefined); setShowForm(true); }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Thêm phòng ban
            </button>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs">
              <th className="text-left px-5 py-3 font-medium">Phòng ban</th>
              <th className="text-left px-4 py-3 font-medium">Mã</th>
              <th className="text-left px-4 py-3 font-medium">Trưởng phòng</th>
              <th className="text-left px-4 py-3 font-medium">Nhân sự</th>
              <th className="text-left px-4 py-3 font-medium">Loại</th>
              <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
              <th className="text-left px-4 py-3 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400 text-xs">Không tìm thấy phòng ban phù hợp</td></tr>
            ) : filtered.map(dept => (
              <motion.tr key={dept.id} className="border-t border-gray-50 hover:bg-gray-50/50"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="font-medium text-gray-800 text-sm">{dept.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-blue-600 font-semibold">{dept.code}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{dept.head}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-600">
                    <Users className="w-3 h-3" /> {dept.members}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{dept.type}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setDepts(prev => prev.map(d => d.id === dept.id ? { ...d, active: !d.active } : d))}
                    className={`text-xs px-2 py-0.5 rounded-full font-medium cursor-pointer transition-colors ${dept.active ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                    {dept.active ? "Hoạt động" : "Ngừng"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditing(dept); setShowForm(true); }}
                      className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDepts(prev => prev.filter(d => d.id !== dept.id))}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showForm && <DeptForm dept={editing} onSave={saveDept} onClose={() => { setShowForm(false); setEditing(undefined); }} />}
      </AnimatePresence>
    </div>
  );
}
