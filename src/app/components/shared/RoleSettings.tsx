import { useState } from "react";
import { Bell, Bot, FileInput, Lock, PenTool, Save, Settings, UserCheck } from "lucide-react";
import { useRole, UserRole } from "../../context/RoleContext";

type SettingItem = {
  key: string;
  label: string;
  desc: string;
  type: "toggle" | "input" | "select";
  value: string | boolean;
  options?: string[];
};

type SettingGroup = {
  id: string;
  label: string;
  icon: React.ReactNode;
  settings: SettingItem[];
};

const ROLE_SETTINGS: Record<UserRole, SettingGroup[]> = {
  admin: [
    { id: "system", label: "Hệ thống", icon: <Settings className="w-4 h-4" />, settings: [
      { key: "admin_session", label: "Thời gian phiên quản trị", desc: "Tự động đăng xuất tài khoản quản trị sau số phút không hoạt động", type: "input", value: "30" },
      { key: "admin_audit", label: "Bắt buộc ghi nhật ký thao tác", desc: "Ghi lại thay đổi cấu hình, phân quyền và dữ liệu hệ thống", type: "toggle", value: true },
    ] },
    { id: "security", label: "Bảo mật", icon: <Lock className="w-4 h-4" />, settings: [
      { key: "admin_2fa", label: "Xác thực 2 lớp cho admin", desc: "Yêu cầu OTP khi đăng nhập vào vùng quản trị", type: "toggle", value: true },
      { key: "admin_ip_policy", label: "Chính sách IP", desc: "Giới hạn truy cập quản trị theo mạng nội bộ", type: "select", value: "internal", options: ["internal", "vpn", "any"] },
    ] },
  ],
  vtdv: [
    { id: "receive", label: "Tiếp nhận", icon: <FileInput className="w-4 h-4" />, settings: [
      { key: "vtdv_default_book", label: "Sổ văn thư mặc định", desc: "Sổ được chọn sẵn khi ghi sổ công văn đến", type: "select", value: "VT-DEN-2024", options: ["VT-DEN-2024", "VT-KHAN-2024", "VT-MAT-2024"] },
      { key: "vtdv_require_scan", label: "Bắt buộc đính kèm bản scan", desc: "Không cho ghi sổ nếu chưa có file văn bản", type: "toggle", value: true },
    ] },
    { id: "ocr", label: "OCR", icon: <Bot className="w-4 h-4" />, settings: [
      { key: "vtdv_ocr_mode", label: "Chế độ OCR mặc định", desc: "Cách văn thư đơn vị xử lý văn bản mới", type: "select", value: "manual_select", options: ["manual_select", "auto_queue", "skip_low_quality"] },
      { key: "vtdv_ocr_confirm", label: "Xác nhận kết quả OCR trước khi ghi sổ", desc: "Yêu cầu kiểm tra các trường trích xuất", type: "toggle", value: true },
    ] },
  ],
  vtpb: [
    { id: "level_2_book", label: "Sổ cấp 2", icon: <FileInput className="w-4 h-4" />, settings: [
      { key: "vtpb_default_book", label: "Sổ cấp 2 mặc định", desc: "Sổ phòng ban được chọn sẵn khi tiếp nhận văn bản đã ghi sổ cấp 1", type: "select", value: "CNTT-DEN-2026", options: ["CNTT-DEN-2026", "CNTT-KHAN-2026", "CNTT-MAT-2026"] },
      { key: "vtpb_require_level_1", label: "Yêu cầu bản ghi cấp 1", desc: "Chỉ cho phép ghi sổ cấp 2 khi văn bản đã có số đăng ký của đơn vị", type: "toggle", value: true },
    ] },
    { id: "transfer_notify", label: "Thông báo chuyển giao", icon: <Bell className="w-4 h-4" />, settings: [
      { key: "vtpb_notify_incoming_transfer", label: "Báo văn bản mới chuyển về phòng", desc: "Nhận thông báo khi Văn thư đơn vị chuyển văn bản về phòng sau khi ghi sổ cấp 1", type: "toggle", value: true },
      { key: "vtpb_notify_tp_after_registration", label: "Báo Trưởng phòng sau khi ghi sổ", desc: "Gửi thông báo cho Trưởng phòng ngay khi hoàn tất ghi sổ cấp 2 và chuyển giao", type: "toggle", value: true },
    ] },
  ],
  tp: [
    { id: "approval", label: "Phê duyệt", icon: <UserCheck className="w-4 h-4" />, settings: [
      { key: "tp_parallel_review", label: "Cho phép duyệt song song", desc: "Trưởng phòng có thể duyệt nhiều văn bản trong cùng phiên", type: "toggle", value: true },
      { key: "tp_default_return_reason", label: "Mẫu lý do trả lại", desc: "Nội dung gợi ý khi từ chối dự thảo", type: "select", value: "need_revision", options: ["need_revision", "missing_attachment", "wrong_format"] },
    ] },
    { id: "signature", label: "Ký cấp phòng", icon: <PenTool className="w-4 h-4" />, settings: [
      { key: "tp_sign_scope", label: "Phạm vi ký số", desc: "Loại văn bản trưởng phòng được ký", type: "select", value: "department_outgoing", options: ["department_outgoing", "internal_only", "all_assigned"] },
      { key: "tp_require_token", label: "Bắt buộc USB Token", desc: "Không cho hoàn tất ký số khi chưa xác thực chứng thư", type: "toggle", value: true },
    ] },
  ],
  ld: [
    { id: "approval", label: "Điều hành", icon: <UserCheck className="w-4 h-4" />, settings: [
      { key: "ld_delegate", label: "Ủy quyền xử lý khi vắng mặt", desc: "Cho phép người được ủy quyền phê duyệt văn bản", type: "toggle", value: false },
      { key: "ld_priority_view", label: "Màn hình ưu tiên", desc: "Danh sách mặc định khi lãnh đạo đăng nhập", type: "select", value: "urgent", options: ["urgent", "pending_sign", "all_pending"] },
    ] },
    { id: "signature", label: "Ký số", icon: <PenTool className="w-4 h-4" />, settings: [
      { key: "ld_sign_type", label: "Kiểu ký mặc định", desc: "Chế độ mở sẵn trong màn ký số", type: "select", value: "digital", options: ["digital", "visual"] },
      { key: "ld_show_certificate", label: "Hiển thị thông tin chứng thư", desc: "Luôn hiển thị chứng thư trước khi xác nhận ký", type: "toggle", value: true },
    ] },
  ],
};

export default function RoleSettings() {
  const { user } = useRole();
  const groups = ROLE_SETTINGS[user?.role || "vtdv"];
  const [active, setActive] = useState(groups[0].id);
  const [values, setValues] = useState<Record<string, string | boolean>>(
    Object.fromEntries(groups.flatMap(group => group.settings.map(item => [item.key, item.value])))
  );
  const activeGroup = groups.find(group => group.id === active) || groups[0];

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Cài đặt {user?.position || "người dùng"}</h1>
          <p className="text-gray-500 text-sm mt-0.5">Cấu hình riêng theo vai trò, không dùng chung cấu hình quản trị hệ thống</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
          <Save className="w-4 h-4" /> Lưu cài đặt
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-2 h-fit">
          {groups.map(group => (
            <button key={group.id} onClick={() => setActive(group.id)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${active === group.id ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50"}`}>
              {group.icon}
              {group.label}
            </button>
          ))}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-5">
            {activeGroup.icon}
            <h2 className="font-semibold text-gray-900">{activeGroup.label}</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {activeGroup.settings.map(item => (
              <div key={item.key} className="py-4 first:pt-0 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm">{item.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
                </div>
                {item.type === "toggle" && (
                  <button onClick={() => setValues(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                    className={`settings-switch-track relative w-11 h-6 rounded-full transition-colors ${values[item.key] ? "bg-blue-600" : "bg-gray-300"}`}>
                    <span className={`settings-switch-thumb absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${values[item.key] ? "left-6" : "left-1"}`} />
                  </button>
                )}
                {item.type === "input" && (
                  <input value={String(values[item.key])} onChange={event => setValues(prev => ({ ...prev, [item.key]: event.target.value }))}
                    className="w-full sm:w-48 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                )}
                {item.type === "select" && (
                  <select value={String(values[item.key])} onChange={event => setValues(prev => ({ ...prev, [item.key]: event.target.value }))}
                    className="w-full sm:w-56 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    {item.options?.map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
