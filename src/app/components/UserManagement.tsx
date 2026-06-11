import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Search, Edit, Trash2, Shield, User, X, CheckCircle, AlertCircle } from "lucide-react";

const ROLES = ["Admin", "Lãnh đạo đơn vị", "Trưởng phòng ban", "Văn thư đơn vị", "Văn thư phòng ban", "Chuyên viên"];
const DEPTS = ["Ban Giám đốc", "Phòng Văn thư - Lưu trữ", "Phòng CNTT", "Phòng Kế hoạch", "Phòng Nhân sự"];

const initUsers = [
  { id: 1, name: "Nguyễn Văn A", username: "nvana", email: "nvana@stttt.gov.vn", role: "Lãnh đạo đơn vị", dept: "Ban Giám đốc", status: "active", lastLogin: "10/06/2024 14:30" },
  { id: 2, name: "Trần Thị B", username: "tthib", email: "tthib@stttt.gov.vn", role: "Văn thư đơn vị", dept: "Phòng Văn thư - Lưu trữ", status: "active", lastLogin: "10/06/2024 09:15" },
  { id: 3, name: "Lê Văn C", username: "lvanc", email: "lvanc@stttt.gov.vn", role: "Trưởng phòng ban", dept: "Phòng CNTT", status: "active", lastLogin: "09/06/2024 16:45" },
  { id: 4, name: "Phạm Thị D", username: "pthid", email: "pthid@stttt.gov.vn", role: "Chuyên viên", dept: "Phòng Nhân sự", status: "active", lastLogin: "09/06/2024 11:20" },
  { id: 5, name: "Hồ Văn E", username: "hvane", email: "hvane@stttt.gov.vn", role: "Trưởng phòng ban", dept: "Phòng Nhân sự", status: "inactive", lastLogin: "01/06/2024 08:00" },
  { id: 6, name: "Vũ Thị F", username: "vthif", email: "vthif@stttt.gov.vn", role: "Admin", dept: "Phòng CNTT", status: "active", lastLogin: "10/06/2024 07:50" },
];

const roleColor: Record<string, string> = {
  "Admin": "bg-red-100 text-red-700",
  "Lãnh đạo đơn vị": "bg-purple-100 text-purple-700",
  "Trưởng phòng ban": "bg-blue-100 text-blue-700",
  "Văn thư đơn vị": "bg-green-100 text-green-700",
  "Văn thư phòng ban": "bg-teal-100 text-teal-700",
  "Chuyên viên": "bg-gray-100 text-gray-600",
};

export default function UserManagement() {
  const [users, setUsers] = useState(initUsers);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", username: "", email: "", role: ROLES[5], dept: DEPTS[0] });

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!newUser.name || !newUser.username || !newUser.email) return;
    setUsers(prev => [...prev, {
      id: Date.now(), ...newUser, status: "active", lastLogin: "—"
    }]);
    setShowAdd(false);
    setNewUser({ name: "", username: "", email: "", role: ROLES[5], dept: DEPTS[0] });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-gray-500 text-sm mt-0.5">{users.length} người dùng trong hệ thống</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Thêm người dùng
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: "Tổng số", value: users.length, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Đang hoạt động", value: users.filter(u => u.status === "active").length, color: "text-green-600", bg: "bg-green-50" },
          { label: "Không hoạt động", value: users.filter(u => u.status === "inactive").length, color: "text-gray-500", bg: "bg-gray-100" },
          { label: "Quản trị viên", value: users.filter(u => u.role === "Admin").length, color: "text-red-600", bg: "bg-red-50" },
        ].map((s, i) => (
          <motion.div key={i} className={`${s.bg} rounded-xl p-4`}
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-sm text-gray-600 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 max-w-xs flex-1">
            <Search className="w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Tìm kiếm..." className="bg-transparent text-sm outline-none flex-1 placeholder-gray-400" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-left px-5 py-3 font-medium">Người dùng</th>
                <th className="text-left px-4 py-3 font-medium">Tên đăng nhập</th>
                <th className="text-left px-4 py-3 font-medium">Vai trò</th>
                <th className="text-left px-4 py-3 font-medium">Phòng ban</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Đăng nhập lần cuối</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <motion.tr key={user.id} className="border-t border-gray-50 hover:bg-gray-50"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-blue-600 text-xs font-bold">{user.name.split(" ").pop()?.charAt(0)}</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{user.name}</div>
                        <div className="text-xs text-gray-400">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-mono text-xs">{user.username}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor[user.role] || "bg-gray-100 text-gray-600"}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{user.dept}</td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 w-fit text-xs font-medium px-2 py-0.5 rounded-full ${user.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {user.status === "active" ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      {user.status === "active" ? "Hoạt động" : "Dừng"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{user.lastLogin}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Edit className="w-3.5 h-3.5" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                        onClick={() => setUsers(prev => prev.filter(u => u.id !== user.id))}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Add User Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}>
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">Thêm người dùng mới</h3>
                <button onClick={() => setShowAdd(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-500" /></button>
              </div>
              <div className="p-5 space-y-4">
                {[
                  { label: "Họ và tên", key: "name", placeholder: "Nguyễn Văn A" },
                  { label: "Tên đăng nhập", key: "username", placeholder: "nvana" },
                  { label: "Email", key: "email", placeholder: "nvana@stttt.gov.vn" },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                    <input value={(newUser as any)[f.key]} onChange={e => setNewUser(p => ({ ...p, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Vai trò</label>
                  <select value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phòng ban</label>
                  <select value={newUser.dept} onChange={e => setNewUser(p => ({ ...p, dept: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    {DEPTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Hủy</button>
                <button onClick={handleAdd} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
                  Thêm người dùng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
