import { useState } from "react";
import { motion } from "motion/react";
import { Search, Plus, Star, Trash2, Edit, Eye, Filter, Grid, List } from "lucide-react";
import { useNavigate } from "react-router";

const mockSigs = [
  { id: 1, name: "Chữ ký chính thức", type: "draw", created: "01/06/2024", isDefault: true, usedCount: 24 },
  { id: 2, name: "Chữ ký viết tắt", type: "text", created: "15/05/2024", isDefault: false, usedCount: 12 },
  { id: 3, name: "Chữ ký scan", type: "upload", created: "10/04/2024", isDefault: false, usedCount: 8 },
  { id: 4, name: "Chữ ký họp", type: "draw", created: "20/03/2024", isDefault: false, usedCount: 5 },
  { id: 5, name: "Chữ ký phê duyệt", type: "text", created: "05/03/2024", isDefault: false, usedCount: 17 },
  { id: 6, name: "Chữ ký nhanh", type: "draw", created: "01/02/2024", isDefault: false, usedCount: 31 },
];

export default function SignatureLibrary() {
  const navigate = useNavigate();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [sigs, setSigs] = useState(mockSigs);
  const [filter, setFilter] = useState("all");

  const filtered = sigs.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || s.type === filter;
    return matchSearch && matchFilter;
  });

  const typeLabel: Record<string, string> = { draw: "Vẽ tay", text: "Văn bản", upload: "Scan" };
  const typeColor: Record<string, string> = {
    draw: "bg-blue-100 text-blue-700",
    text: "bg-purple-100 text-purple-700",
    upload: "bg-green-100 text-green-700",
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Thư viện chữ ký</h1>
          <p className="text-gray-500 text-sm mt-0.5">{sigs.length} chữ ký trong thư viện</p>
        </div>
        <button onClick={() => navigate("/signature/profiles")}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Thêm chữ ký
        </button>
      </motion.div>

      {/* Toolbar */}
      <motion.div className="flex items-center gap-3 mb-5" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
          <Search className="w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Tìm kiếm chữ ký..."
            className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400" />
        </div>
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl px-2 py-1.5">
          {["all", "draw", "text", "upload"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${filter === f ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
              {f === "all" ? "Tất cả" : typeLabel[f]}
            </button>
          ))}
        </div>
        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
          <button onClick={() => setView("grid")} className={`p-1.5 rounded-lg ${view === "grid" ? "bg-blue-100 text-blue-600" : "text-gray-400"}`}>
            <Grid className="w-4 h-4" />
          </button>
          <button onClick={() => setView("list")} className={`p-1.5 rounded-lg ${view === "list" ? "bg-blue-100 text-blue-600" : "text-gray-400"}`}>
            <List className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {view === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((s, i) => (
            <motion.div
              key={s.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all group"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              {/* Preview */}
              <div className="h-24 bg-gradient-to-br from-slate-50 to-gray-100 flex items-center justify-center relative">
                {s.isDefault && (
                  <span className="absolute top-1.5 right-1.5 bg-amber-400 text-white text-xs px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5" /> Mặc định
                  </span>
                )}
                <span className="text-lg text-gray-500 font-bold" style={{ fontFamily: "cursive", fontStyle: "italic" }}>Nguyễn Văn A</span>
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-800 truncate">{s.name}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ml-1 flex-shrink-0 ${typeColor[s.type]}`}>{typeLabel[s.type]}</span>
                </div>
                <div className="text-xs text-gray-400 mb-2">{s.created} · Dùng {s.usedCount} lần</div>
                <div className="flex items-center gap-1">
                  <button className="flex-1 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-1">
                    <Eye className="w-3 h-3" /> Xem
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit className="w-3 h-3" />
                  </button>
                  <button onClick={() => setSigs(prev => prev.filter(sig => sig.id !== s.id))}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100">
                <th className="text-left px-5 py-3 font-medium">Tên chữ ký</th>
                <th className="text-left px-4 py-3 font-medium">Loại</th>
                <th className="text-left px-4 py-3 font-medium">Ngày tạo</th>
                <th className="text-left px-4 py-3 font-medium">Số lần dùng</th>
                <th className="text-left px-4 py-3 font-medium">Mặc định</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <motion.tr key={s.id} className="border-t border-gray-50 hover:bg-gray-50"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-xs text-gray-500 font-bold italic" style={{ fontFamily: "cursive" }}>ABC</span>
                      </div>
                      <span className="font-medium text-gray-800">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${typeColor[s.type]}`}>{typeLabel[s.type]}</span></td>
                  <td className="px-4 py-3 text-gray-500">{s.created}</td>
                  <td className="px-4 py-3 text-gray-500">{s.usedCount}</td>
                  <td className="px-4 py-3">
                    {s.isDefault ? <span className="text-amber-500 flex items-center gap-1 text-xs"><Star className="w-3 h-3" /> Mặc định</span> : <span className="text-gray-400 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button className="text-xs text-blue-600 hover:underline">Xem</button>
                      <button className="text-xs text-gray-500 hover:text-blue-600">Sửa</button>
                      <button onClick={() => setSigs(prev => prev.filter(sig => sig.id !== s.id))}
                        className="text-xs text-red-400 hover:text-red-600">Xóa</button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
