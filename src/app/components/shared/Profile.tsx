import { useState } from "react";
import { motion } from "motion/react";
import { User, Mail, Phone, Building2, Briefcase, Shield, Save, CheckCircle } from "lucide-react";
import { useRole, ROLE_LABELS } from "../../context/RoleContext";

export default function Profile() {
  const { user } = useRole();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  if (!user) return null;

  const rl = ROLE_LABELS[user.role];

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
        <p className="text-gray-500 text-sm mt-0.5">Xem và cập nhật thông tin tài khoản</p>
      </motion.div>

      <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
            {user.name.split(" ").pop()?.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <p className="text-blue-200 text-sm">{user.position}</p>
            <span className={`mt-1.5 inline-flex text-xs font-semibold px-2.5 py-1 rounded-full ${rl.bg} ${rl.color}`}>{rl.label}</span>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Non-editable info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center"><User className="w-4 h-4 text-blue-600" /></div>
              <div>
                <p className="text-xs text-gray-400">Tài khoản</p>
                <p className="text-sm font-semibold text-gray-800 font-mono">{user.username}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center"><Building2 className="w-4 h-4 text-purple-600" /></div>
              <div>
                <p className="text-xs text-gray-400">Phòng ban</p>
                <p className="text-sm font-semibold text-gray-800">{user.dept}</p>
              </div>
            </div>
          </div>

          {/* Editable fields */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block flex items-center gap-1"><User className="w-3 h-3" /> Họ và tên</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block flex items-center gap-1"><Mail className="w-3 h-3" /> Email</label>
              <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block flex items-center gap-1"><Phone className="w-3 h-3" /> Số điện thoại</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
          </div>

          <button onClick={save}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors ${saved ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
            {saved ? <><CheckCircle className="w-4 h-4" /> Đã lưu!</> : <><Save className="w-4 h-4" /> Lưu thay đổi</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
