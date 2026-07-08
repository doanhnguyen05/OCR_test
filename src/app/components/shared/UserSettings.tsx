import { useState } from "react";
import { motion } from "motion/react";
import { Settings, Save, Bell, Shield, Palette, Key, Eye, EyeOff, CheckCircle, Moon, Sun, Monitor } from "lucide-react";
import { useRole } from "../../context/RoleContext";

type Tab = "account" | "notification" | "appearance" | "security";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)}
      className={`relative w-10 h-5.5 rounded-full transition-colors ${checked ? "bg-blue-600" : "bg-gray-300"}`}
      style={{ height: 22, width: 40 }}>
      <span className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0"}`}
        style={{ width: 18, height: 18, transform: checked ? "translateX(18px)" : "translateX(0)" }} />
    </button>
  );
}

export default function UserSettings() {
  const { user } = useRole();
  const [tab, setTab] = useState<Tab>("account");
  const [saved, setSaved] = useState(false);

  // Account
  const [displayName, setDisplayName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  // Password
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwdError, setPwdError] = useState("");

  // Notifications
  const [notif, setNotif] = useState({
    newDoc: true,
    approved: true,
    rejected: true,
    deadline: true,
    system: false,
    email: false,
  });

  // Appearance
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [fontSize, setFontSize] = useState("medium");
  const [compactMode, setCompactMode] = useState(false);

  // Security
  const [twofa, setTwofa] = useState(false);
  const [sessionAlert, setSessionAlert] = useState(true);
  const [loginHistory] = useState([
    { time: "08/07/2026 08:42", ip: "192.168.1.101", device: "Chrome / Windows", status: "success" },
    { time: "07/07/2026 17:15", ip: "192.168.1.101", device: "Chrome / Windows", status: "success" },
    { time: "06/07/2026 09:03", ip: "10.0.0.55", device: "Safari / macOS", status: "success" },
  ]);

  const save = () => {
    if (tab === "security" && newPwd) {
      if (newPwd !== confirmPwd) { setPwdError("Mật khẩu xác nhận không khớp."); return; }
      if (newPwd.length < 6) { setPwdError("Mật khẩu tối thiểu 6 ký tự."); return; }
      setPwdError("");
      setOldPwd(""); setNewPwd(""); setConfirmPwd("");
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "account", label: "Tài khoản", icon: <Settings className="w-4 h-4" /> },
    { key: "notification", label: "Thông báo", icon: <Bell className="w-4 h-4" /> },
    { key: "appearance", label: "Giao diện", icon: <Palette className="w-4 h-4" /> },
    { key: "security", label: "Bảo mật", icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Cài đặt cá nhân</h1>
        <p className="text-gray-500 text-sm mt-0.5">Quản lý thông tin, thông báo và tùy chỉnh giao diện của bạn</p>
      </motion.div>

      <div className="flex gap-5">
        {/* Sidebar tabs */}
        <motion.div className="w-44 flex-shrink-0 space-y-1"
          initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === t.key ? "bg-blue-600 text-white shadow-md" : "text-gray-600 hover:bg-gray-100"}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <motion.div className="flex-1 bg-white rounded-2xl border border-gray-200 overflow-hidden"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>

          {/* Account */}
          {tab === "account" && (
            <div className="p-6 space-y-5">
              <h2 className="font-semibold text-gray-800">Thông tin tài khoản</h2>

              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {user?.name.split(" ").pop()?.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{user?.name}</div>
                  <div className="text-sm text-gray-500">{user?.position} · {user?.dept}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{user?.username}</div>
                </div>
              </div>

              {[
                { label: "Họ và tên", value: displayName, set: setDisplayName, readonly: true },
                { label: "Email", value: email, set: setEmail, readonly: false },
                { label: "Số điện thoại", value: phone, set: setPhone, readonly: false },
              ].map(f => (
                <div key={f.label}>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{f.label}</label>
                  <input value={f.value} onChange={e => f.set(e.target.value)} readOnly={f.readonly}
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${f.readonly ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-100" : "border-gray-200 bg-white"}`} />
                  {f.readonly && <p className="text-[10px] text-gray-400 mt-1">Liên hệ quản trị viên để thay đổi thông tin này</p>}
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">Phòng ban</p>
                  <p className="font-medium text-gray-700">{user?.dept}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">Chức vụ</p>
                  <p className="font-medium text-gray-700">{user?.position}</p>
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {tab === "notification" && (
            <div className="p-6 space-y-5">
              <h2 className="font-semibold text-gray-800">Cài đặt thông báo</h2>

              <div className="space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Thông báo trong hệ thống</p>
                {[
                  { key: "newDoc" as const, label: "Công văn mới được gửi đến", desc: "Nhận thông báo khi có công văn mới" },
                  { key: "approved" as const, label: "Văn bản được phê duyệt", desc: "Khi công văn của bạn được duyệt" },
                  { key: "rejected" as const, label: "Văn bản bị trả lại", desc: "Khi công văn bị từ chối hoặc yêu cầu chỉnh sửa" },
                  { key: "deadline" as const, label: "Nhắc hạn xử lý", desc: "Cảnh báo khi gần đến hạn xử lý" },
                ].map(n => (
                  <div key={n.key} className="flex items-center justify-between py-3 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{n.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.desc}</p>
                    </div>
                    <Toggle checked={notif[n.key]} onChange={v => setNotif(p => ({ ...p, [n.key]: v }))} />
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Kênh thông báo</p>
                {[
                  { key: "system" as const, label: "Thông báo hệ thống", desc: "Hiển thị trong thanh thông báo" },
                  { key: "email" as const, label: "Gửi email", desc: `Gửi đến ${user?.email}` },
                ].map(n => (
                  <div key={n.key} className="flex items-center justify-between py-3 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{n.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.desc}</p>
                    </div>
                    <Toggle checked={notif[n.key]} onChange={v => setNotif(p => ({ ...p, [n.key]: v }))} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appearance */}
          {tab === "appearance" && (
            <div className="p-6 space-y-5">
              <h2 className="font-semibold text-gray-800">Tùy chỉnh giao diện</h2>

              <div>
                <p className="text-xs font-semibold text-gray-600 mb-2.5">Giao diện màu</p>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    { key: "light", label: "Sáng", icon: <Sun className="w-5 h-5" /> },
                    { key: "dark", label: "Tối", icon: <Moon className="w-5 h-5" /> },
                    { key: "system", label: "Theo hệ thống", icon: <Monitor className="w-5 h-5" /> },
                  ] as const).map(t => (
                    <button key={t.key} onClick={() => setTheme(t.key)}
                      className={`flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all ${theme === t.key ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
                      {t.icon}
                      <span className="text-xs font-medium">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600 mb-2.5">Cỡ chữ</p>
                <div className="flex gap-2">
                  {[
                    { key: "small", label: "Nhỏ" },
                    { key: "medium", label: "Vừa" },
                    { key: "large", label: "Lớn" },
                  ].map(f => (
                    <button key={f.key} onClick={() => setFontSize(f.key)}
                      className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all ${fontSize === f.key ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-800">Chế độ gọn</p>
                  <p className="text-xs text-gray-400 mt-0.5">Thu gọn khoảng cách giữa các mục</p>
                </div>
                <Toggle checked={compactMode} onChange={setCompactMode} />
              </div>
            </div>
          )}

          {/* Security */}
          {tab === "security" && (
            <div className="p-6 space-y-5">
              <h2 className="font-semibold text-gray-800">Bảo mật tài khoản</h2>

              {/* Change password */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Đổi mật khẩu</p>
                {[
                  { label: "Mật khẩu hiện tại", value: oldPwd, set: setOldPwd, show: showOld, toggle: () => setShowOld(p => !p) },
                  { label: "Mật khẩu mới", value: newPwd, set: setNewPwd, show: showNew, toggle: () => setShowNew(p => !p) },
                  { label: "Xác nhận mật khẩu mới", value: confirmPwd, set: setConfirmPwd, show: showNew, toggle: () => setShowNew(p => !p) },
                ].map(f => (
                  <div key={f.label}>
                    <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{f.label}</label>
                    <div className="relative">
                      <input type={f.show ? "text" : "password"} value={f.value} onChange={e => f.set(e.target.value)}
                        placeholder="••••••••"
                        className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                      <button type="button" onClick={f.toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {f.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
                {pwdError && <p className="text-xs text-red-500 flex items-center gap-1"><span className="font-bold">!</span> {pwdError}</p>}
              </div>

              {/* 2FA & session */}
              <div className="space-y-0 border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Bảo mật đăng nhập</p>
                {[
                  { key: "twofa", label: "Xác thực 2 yếu tố (2FA)", desc: "Thêm lớp bảo mật khi đăng nhập", val: twofa, set: setTwofa },
                  { key: "alert", label: "Cảnh báo đăng nhập lạ", desc: "Gửi email khi phát hiện thiết bị mới", val: sessionAlert, set: setSessionAlert },
                ].map(s => (
                  <div key={s.key} className="flex items-center justify-between py-3 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{s.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
                    </div>
                    <Toggle checked={s.val} onChange={s.set} />
                  </div>
                ))}
              </div>

              {/* Login history */}
              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Lịch sử đăng nhập gần đây</p>
                <div className="space-y-2">
                  {loginHistory.map((h, i) => (
                    <div key={i} className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-xl text-xs">
                      <div>
                        <p className="font-medium text-gray-700">{h.device}</p>
                        <p className="text-gray-400 mt-0.5">{h.ip} · {h.time}</p>
                      </div>
                      <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Thành công</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Save bar */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
            {saved ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-green-600 font-medium flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> Đã lưu thay đổi
              </motion.p>
            ) : <p className="text-xs text-gray-400">Các thay đổi chưa được lưu</p>}
            <button onClick={save}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
              <Save className="w-4 h-4" /> Lưu cài đặt
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
