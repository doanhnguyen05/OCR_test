import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText, Shield, Zap, Users, Eye, EyeOff, RefreshCw,
  ArrowRight, Lock, CheckCircle, Bot, Stamp, LayoutDashboard, ChevronRight
} from "lucide-react";
import { useRole, UserRole, ROLE_LABELS, ROLE_HOME } from "../../context/RoleContext";

function generateCaptcha() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

const DEMO_ACCOUNTS: { role: UserRole; user: string; pass: string; label: string; desc: string }[] = [
  { role: "admin", user: "admin", pass: "admin123", label: "Quản trị viên", desc: "Toàn quyền hệ thống" },
  { role: "vtdv", user: "vtdv", pass: "vtdv123", label: "Văn thư đơn vị", desc: "Tiếp nhận, OCR, phát hành" },
  { role: "vtpb", user: "vtpb", pass: "vtpb123", label: "Văn thư phòng ban", desc: "Ghi sổ, Kanban" },
  { role: "tp", user: "truongphong", pass: "tp123", label: "Trưởng phòng ban", desc: "Duyệt, phân công, AI tóm tắt" },
  { role: "ld", user: "lanhdao", pass: "ld123", label: "Lãnh đạo đơn vị", desc: "Phê duyệt, Ký số, Báo cáo" },
  { role: "cv", user: "chuyenvien", pass: "cv123", label: "Chuyên viên", desc: "Nhiệm vụ, Soạn thảo văn bản" },
];

const features = [
  { icon: <FileText className="w-5 h-5" />, title: "Quản lý Công văn Đến - Đi", desc: "Tiếp nhận, phân loại, lưu trữ theo quy trình chuẩn NĐ30/2020" },
  { icon: <Bot className="w-5 h-5" />, title: "OCR AI Thông minh", desc: "Nhận dạng văn bản tự động, trích xuất metadata chính xác cao" },
  { icon: <Shield className="w-5 h-5" />, title: "Chữ ký số & Ký mô phỏng", desc: "Ký số USB Token, ký mô phỏng bằng canvas hoặc ảnh chữ ký" },
  { icon: <Zap className="w-5 h-5" />, title: "Workflow Thông minh", desc: "Tự động hóa quy trình phê duyệt theo sơ đồ BPMN" },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { setRole } = useRole();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDemo, setShowDemo] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username || !password) { setError("Vui lòng nhập đầy đủ thông tin."); return; }
    if (captchaInput !== captcha) { setError("Mã xác nhận không đúng."); setCaptcha(generateCaptcha()); setCaptchaInput(""); return; }

    const account = DEMO_ACCOUNTS.find(a => a.user === username && a.pass === password);
    if (!account) { setError("Tên đăng nhập hoặc mật khẩu không đúng."); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setRole(account.role);
    navigate(ROLE_HOME[account.role]);
  };

  const handleDemoLogin = async (role: UserRole) => {
    const account = DEMO_ACCOUNTS.find(a => a.role === role)!;
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    setRole(role);
    navigate(ROLE_HOME[role]);
  };

  const rc = (role: UserRole) => ROLE_LABELS[role];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-hidden" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* ===== LEFT PANEL ===== */}
      <motion.div
        className="relative lg:w-[55%] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 flex flex-col justify-between px-10 py-12 text-white overflow-hidden"
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.7 }}
      >
        {/* Background orbs */}
        <motion.div className="absolute -top-24 -left-24 w-96 h-96 bg-white/5 rounded-full"
          animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 9, repeat: Infinity }} />
        <motion.div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full translate-x-1/2 translate-y-1/2"
          animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 12, repeat: Infinity }} />
        <motion.div className="absolute top-1/3 right-16 w-48 h-48 bg-blue-400/10 rounded-full"
          animate={{ y: [-15, 15, -15] }} transition={{ duration: 7, repeat: Infinity }} />

        <div className="relative z-10">
          {/* Logo */}
          <motion.div className="flex items-center gap-3 mb-10"
            initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center border border-white/30 shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl font-bold tracking-wide">eOffice Pro</div>
              <div className="text-blue-200 text-xs">Hệ thống Quản lý Công văn Điện tử</div>
            </div>
          </motion.div>

          <motion.h1 className="text-3xl xl:text-4xl font-bold leading-tight mb-3"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
            Chuyển đổi số<br /><span className="text-blue-200">Văn phòng Điện tử</span>
          </motion.h1>
          <motion.p className="text-blue-100 text-sm leading-relaxed mb-10 max-w-md"
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55 }}>
            Tích hợp OCR AI và Chữ ký số — Nâng cao hiệu quả quản lý và điều hành theo Nghị định 30/2020/NĐ-CP
          </motion.p>

          <div className="space-y-4">
            {features.map((f, i) => (
              <motion.div key={i} className="flex items-start gap-3"
                initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 + i * 0.1 }}>
                <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
                  {f.icon}
                </div>
                <div>
                  <div className="text-sm font-semibold">{f.title}</div>
                  <div className="text-blue-200 text-xs mt-0.5 leading-relaxed">{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <motion.div className="relative z-10 grid grid-cols-3 gap-4 mt-10"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }}>
          {[["99.9%", "Uptime"], ["500+", "Đơn vị"], ["ISO 27001", "Bảo mật"]].map(([v, l]) => (
            <div key={l} className="text-center">
              <div className="text-xl font-bold">{v}</div>
              <div className="text-blue-300 text-xs">{l}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ===== RIGHT PANEL ===== */}
      <motion.div
        className="lg:w-[45%] bg-white flex items-center justify-center px-8 py-12 min-h-screen"
        initial={{ x: 80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.7 }}
      >
        <div className="w-full max-w-sm">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Đăng nhập</h2>
            <p className="text-gray-500 text-sm mb-7">Hệ thống tự động chuyển hướng theo vai trò</p>
          </motion.div>

          <form onSubmit={handleLogin} className="space-y-4">
            <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tên đăng nhập</label>
              <motion.div whileFocus={{ scale: 1.01 }}>
                <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 bg-gray-50 transition-all" />
              </motion.div>
            </motion.div>

            <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu</label>
              <motion.div whileFocus={{ scale: 1.01 }} className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 bg-gray-50 transition-all" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </motion.div>
            </motion.div>

            <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55 }}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mã xác nhận</label>
              <div className="flex gap-2">
                <motion.div whileFocus={{ scale: 1.01 }} className="flex-1">
                  <input value={captchaInput} onChange={e => setCaptchaInput(e.target.value)} maxLength={4}
                    placeholder="Nhập mã"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 bg-gray-50" />
                </motion.div>
                <div className="flex items-center gap-1">
                  <div className="bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 font-mono font-bold text-gray-700 tracking-[0.3em] text-sm select-none"
                    style={{ backgroundImage: "repeating-linear-gradient(45deg,transparent,transparent 3px,rgba(0,0,0,0.02) 3px,rgba(0,0,0,0.02) 6px)" }}>
                    {captcha}
                  </div>
                  <button type="button" onClick={() => { setCaptcha(generateCaptcha()); setCaptchaInput(""); }}
                    className="p-2 text-gray-400 hover:text-blue-600">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-xl flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-[10px] font-bold">!</span>
                  </div>
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div className="flex items-center justify-between" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="w-4 h-4 rounded accent-blue-600" />
                <span className="text-sm text-gray-600">Nhớ đăng nhập</span>
              </label>
              <button type="button" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Quên mật khẩu?</button>
            </motion.div>

            <motion.button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-md shadow-blue-200 flex items-center justify-center gap-2 disabled:opacity-70"
              initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.65 }}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              {loading
                ? <motion.div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                : <><ArrowRight className="w-4 h-4" /> Đăng nhập</>}
            </motion.button>
          </form>

          {/* Demo accounts */}
          <motion.div className="mt-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <button onClick={() => setShowDemo(!showDemo)}
              className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-100 transition-colors">
              <span className="font-medium">🎭 Tài khoản demo — đăng nhập nhanh</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${showDemo ? "rotate-90" : ""}`} />
            </button>
            <AnimatePresence>
              {showDemo && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden">
                  <div className="mt-2 space-y-1.5">
                    {DEMO_ACCOUNTS.map(acc => {
                      const rl = rc(acc.role);
                      return (
                        <button key={acc.role} onClick={() => handleDemoLogin(acc.role)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all group">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 text-blue-600 font-bold text-sm">
                            {acc.label.charAt(0)}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="text-xs font-semibold text-gray-800">{acc.label}</div>
                            <div className="text-xs text-gray-400">{acc.desc}</div>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rl.bg} ${rl.color}`}>{rl.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> SSL/TLS</span>
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> AES-256</span>
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> ISO 27001</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
