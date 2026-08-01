import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Inbox,
  LockKeyhole,
  PenTool,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  Workflow,
} from "lucide-react";
import { ROLE_HOME, ROLE_LABELS, type UserRole, useRole } from "../../context/RoleContext";
import ForgotPasswordDialog, { type PasswordResetAccount } from "./ForgotPasswordDialog";
import { getEffectiveDemoPassword } from "./demoPasswordStorage";
import "./LoginPage.css";

function generateCaptcha() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

const DEMO_ACCOUNTS: {
  role: UserRole;
  user: string;
  pass: string;
  phone: string;
  label: string;
  desc: string;
}[] = [
  { role: "admin", user: "admin", pass: "admin123", phone: "0912 345 678", label: "Quản trị viên", desc: "Quản trị tài khoản, phân quyền và cấu hình" },
  { role: "vtdv", user: "vtdv", pass: "vtdv123", phone: "0923 456 789", label: "Văn thư đơn vị", desc: "Tiếp nhận, OCR, phát hành" },
  { role: "vtpb", user: "vtpb", pass: "vtpb123", phone: "0934 567 890", label: "Văn thư phòng ban", desc: "Ghi sổ cấp 2, chuyển Trưởng phòng" },
  { role: "tp", user: "truongphong", pass: "tp123", phone: "0945 678 901", label: "Trưởng phòng ban", desc: "Duyệt, phân công, ký số được ủy quyền" },
  { role: "ld", user: "lanhdao", pass: "ld123", phone: "0956 789 012", label: "Lãnh đạo đơn vị", desc: "Phê duyệt, ký số, báo cáo" },
  { role: "cv", user: "chuyenvien", pass: "cv123", phone: "0967 890 123", label: "Chuyên viên", desc: "Nhiệm vụ, soạn thảo văn bản" },
];

const PASSWORD_RESET_ACCOUNTS: PasswordResetAccount[] = DEMO_ACCOUNTS.map((account) => ({
  username: account.user,
  phone: account.phone,
  defaultPassword: account.pass,
}));

const DOCUMENT_FLOW = [
  { icon: Inbox, label: "Tiếp nhận" },
  { icon: Workflow, label: "Xử lý" },
  { icon: PenTool, label: "Ký số" },
  { icon: Send, label: "Phát hành" },
];

function GovernmentDocumentHero({ reduceMotion }: { reduceMotion: boolean | null }) {
  return (
    <section className="login-hero" aria-labelledby="login-portal-title">
      <motion.img
        src="/assets/eoffice-government-document-hero.jpg"
        alt=""
        aria-hidden="true"
        className="login-hero__image"
        initial={reduceMotion ? false : { scale: 1.035, opacity: 0 }}
        animate={reduceMotion ? { opacity: 1 } : { scale: [1.035, 1.075, 1.035], opacity: 1 }}
        transition={reduceMotion ? { duration: 0.2 } : { opacity: { duration: 0.8 }, scale: { duration: 18, repeat: Infinity, ease: "easeInOut" } }}
      />
      <div className="login-hero__shade" aria-hidden="true" />
      <div className="login-hero__grid" aria-hidden="true" />
      <div className="login-hero__scan login-motion" aria-hidden="true" />

      <motion.header
        className="login-brand"
        initial={reduceMotion ? false : { y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.12 }}
      >
        <span className="login-brand__mark" aria-hidden="true">
          <FileText />
          <Sparkles />
        </span>
        <span>
          <strong><i>e</i>Office</strong>
          <small>Quản lý và điều hành văn bản</small>
        </span>
      </motion.header>

      <motion.div
        className="login-hero__content"
        initial={reduceMotion ? false : { x: -28, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.62, delay: 0.24 }}
      >
        <div className="login-hero__eyebrow">
          <ShieldCheck aria-hidden="true" />
          Nền tảng điều hành văn bản
        </div>
        <h1 id="login-portal-title">Cổng Công văn<br />Điện tử</h1>
        <p>
          Một luồng xuyên suốt từ tiếp nhận, xử lý, ký số đến phát hành và lưu trữ văn bản.
        </p>
        <div className="login-hero__status">
          <span aria-hidden="true" />
          Hệ thống sẵn sàng phục vụ
        </div>
      </motion.div>

      <motion.div
        className="login-flow"
        initial={reduceMotion ? false : { y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.48 }}
        aria-label="Quy trình công văn điện tử"
      >
        {DOCUMENT_FLOW.map((step, index) => {
          const Icon = step.icon;
          return (
            <div className="login-flow__item" key={step.label}>
              <span className="login-flow__icon"><Icon aria-hidden="true" /></span>
              <span>{step.label}</span>
              {index < DOCUMENT_FLOW.length - 1 && <ChevronRight className="login-flow__arrow" aria-hidden="true" />}
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { setRole } = useRole();
  const reduceMotion = useReducedMotion();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captcha, setCaptcha] = useState(generateCaptcha);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDemo, setShowDemo] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState("");

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setResetSuccess("");

    if (!username || !password) {
      setError("Vui lòng nhập đầy đủ thông tin.");
      return;
    }

    if (captchaInput !== captcha) {
      setError("Mã xác nhận không đúng.");
      setCaptcha(generateCaptcha());
      setCaptchaInput("");
      return;
    }

    const normalizedUsername = username.trim().toLowerCase();
    const account = DEMO_ACCOUNTS.find((item) => item.user.toLowerCase() === normalizedUsername);
    if (!account || getEffectiveDemoPassword(account.user, account.pass) !== password) {
      setError("Tên đăng nhập hoặc mật khẩu không đúng.");
      return;
    }

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRole(account.role);
    navigate(ROLE_HOME[account.role]);
  };

  const handleDemoLogin = async (role: UserRole) => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setRole(role);
    navigate(ROLE_HOME[role]);
  };

  const refreshCaptcha = () => {
    setCaptcha(generateCaptcha());
    setCaptchaInput("");
  };

  const handlePasswordResetComplete = (resetUsername: string) => {
    setUsername(resetUsername);
    setPassword("");
    setCaptcha(generateCaptcha());
    setCaptchaInput("");
    setShowDemo(false);
    setShowForgotPassword(false);
    setError("");
    setResetSuccess(`Đặt lại mật khẩu thành công cho tài khoản ${resetUsername}. Hãy đăng nhập bằng mật khẩu mới.`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="login-page">
        <GovernmentDocumentHero reduceMotion={reduceMotion} />

        <section className="login-form-panel" aria-labelledby="login-form-title">
          <motion.div
            className="login-card"
            initial={reduceMotion ? false : { x: 34, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.58, delay: 0.12 }}
          >
            <div className="login-card__header">
              <div className="login-card__icon" aria-hidden="true"><FileCheck2 /></div>
              <div>
                <span className="login-card__eyebrow">Truy cập hệ thống</span>
                <h2 id="login-form-title">Đăng nhập</h2>
                <p>Tiếp tục xử lý công việc của bạn trên eOffice.</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="login-form" aria-busy={loading}>
              <div className="login-field">
                <label htmlFor="login-username">Tên đăng nhập</label>
                <div className="login-field__control">
                  <UserRound aria-hidden="true" />
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    placeholder="Nhập tên đăng nhập"
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Mật khẩu</label>
                <div className="login-field__control">
                  <LockKeyhole aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="login-field__action"
                  >
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-captcha">Mã xác nhận</label>
                <div className="login-captcha-row">
                  <div className="login-field__control login-field__control--captcha">
                    <ShieldCheck aria-hidden="true" />
                    <input
                      id="login-captcha"
                      value={captchaInput}
                      onChange={(event) => setCaptchaInput(event.target.value.replace(/\D/g, ""))}
                      maxLength={4}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="Nhập mã"
                    />
                  </div>
                  <div className="login-captcha" role="img" aria-label={`Mã xác nhận ${captcha.split("").join(" ")}`}>
                    {captcha.split("").map((digit, index) => <span key={`${digit}-${index}`}>{digit}</span>)}
                  </div>
                  <button type="button" onClick={refreshCaptcha} aria-label="Tạo mã xác nhận mới" className="login-captcha__refresh">
                    <RefreshCw aria-hidden="true" />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {resetSuccess && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="login-feedback login-feedback--success"
                    role="status"
                    aria-live="polite"
                  >
                    <CheckCircle2 aria-hidden="true" />
                    <span>{resetSuccess}</span>
                  </motion.div>
                )}
                {error && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="login-feedback login-feedback--error"
                    role="alert"
                    aria-live="assertive"
                  >
                    <span className="login-feedback__mark" aria-hidden="true">!</span>
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="login-options">
                <label className="login-remember">
                  <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                  <span>Nhớ đăng nhập</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(true);
                    setError("");
                    setResetSuccess("");
                  }}
                  className="login-forgot"
                >
                  Quên mật khẩu?
                </button>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                className="login-submit"
                whileHover={reduceMotion ? undefined : { y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              >
                {loading ? (
                  <>
                    <span className="login-submit__spinner login-motion" aria-hidden="true" />
                    Đang đăng nhập…
                  </>
                ) : (
                  <>
                    <ShieldCheck aria-hidden="true" />
                    Đăng nhập
                    <ArrowRight className="login-submit__arrow" aria-hidden="true" />
                  </>
                )}
              </motion.button>
            </form>

            <div className="login-demo">
              <button
                type="button"
                onClick={() => setShowDemo((current) => !current)}
                className="login-demo__toggle"
                aria-expanded={showDemo}
                aria-controls="demo-account-list"
              >
                <span><UsersRound aria-hidden="true" /> Tài khoản demo — đăng nhập nhanh</span>
                <ChevronRight className={showDemo ? "is-open" : ""} aria-hidden="true" />
              </button>

              <AnimatePresence initial={false}>
                {showDemo && (
                  <motion.div
                    id="demo-account-list"
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="login-demo__list-wrap"
                  >
                    <div className="login-demo__list">
                      {DEMO_ACCOUNTS.map((account) => {
                        const roleLabel = ROLE_LABELS[account.role];
                        return (
                          <button
                            type="button"
                            key={account.role}
                            onClick={() => handleDemoLogin(account.role)}
                            disabled={loading}
                            className="login-demo__account"
                          >
                            <span className="login-demo__avatar">{account.label.charAt(0)}</span>
                            <span className="login-demo__identity">
                              <strong>{account.label}</strong>
                              <small>{account.desc}</small>
                            </span>
                            <span className={`login-demo__role ${roleLabel.bg} ${roleLabel.color}`}>{roleLabel.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="login-security-note">
              <LockKeyhole aria-hidden="true" />
              <span>Không chia sẻ mật khẩu và mã OTP với người khác.</span>
            </div>
          </motion.div>
        </section>

        <AnimatePresence>
          {showForgotPassword && (
            <ForgotPasswordDialog
              accounts={PASSWORD_RESET_ACCOUNTS}
              initialIdentifier={username}
              onClose={() => setShowForgotPassword(false)}
              onComplete={handlePasswordResetComplete}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
