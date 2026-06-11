import { useState } from "react";
import { motion } from "motion/react";
import { Shield, Check, X, Info } from "lucide-react";

type Role = "admin" | "vtdv" | "vtpb" | "tp" | "ld";
type Permission = "view" | "create" | "edit" | "delete" | "approve" | "sign" | "issue" | "config";

const ROLES: { id: Role; label: string; color: string }[] = [
  { id: "admin", label: "Quản trị viên", color: "bg-red-100 text-red-700" },
  { id: "vtdv", label: "Văn thư đơn vị", color: "bg-green-100 text-green-700" },
  { id: "vtpb", label: "Văn thư phòng ban", color: "bg-teal-100 text-teal-700" },
  { id: "tp", label: "Trưởng phòng ban", color: "bg-blue-100 text-blue-700" },
  { id: "ld", label: "Lãnh đạo đơn vị", color: "bg-purple-100 text-purple-700" },
];

const PERMISSIONS: { id: Permission; label: string; desc: string }[] = [
  { id: "view", label: "Xem", desc: "Xem nội dung văn bản" },
  { id: "create", label: "Tạo mới", desc: "Tạo, soạn thảo văn bản" },
  { id: "edit", label: "Chỉnh sửa", desc: "Sửa nội dung văn bản" },
  { id: "delete", label: "Xóa", desc: "Xóa văn bản khỏi hệ thống" },
  { id: "approve", label: "Phê duyệt", desc: "Duyệt và chuyển tiếp" },
  { id: "sign", label: "Ký số", desc: "Ký số và ký mô phỏng" },
  { id: "issue", label: "Phát hành", desc: "Phát hành văn bản chính thức" },
  { id: "config", label: "Cấu hình", desc: "Cấu hình hệ thống" },
];

const DEFAULT_MATRIX: Record<Role, Record<Permission, boolean>> = {
  admin: { view: true, create: true, edit: true, delete: true, approve: true, sign: true, issue: true, config: true },
  vtdv: { view: true, create: true, edit: true, delete: false, approve: false, sign: false, issue: true, config: false },
  vtpb: { view: true, create: false, edit: true, delete: false, approve: false, sign: false, issue: false, config: false },
  tp: { view: true, create: false, edit: false, delete: false, approve: true, sign: false, issue: false, config: false },
  ld: { view: true, create: false, edit: false, delete: false, approve: true, sign: true, issue: true, config: false },
};

export default function RoleManagement() {
  const [matrix, setMatrix] = useState(DEFAULT_MATRIX);
  const [saved, setSaved] = useState(false);

  const toggle = (role: Role, perm: Permission) => {
    if (role === "admin") return;
    setMatrix(prev => ({
      ...prev,
      [role]: { ...prev[role], [perm]: !prev[perm as never] }
    }));
  };

  const handleSave = async () => {
    setSaved(true);
    await new Promise(r => setTimeout(r, 1000));
    setSaved(false);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Phân quyền hệ thống (RBAC)</h1>
          <p className="text-gray-500 text-sm mt-0.5">Ma trận quyền hạn theo vai trò — Role Based Access Control</p>
        </div>
        <button onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all ${saved ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
          {saved ? <><Check className="w-4 h-4" /> Đã lưu!</> : <><Shield className="w-4 h-4" /> Lưu cấu hình</>}
        </button>
      </motion.div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-start gap-2 mb-5 text-sm text-blue-700">
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span>Admin luôn có đầy đủ quyền và không thể thay đổi. Nhấn vào ô để bật/tắt quyền cho các vai trò khác.</span>
      </div>

      <motion.div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm"
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-5 py-4 text-sm font-semibold text-gray-700 w-44">Vai trò / Quyền hạn</th>
                {PERMISSIONS.map(p => (
                  <th key={p.id} className="px-3 py-4 text-center">
                    <div className="text-xs font-semibold text-gray-700">{p.label}</div>
                    <div className="text-[10px] text-gray-400 font-normal mt-0.5 w-20 mx-auto leading-tight">{p.desc}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLES.map((role, ri) => (
                <motion.tr key={role.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: ri * 0.06 }}>
                  <td className="px-5 py-4">
                    <span className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-full ${role.color}`}>{role.label}</span>
                  </td>
                  {PERMISSIONS.map(perm => {
                    const isOn = matrix[role.id][perm.id];
                    const isAdmin = role.id === "admin";
                    return (
                      <td key={perm.id} className="px-3 py-4 text-center">
                        <button
                          onClick={() => toggle(role.id, perm.id)}
                          disabled={isAdmin}
                          className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto transition-all ${
                            isOn
                              ? isAdmin ? "bg-green-500 cursor-not-allowed" : "bg-green-500 hover:bg-green-600 shadow-sm shadow-green-200"
                              : isAdmin ? "bg-gray-100 cursor-not-allowed" : "bg-gray-100 hover:bg-red-100 hover:text-red-500"
                          }`}
                        >
                          {isOn
                            ? <Check className="w-4 h-4 text-white" />
                            : <X className="w-3.5 h-3.5 text-gray-400" />}
                        </button>
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
