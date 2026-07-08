import { useState } from "react";
import { motion } from "motion/react";
import { Settings, Shield, Bell, Database, Bot, Save, RefreshCw, CheckCircle } from "lucide-react";

const tabs = [
  { id: "general", label: "Cài đặt chung", icon: <Settings className="w-4 h-4" /> },
  { id: "security", label: "Bảo mật", icon: <Shield className="w-4 h-4" /> },
  { id: "ocr", label: "OCR AI", icon: <Bot className="w-4 h-4" /> },
  { id: "notifications", label: "Thông báo", icon: <Bell className="w-4 h-4" /> },
  { id: "storage", label: "Lưu trữ", icon: <Database className="w-4 h-4" /> },
];

export default function SystemSettings() {
  const [tab, setTab] = useState("general");
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaved(true);
    await new Promise(r => setTimeout(r, 1500));
    setSaved(false);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Cấu hình hệ thống</h1>
          <p className="text-gray-500 text-sm mt-0.5">Thiết lập thông số hoạt động của hệ thống</p>
        </div>
        <button onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm transition-all ${saved ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
          {saved ? <><CheckCircle className="w-4 h-4" /> Đã lưu!</> : <><Save className="w-4 h-4" /> Lưu thay đổi</>}
        </button>
      </motion.div>

      <div className="flex gap-5">
        {/* Tabs */}
        <div className="w-52 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`w-full text-left flex items-center gap-3 px-4 py-3.5 text-sm border-b border-gray-50 last:border-0 transition-colors ${tab === t.id ? "bg-blue-50 text-blue-700 font-medium border-r-2 border-r-blue-600" : "text-gray-600 hover:bg-gray-50"}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <motion.div className="bg-white rounded-xl border border-gray-200 p-6" key={tab}
            initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
            {tab === "general" && (
              <div className="space-y-5">
                <h3 className="font-semibold text-gray-900 mb-4">Cài đặt chung</h3>
                {[
                  { label: "Tên tổ chức", value: "Sở Thông tin và Truyền thông", type: "text" },
                  { label: "Email quản trị", value: "admin@stttt.gov.vn", type: "email" },
                  { label: "Số điện thoại", value: "024.xxxx.xxxx", type: "tel" },
                  { label: "Địa chỉ", value: "Hà Nội, Việt Nam", type: "text" },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                    <input defaultValue={f.value} type={f.type} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Ngôn ngữ giao diện</label>
                  <select className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    <option>Tiếng Việt</option>
                    <option>English</option>
                  </select>
                </div>
              </div>
            )}

            {tab === "security" && (
              <div className="space-y-5">
                <h3 className="font-semibold text-gray-900 mb-4">Cài đặt bảo mật</h3>
                {[
                  { label: "Thời gian hết phiên (phút)", value: "30" },
                  { label: "Số lần đăng nhập sai tối đa", value: "5" },
                  { label: "Thời gian khóa tài khoản (phút)", value: "15" },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                    <input defaultValue={f.value} type="number" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                  </div>
                ))}
                <div className="space-y-3">
                  {["Bắt buộc xác thực 2 yếu tố", "Ghi nhật ký tất cả thao tác", "Mã hóa dữ liệu tại nghỉ (AES-256)"].map(item => (
                    <label key={item} className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-blue-600" />
                      <span className="text-sm text-gray-700">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {tab === "ocr" && (
              <div className="space-y-5">
                <h3 className="font-semibold text-gray-900 mb-4">Cấu hình OCR AI</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">OCR Engine</label>
                  <select className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    <option>Tesseract OCR + AI Enhancement</option>
                    <option>Google Cloud Vision</option>
                    <option>Azure Computer Vision</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Ngôn ngữ nhận dạng</label>
                  <select className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    <option>Tiếng Việt (mặc định)</option>
                    <option>Tiếng Anh</option>
                    <option>Đa ngôn ngữ</option>
                  </select>
                </div>
                <div className="space-y-3">
                  {["OCR tự động khi upload văn bản", "Trích xuất metadata tự động", "Gợi ý phân loại văn bản bằng AI"].map(item => (
                    <label key={item} className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-blue-600" />
                      <span className="text-sm text-gray-700">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {tab === "notifications" && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 mb-4">Cài đặt thông báo</h3>
                {["Văn bản mới cần xử lý", "Chờ ký số", "Quy trình phê duyệt hoàn thành", "Chứng thư số sắp hết hạn", "Đăng nhập bất thường"].map(item => (
                  <label key={item} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                    <span className="text-sm text-gray-700">{item}</span>
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-blue-600" />
                  </label>
                ))}
              </div>
            )}

            {tab === "storage" && (
              <div className="space-y-5">
                <h3 className="font-semibold text-gray-900 mb-4">Cấu hình lưu trữ</h3>
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Dung lượng đã dùng</span>
                    <span className="font-medium">48.2 GB / 200 GB</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: "24.1%" }} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Thời gian lưu trữ văn bản (năm)</label>
                  <input defaultValue="10" type="number" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Backup tự động</label>
                  <select className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
                    <option>Hàng ngày lúc 02:00</option>
                    <option>Hàng tuần</option>
                    <option>Hàng tháng</option>
                  </select>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
