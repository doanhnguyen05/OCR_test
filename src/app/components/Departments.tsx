import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Building2, Plus, Users, FileText, ChevronRight, X, Edit } from "lucide-react";

const depts = [
  { id: 1, name: "Ban Giám đốc", head: "Nguyễn Văn A", members: 3, docs: 45, color: "bg-blue-500" },
  { id: 2, name: "Phòng Văn thư - Lưu trữ", head: "Trần Thị B", members: 8, docs: 89, color: "bg-green-500" },
  { id: 3, name: "Phòng CNTT", head: "Lê Văn C", members: 12, docs: 32, color: "bg-purple-500" },
  { id: 4, name: "Phòng Kế hoạch - Tài chính", head: "Phạm Thị D", members: 10, docs: 56, color: "bg-amber-500" },
  { id: 5, name: "Phòng Nhân sự", head: "Hồ Văn E", members: 6, docs: 28, color: "bg-red-500" },
  { id: 6, name: "Phòng Hành chính", head: "Vũ Thị F", members: 7, docs: 41, color: "bg-indigo-500" },
];

export default function Departments() {
  const [selected, setSelected] = useState<typeof depts[0] | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Quản lý phòng ban</h1>
          <p className="text-gray-500 text-sm mt-0.5">{depts.length} phòng ban trong hệ thống</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Thêm phòng ban
        </button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {depts.map((dept, i) => (
          <motion.div
            key={dept.id}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md cursor-pointer group transition-all"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -2 }}
            onClick={() => setSelected(dept)}
          >
            <div className={`h-2 ${dept.color}`} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 ${dept.color} rounded-xl flex items-center justify-center`}>
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <button className="p-1.5 hover:bg-gray-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{dept.name}</h3>
              <p className="text-xs text-gray-500 mb-3">Trưởng phòng: {dept.head}</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span>{dept.members} thành viên</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-600">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span>{dept.docs} văn bản</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-end"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}>
            <motion.div className="bg-white w-80 h-full overflow-y-auto shadow-2xl"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              onClick={e => e.stopPropagation()}>
              <div className={`${selected.color} px-5 py-6 text-white`}>
                <button onClick={() => setSelected(null)} className="float-right text-white/70 hover:text-white mb-2"><X className="w-4 h-4" /></button>
                <Building2 className="w-8 h-8 mb-3 opacity-80" />
                <h3 className="font-bold text-lg">{selected.name}</h3>
                <p className="text-white/80 text-sm">Trưởng phòng: {selected.head}</p>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">{selected.members}</div>
                    <div className="text-xs text-gray-500">Thành viên</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">{selected.docs}</div>
                    <div className="text-xs text-gray-500">Văn bản</div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Thành viên tiêu biểu</h4>
                  <div className="space-y-2">
                    {["Thành viên 1", "Thành viên 2", "Thành viên 3"].map((m, i) => (
                      <div key={i} className="flex items-center gap-2.5 py-2 border-b border-gray-50">
                        <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                        </div>
                        <span className="text-sm text-gray-700">{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
