import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Edit2, Trash2, Search, Shield, X, Save } from "lucide-react";

type Role = "admin" | "vtdv" | "vtpb" | "tp" | "ld";

interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  dept: string;
  status: "active" | "inactive";
  lastLogin: string;
}

const ROLE_LABELS: Record<Role, { label: string; color: string }> = {
  admin: { label: "Admin", color: "bg-red-100 text-red-700" },
  vtdv: { label: "Văn thư ĐV", color: "bg-blue-100 text-blue-700" },
  vtpb: { label: "Văn thư PB", color: "bg-indigo-100 text-indigo-700" },
  tp: { label: "Trưởng phòng", color: "bg-purple-100 text-purple-700" },
  ld: { label: "Lãnh đạo", color: "bg-amber-100 text-amber-700" },
};

const INIT_USERS: User[] = [
  { id: "1", name: "Nguyễn Quản Trị", username: "admin", email: "admin@unit.gov.vn", role: "admin", dept: "Phòng CNTT", status: "active", lastLogin: "10/06/2024 08:30" },
  { id: "2", name: "Trần Văn Thư", username: "vtdv", email: "vtdv@unit.gov.vn", role: "vtdv", dept: "Văn phòng", status: "active", lastLogin: "10/06/2024 09:15" },
  { id: "3", name: "Lê Thị Phòng", username: "vtpb", email: "vtpb@unit.gov.vn", role: "vtpb", dept: "Phòng CNTT", status: "active", lastLogin: "09/06/2024 14:20" },
  { id: "4", name: "Phạm Trưởng Phòng", username: "truongphong", email: "tp@unit.gov.vn", role: "tp", dept: "Phòng CNTT", status: "active", lastLogin: "10/06/2024 07:45" },
  { id: "5", name: "Nguyễn Lãnh Đạo", username: "lanhdao", email: "ld@unit.gov.vn", role: "ld", dept: "Ban Lãnh đạo", status: "active", lastLogin: "10/06/2024 08:00" },
  { id: "6", name: "Hoàng Thị Bình", username: "htbinh", email: "htbinh@unit.gov.vn", role: "vtpb", dept: "Phòng KH-TC", status: "inactive", lastLogin: "01/06/2024 10:00" },
];

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>(INIT_USERS);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<Partial<User> | null>(null);

  const openNew = () => { setEditUser({ name: "", username: "", email: "", role: "vtpb", dept: "", status: "active" }); setShowModal(true); };
  const openEdit = (u: User) => { setEditUser({ ...u }); setShowModal(true); };
  const save = () => {
    if (!editUser) return;
    if (editUser.id) {
      setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, ...editUser } as User : u));
    } else {
      setUsers(prev => [...prev, { ...editUser, id: String(prev.length + 1), lastLogin: "—" } as User]);
    }
    setShowModal(false);
    setEditUser(null);
  };
  const del = (id: string) => setUsers(prev => prev.filter(u => u.id !== id));

  const filtered = users.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.username.includes(search) || u.email.includes(search));

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="mb-6 flex items-center justify-between" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-gray-500 text-sm mt-0.5">Thêm, sửa, xóa tài khoản và phân quyền vai trò</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Thêm người dùng
        </button>
      </motion.div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex gap-3">
          <div className="flex-1 relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm theo tên, tài khoản, email..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Shield className="w-3.5 h-3.5" /> {users.length} tài khoản
          </div>
        </div>

        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100">
            <th className="text-left px-5 py-3 font-medium">Họ tên</th>
            <th className="text-left px-4 py-3 font-medium">Tài khoản</th>
            <th className="text-left px-4 py-3 font-medium">Vai trò</th>
            <th className="text-left px-4 py-3 font-medium">Phòng ban</th>
            <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
            <th className="text-left px-4 py-3 font-medium">Đăng nhập gần nhất</th>
            <th className="text-left px-4 py-3 font-medium">Thao tác</th>
          </tr></thead>
          <tbody>
            {filtered.map(u => {
              const rl = ROLE_LABELS[u.role];
              return (
                <tr key={u.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">{u.name.charAt(0)}</div>
                      <div>
                        <p className="text-xs font-medium text-gray-800">{u.name}</p>
                        <p className="text-[10px] text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{u.username}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rl.color}`}>{rl.label}</span></td>
                  <td className="px-4 py-3 text-xs text-gray-500">{u.dept}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{u.status === "active" ? "Hoạt động" : "Tạm khóa"}</span></td>
                  <td className="px-4 py-3 text-xs text-gray-400">{u.lastLogin}</td>
                  <td className="px-4 py-3 flex items-center gap-1.5">
                    <button onClick={() => openEdit(u)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600"><Edit2 className="w-3.5 h-3.5" /></button>
                    {u.role !== "admin" && <button onClick={() => del(u.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showModal && editUser && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">{editUser.id ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}</h3>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg text-gray-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-3">
                {[["Họ và tên *", "name", "text"], ["Tài khoản đăng nhập *", "username", "text"], ["Email", "email", "email"]].map(([label, key, type]) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-gray-600 mb-1.5 block">{label}</label>
                    <input type={type} value={(editUser as any)[key] || ""} onChange={e => setEditUser(p => ({ ...p, [key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Vai trò</label>
                  <select value={editUser.role} onChange={e => setEditUser(p => ({ ...p, role: e.target.value as Role }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {(Object.entries(ROLE_LABELS) as [Role, { label: string; color: string }][]).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Phòng ban</label>
                  <input value={editUser.dept || ""} onChange={e => setEditUser(p => ({ ...p, dept: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Trạng thái</label>
                  <select value={editUser.status} onChange={e => setEditUser(p => ({ ...p, status: e.target.value as "active" | "inactive" }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Tạm khóa</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium">Hủy</button>
                <button onClick={save} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> Lưu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
