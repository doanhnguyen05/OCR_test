import { useState } from "react";
import { motion } from "motion/react";
import { Settings, Save, RefreshCw, Bell, Shield, Bot, Database, Globe, Mail, Clock } from "lucide-react";

interface SettingGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  settings: { key: string; label: string; desc: string; type: "toggle" | "input" | "select"; value: string | boolean; options?: string[] }[];
}

const SETTING_GROUPS: SettingGroup[] = [
  {
    id: "general", label: "Cài đặt chung", icon: <Settings className="w-4 h-4" />,
    settings: [
      { key: "sys_name", label: "Tên hệ thống", desc: "Tên hiển thị của hệ thống QLVB", type: "input", value: "eOffice Pro - Sở TT&TT" },
      { key: "timezone", label: "Múi giờ", desc: "Múi giờ mặc định của hệ thống", type: "select", value: "Asia/Ho_Chi_Minh", options: ["Asia/Ho_Chi_Minh", "UTC", "Asia/Bangkok"] },
      { key: "lang", label: "Ngôn ngữ mặc định", desc: "Ngôn ngữ giao diện hệ thống", type: "select", value: "vi", options: ["vi", "en"] },
    ],
  },
  {
    id: "security", label: "Bảo mật", icon: <Shield className="w-4 h-4" />,
    settings: [
      { key: "2fa", label: "Xác thực 2 yếu tố", desc: "Bắt buộc 2FA cho tất cả người dùng", type: "toggle", value: false },
      { key: "session_timeout", label: "Thời gian hết phiên (phút)", desc: "Tự động đăng xuất sau thời gian không hoạt động", type: "input", value: "30" },
      { key: "pwd_expire", label: "Hết hạn mật khẩu (ngày)", desc: "Buộc đổi mật khẩu định kỳ", type: "input", value: "90" },
      { key: "audit_log", label: "Ghi nhật ký kiểm toán", desc: "Lưu toàn bộ hoạt động người dùng", type: "toggle", value: true },
    ],
  },
  {
    id: "ocr", label: "Cấu hình OCR AI", icon: <Bot className="w-4 h-4" />,
    settings: [
      { key: "ocr_enabled", label: "Bật OCR tự động", desc: "Tự động OCR khi nhận văn bản mới", type: "toggle", value: true },
      { key: "ocr_lang", label: "Ngôn ngữ OCR", desc: "Ngôn ngữ nhận dạng chính", type: "select", value: "vie", options: ["vie", "vie+eng", "eng"] },
      { key: "ocr_threshold", label: "Ngưỡng độ chính xác (%)", desc: "Yêu cầu xác nhận thủ công nếu thấp hơn", type: "input", value: "80" },
      { key: "ocr_queue_limit", label: "Giới hạn hàng đợi OCR", desc: "Số công việc OCR xử lý đồng thời", type: "input", value: "5" },
    ],
  },
  {
    id: "notify", label: "Thông báo", icon: <Bell className="w-4 h-4" />,
    settings: [
      { key: "email_notify", label: "Thông báo email", desc: "Gửi email khi có sự kiện quan trọng", type: "toggle", value: true },
      { key: "smtp_host", label: "SMTP Server", desc: "Máy chủ gửi email thông báo", type: "input", value: "smtp.soctrang.gov.vn" },
      { key: "cert_warning_days", label: "Cảnh báo hết hạn CTS (ngày)", desc: "Thông báo trước khi chứng thư số hết hạn", type: "input", value: "30" },
      { key: "push_notify", label: "Thông báo đẩy (Push)", desc: "Thông báo realtime trên giao diện", type: "toggle", value: true },
    ],
  },
  {
    id: "storage", label: "Lưu trữ & Sao lưu", icon: <Database className="w-4 h-4" />,
    settings: [
      { key: "auto_backup", label: "Sao lưu tự động", desc: "Tự động sao lưu dữ liệu theo lịch", type: "toggle", value: true },
      { key: "backup_time", label: "Giờ sao lưu", desc: "Thời điểm thực hiện sao lưu hàng ngày", type: "input", value: "02:00" },
      { key: "retention_days", label: "Lưu log (ngày)", desc: "Thời gian giữ nhật ký hệ thống", type: "input", value: "365" },
      { key: "max_file_size", label: "Kích thước file tối đa (MB)", desc: "Giới hạn kích thước file tải lên", type: "input", value: "50" },
    ],
  },
];

export default function SystemSettings() {
  const [settings, setSettings] = useState<Record<string, string | boolean>>(
    Object.fromEntries(SETTING_GROUPS.flatMap(g => g.settings.map(s => [s.key, s.value])))
  );
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const activeGroup = SETTING_GROUPS.find(g => g.id === activeTab)!;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Cấu hình Hệ thống</h1>
        <p className="text-gray-500 text-sm mt-0.5">Cài đặt toàn cục · Bảo mật · OCR · Thông báo</p>
      </motion.div>

      <div className="flex gap-5">
        {/* Sidebar tabs */}
        <div className="w-48 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {SETTING_GROUPS.map(g => (
              <button key={g.id} onClick={() => setActiveTab(g.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-sm transition-colors border-b border-gray-50 last:border-0 ${activeTab === g.id ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}>
                {g.icon} <span className="text-left">{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Settings panel */}
        <div className="flex-1">
          <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">{activeGroup.icon}</div>
              <h3 className="font-semibold text-gray-800">{activeGroup.label}</h3>
            </div>
            <div className="p-5 space-y-5">
              {activeGroup.settings.map(s => (
                <div key={s.key} className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{s.label}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{s.desc}</div>
                  </div>
                  <div className="flex-shrink-0">
                    {s.type === "toggle" ? (
                      <button onClick={() => setSettings(prev => ({ ...prev, [s.key]: !prev[s.key] }))}
                        className={`relative w-10 h-5 rounded-full transition-colors ${settings[s.key] ? "bg-blue-600" : "bg-gray-300"}`}>
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${settings[s.key] ? "left-5.5" : "left-0.5"}`} style={{ left: settings[s.key] ? "22px" : "2px" }} />
                      </button>
                    ) : s.type === "select" ? (
                      <select value={String(settings[s.key])} onChange={e => setSettings(prev => ({ ...prev, [s.key]: e.target.value }))}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none min-w-[160px]">
                        {s.options?.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input value={String(settings[s.key])} onChange={e => setSettings(prev => ({ ...prev, [s.key]: e.target.value }))}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none min-w-[160px]" />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 pb-5 flex gap-3">
              <button onClick={handleSave}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${saved ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
                <Save className="w-4 h-4" /> {saved ? "Đã lưu!" : "Lưu cài đặt"}
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                <RefreshCw className="w-4 h-4" /> Đặt lại mặc định
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
