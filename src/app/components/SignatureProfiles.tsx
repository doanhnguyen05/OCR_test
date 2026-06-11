import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Upload, PenTool, Type, Star, Trash2, Edit, CheckCircle, X, Eye } from "lucide-react";

const FONTS = ["Dancing Script", "Great Vibes", "Pacifico", "Satisfy", "Allura"];

const mockProfiles = [
  { id: 1, name: "Chữ ký chính thức", type: "draw", date: "01/06/2024", isDefault: true, status: "active" },
  { id: 2, name: "Chữ ký viết tắt", type: "text", date: "15/05/2024", isDefault: false, status: "active" },
  { id: 3, name: "Chữ ký scan", type: "upload", date: "10/04/2024", isDefault: false, status: "active" },
];

type Method = "upload" | "draw" | "text" | null;

export default function SignatureProfiles() {
  const [showCreate, setShowCreate] = useState(false);
  const [method, setMethod] = useState<Method>(null);
  const [textName, setTextName] = useState("Nguyễn Văn A");
  const [selectedFont, setSelectedFont] = useState(FONTS[0]);
  const [profiles, setProfiles] = useState(mockProfiles);
  const [profileName, setProfileName] = useState("");
  const [previewOpen, setPreviewOpen] = useState<number | null>(null);

  const handleSetDefault = (id: number) => {
    setProfiles(prev => prev.map(p => ({ ...p, isDefault: p.id === id })));
  };

  const handleDelete = (id: number) => {
    setProfiles(prev => prev.filter(p => p.id !== id));
  };

  const handleSave = () => {
    if (!profileName || !method) return;
    setProfiles(prev => [...prev, {
      id: Date.now(), name: profileName, type: method,
      date: new Date().toLocaleDateString("vi-VN"), isDefault: false, status: "active"
    }]);
    setShowCreate(false);
    setMethod(null);
    setProfileName("");
  };

  const typeLabel: Record<string, string> = { draw: "Vẽ tay", text: "Văn bản", upload: "Tải lên" };
  const typeColor: Record<string, string> = {
    draw: "bg-blue-100 text-blue-700",
    text: "bg-purple-100 text-purple-700",
    upload: "bg-green-100 text-green-700",
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Hồ sơ chữ ký</h1>
          <p className="text-gray-500 text-sm mt-0.5">Quản lý và tạo hồ sơ chữ ký cá nhân</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Tạo hồ sơ mới
        </button>
      </motion.div>

      {/* Profile cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {profiles.map((p, i) => (
          <motion.div
            key={p.id}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.08 }}
          >
            {/* Signature preview area */}
            <div className="h-28 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center relative">
              {p.isDefault && (
                <div className="absolute top-2 right-2 bg-amber-400 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3" /> Mặc định
                </div>
              )}
              {p.type === "text" ? (
                <span className="text-2xl text-gray-600" style={{ fontFamily: "cursive", fontStyle: "italic" }}>
                  {textName}
                </span>
              ) : p.type === "draw" ? (
                <div className="flex items-center gap-2 text-gray-400">
                  <PenTool className="w-6 h-6" />
                  <span className="text-sm">Chữ ký vẽ tay</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-gray-400">
                  <Upload className="w-6 h-6" />
                  <span className="text-sm">Chữ ký scan</span>
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-gray-800 text-sm">{p.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${typeColor[p.type]}`}>{typeLabel[p.type]}</span>
              </div>
              <p className="text-xs text-gray-400 mb-3">Tạo ngày {p.date}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPreviewOpen(p.id)} className="flex-1 text-center py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-1">
                  <Eye className="w-3 h-3" /> Xem
                </button>
                <button onClick={() => handleSetDefault(p.id)} disabled={p.isDefault}
                  className={`flex-1 py-1.5 text-xs rounded-lg border flex items-center justify-center gap-1 ${p.isDefault ? "text-amber-600 border-amber-200 bg-amber-50" : "text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                  <Star className="w-3 h-3" /> {p.isDefault ? "Mặc định" : "Đặt mặc định"}
                </button>
                <button onClick={() => handleDelete(p.id)}
                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Add new card */}
        <motion.div
          className="bg-white rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center h-48 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all group"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: profiles.length * 0.08 }}
          onClick={() => setShowCreate(true)}
        >
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2 group-hover:bg-blue-200 transition-colors">
            <Plus className="w-5 h-5 text-blue-600" />
          </div>
          <span className="text-sm text-gray-500 group-hover:text-blue-600">Thêm hồ sơ mới</span>
        </motion.div>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && setShowCreate(false)}
          >
            <motion.div
              className="bg-white rounded-2xl w-full max-w-lg shadow-2xl"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-bold text-gray-900">Tạo hồ sơ chữ ký mới</h2>
                <button onClick={() => setShowCreate(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tên hồ sơ</label>
                  <input value={profileName} onChange={e => setProfileName(e.target.value)}
                    placeholder="Nhập tên hồ sơ chữ ký..."
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phương thức tạo chữ ký</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { key: "upload", icon: <Upload className="w-5 h-5" />, label: "Tải lên ảnh", desc: "PNG, JPG" },
                      { key: "draw", icon: <PenTool className="w-5 h-5" />, label: "Vẽ chữ ký", desc: "Chuột / Cảm ứng" },
                      { key: "text", icon: <Type className="w-5 h-5" />, label: "Văn bản", desc: "Chọn font chữ" },
                    ].map(m => (
                      <button
                        key={m.key}
                        onClick={() => setMethod(m.key as Method)}
                        className={`border-2 rounded-xl p-3 text-center transition-all ${method === m.key ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}
                      >
                        <div className={`mx-auto w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${method === m.key ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"}`}>
                          {m.icon}
                        </div>
                        <div className="text-xs font-medium text-gray-800">{m.label}</div>
                        <div className="text-xs text-gray-400">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Method-specific content */}
                {method === "upload" && (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-400 cursor-pointer transition-colors">
                    <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Kéo thả hoặc <span className="text-blue-600">chọn file</span></p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG (nền trong suốt)</p>
                  </div>
                )}

                {method === "draw" && (
                  <div>
                    <div className="border-2 border-gray-200 rounded-xl bg-gray-50 h-32 flex items-center justify-center cursor-crosshair">
                      <p className="text-sm text-gray-400">Vẽ chữ ký của bạn tại đây</p>
                    </div>
                    <button className="mt-2 text-xs text-gray-500 hover:text-red-500">Xóa và vẽ lại</button>
                  </div>
                )}

                {method === "text" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Tên hiển thị</label>
                      <input value={textName} onChange={e => setTextName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-2">Chọn phông chữ</label>
                      <div className="flex gap-2 flex-wrap">
                        {FONTS.map(f => (
                          <button key={f} onClick={() => setSelectedFont(f)}
                            className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${selectedFont === f ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
                            style={{ fontFamily: f }}>
                            {f.split(" ")[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-xl h-16 flex items-center justify-center border border-gray-200">
                      <span className="text-2xl text-gray-700" style={{ fontFamily: selectedFont, fontStyle: "italic" }}>{textName}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
                <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Hủy</button>
                <button onClick={handleSave} disabled={!profileName || !method}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Lưu hồ sơ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
