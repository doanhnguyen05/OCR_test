import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Award, Search, Plus, AlertTriangle, CheckCircle, Clock, RefreshCw, Download, X } from "lucide-react";

interface Certificate {
  id: string;
  owner: string;
  dept: string;
  serial: string;
  provider: string;
  issuedDate: string;
  expiryDate: string;
  status: "active" | "expiring" | "expired" | "revoked";
  usageCount: number;
  purpose?: string;
}

const SEED: Certificate[] = [
  { id: "1", owner: "Nguyễn T. Cường", dept: "Phòng CNTT", serial: "0x1A2B3C4D", provider: "VNPT-CA", issuedDate: "01/01/2024", expiryDate: "01/01/2025", status: "active", usageCount: 48, purpose: "Ký văn bản hành chính" },
  { id: "2", owner: "Lê V. Chiến", dept: "KH-TC", serial: "0x5E6F7A8B", provider: "VNPT-CA", issuedDate: "15/06/2023", expiryDate: "15/07/2024", status: "expiring", usageCount: 32, purpose: "Ký tài chính, hợp đồng" },
  { id: "3", owner: "Trần T. Mai", dept: "VTLT", serial: "0x9C0D1E2F", provider: "Viettel-CA", issuedDate: "10/03/2022", expiryDate: "10/03/2024", status: "expired", usageCount: 89, purpose: "Ký lưu trữ, văn thư" },
  { id: "4", owner: "Phạm T. Hoa", dept: "Nhân sự", serial: "0x3G4H5I6J", provider: "BKAV-CA", issuedDate: "20/02/2024", expiryDate: "20/02/2026", status: "active", usageCount: 12, purpose: "Ký quyết định nhân sự" },
  { id: "5", owner: "Admin Hệ thống", dept: "IT", serial: "0x7K8L9M0N", provider: "VNPT-CA", issuedDate: "01/06/2024", expiryDate: "01/06/2026", status: "active", usageCount: 156, purpose: "Quản trị hệ thống" },
  { id: "6", owner: "Ban Giám đốc", dept: "BGĐ", serial: "0x1O2P3Q4R", provider: "Viettel-CA", issuedDate: "01/01/2023", expiryDate: "01/04/2024", status: "revoked", usageCount: 24, purpose: "Ký quyết định cấp cao" },
];

const statusConfig: Record<Certificate["status"], { label: string; color: string; icon: React.ReactNode }> = {
  active: { label: "Còn hiệu lực", color: "bg-green-100 text-green-700", icon: <CheckCircle className="w-3 h-3" /> },
  expiring: { label: "Sắp hết hạn", color: "bg-amber-100 text-amber-700", icon: <AlertTriangle className="w-3 h-3" /> },
  expired: { label: "Đã hết hạn", color: "bg-red-100 text-red-700", icon: <Clock className="w-3 h-3" /> },
  revoked: { label: "Đã thu hồi", color: "bg-gray-100 text-gray-600", icon: <RefreshCw className="w-3 h-3" /> },
};

const DEPTS = ["Phòng CNTT", "KH-TC", "VTLT", "Nhân sự", "IT", "BGĐ", "Kế toán", "Hành chính"];
const PROVIDERS = ["VNPT-CA", "Viettel-CA", "BKAV-CA"];
const VALIDITY_OPTIONS = [
  { label: "1 năm", months: 12 },
  { label: "2 năm", months: 24 },
  { label: "3 năm", months: 36 },
];

function genSerial() {
  return "0x" + Math.random().toString(16).slice(2, 10).toUpperCase();
}

function addMonths(months: number) {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function today() {
  return new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

interface IssueForm {
  owner: string;
  dept: string;
  provider: string;
  validity: number;
  purpose: string;
}

function IssueCertModal({ onClose, onIssue }: { onClose: () => void; onIssue: (cert: Certificate) => void }) {
  const [form, setForm] = useState<IssueForm>({ owner: "", dept: DEPTS[0], provider: PROVIDERS[0], validity: 12, purpose: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof IssueForm, string>>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const serial = genSerial();

  function validate() {
    const e: typeof errors = {};
    if (!form.owner.trim()) e.owner = "Vui lòng nhập tên chủ sở hữu";
    if (!form.purpose.trim()) e.purpose = "Vui lòng nhập mục đích sử dụng";
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      const newCert: Certificate = {
        id: String(Date.now()),
        owner: form.owner.trim(),
        dept: form.dept,
        serial,
        provider: form.provider,
        issuedDate: today(),
        expiryDate: addMonths(form.validity),
        status: "active",
        usageCount: 0,
        purpose: form.purpose.trim(),
      };
      setLoading(false);
      setSuccess(true);
      setTimeout(() => { onIssue(newCert); onClose(); }, 1200);
    }, 800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg"
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900">Cấp chứng thư số mới</h2>
            <p className="text-xs text-gray-500 mt-0.5">Điền thông tin để phát hành chứng thư PKI</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
        </div>

        {success ? (
          <div className="px-6 py-10 text-center">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <p className="font-semibold text-gray-800">Cấp chứng thư thành công!</p>
            <p className="text-xs text-gray-500 mt-1">Serial: <span className="font-mono text-indigo-600">{serial}</span></p>
          </div>
        ) : (
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Chủ sở hữu <span className="text-red-500">*</span></label>
              <input value={form.owner} onChange={e => { setForm(f => ({ ...f, owner: e.target.value })); setErrors(er => ({ ...er, owner: "" })); }}
                placeholder="Họ và tên người dùng"
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.owner ? "border-red-400" : "border-gray-200"}`} />
              {errors.owner && <p className="text-xs text-red-500 mt-1">{errors.owner}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Phòng ban</label>
                <select value={form.dept} onChange={e => setForm(f => ({ ...f, dept: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nhà cung cấp CA</label>
                <select value={form.provider} onChange={e => setForm(f => ({ ...f, provider: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  {PROVIDERS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Thời hạn hiệu lực</label>
              <div className="flex gap-2">
                {VALIDITY_OPTIONS.map(v => (
                  <button key={v.months} onClick={() => setForm(f => ({ ...f, validity: v.months }))}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${form.validity === v.months ? "bg-indigo-600 text-white border-indigo-600" : "border-gray-200 text-gray-600 hover:border-indigo-400"}`}>
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Mục đích sử dụng <span className="text-red-500">*</span></label>
              <input value={form.purpose} onChange={e => { setForm(f => ({ ...f, purpose: e.target.value })); setErrors(er => ({ ...er, purpose: "" })); }}
                placeholder="Ví dụ: Ký văn bản hành chính, hợp đồng..."
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.purpose ? "border-red-400" : "border-gray-200"}`} />
              {errors.purpose && <p className="text-xs text-red-500 mt-1">{errors.purpose}</p>}
            </div>

            <div className="bg-indigo-50 rounded-xl p-3">
              <p className="text-xs text-indigo-600 font-medium mb-1">Thông tin chứng thư sẽ được cấp</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                <span>Serial:</span><span className="font-mono text-indigo-700">{serial}</span>
                <span>Ngày cấp:</span><span>{today()}</span>
                <span>Ngày hết hạn:</span><span>{addMonths(form.validity)}</span>
                <span>Nhà cung cấp:</span><span>{form.provider}</span>
              </div>
            </div>
          </div>
        )}

        {!success && (
          <div className="px-6 pb-5 flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Hủy</button>
            <button onClick={handleSubmit} disabled={loading}
              className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60 flex items-center gap-2">
              {loading ? <><span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" /> Đang cấp...</> : <><Award className="w-3.5 h-3.5" /> Cấp chứng thư</>}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function CertificateManagement() {
  const [certs, setCerts] = useState<Certificate[]>(SEED);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Certificate["status"] | "all">("all");
  const [showIssue, setShowIssue] = useState(false);

  const filtered = certs
    .filter(c => filter === "all" || c.status === filter)
    .filter(c => !search || c.owner.toLowerCase().includes(search.toLowerCase()) || c.serial.toLowerCase().includes(search.toLowerCase()));

  const counts = { active: certs.filter(c => c.status === "active").length, expiring: certs.filter(c => c.status === "expiring").length, expired: certs.filter(c => c.status === "expired").length, revoked: certs.filter(c => c.status === "revoked").length };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <AnimatePresence>
        {showIssue && <IssueCertModal onClose={() => setShowIssue(false)} onIssue={cert => setCerts(cs => [cert, ...cs])} />}
      </AnimatePresence>

      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Quản lý Chứng thư số</h1>
        <p className="text-gray-500 text-sm mt-0.5">PKI · Chứng thư số · Theo dõi hạn sử dụng</p>
      </motion.div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Còn hiệu lực", count: counts.active, color: "bg-green-100 text-green-600" },
          { label: "Sắp hết hạn", count: counts.expiring, color: "bg-amber-100 text-amber-600" },
          { label: "Đã hết hạn", count: counts.expired, color: "bg-red-100 text-red-600" },
          { label: "Đã thu hồi", count: counts.revoked, color: "bg-gray-100 text-gray-600" },
        ].map((s, i) => (
          <motion.div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4"
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.06 }}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${s.color}`}><Award className="w-4 h-4" /></div>
            <div className="text-2xl font-bold text-gray-900">{s.count}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
          <div className="flex gap-1">
            {(["all", "active", "expiring", "expired", "revoked"] as const).map(key => (
              <button key={key} onClick={() => setFilter(key)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium ${filter === key ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                {key === "all" ? "Tất cả" : statusConfig[key].label}
              </button>
            ))}
          </div>
          <button onClick={() => setShowIssue(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 ml-auto">
            <Plus className="w-4 h-4" /> Cấp chứng thư
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs">
              <th className="text-left px-5 py-3 font-medium">Chủ sở hữu</th>
              <th className="text-left px-4 py-3 font-medium">Số serial</th>
              <th className="text-left px-4 py-3 font-medium">Nhà cung cấp</th>
              <th className="text-left px-4 py-3 font-medium">Ngày cấp</th>
              <th className="text-left px-4 py-3 font-medium">Ngày hết hạn</th>
              <th className="text-left px-4 py-3 font-medium">Số lần dùng</th>
              <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
              <th className="text-left px-4 py-3 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(cert => {
              const sc = statusConfig[cert.status];
              return (
                <tr key={cert.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-800 text-sm">{cert.owner}</div>
                    <div className="text-xs text-gray-400">{cert.dept}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-indigo-600">{cert.serial}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{cert.provider}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{cert.issuedDate}</td>
                  <td className={`px-4 py-3 text-xs font-medium ${cert.status === "expired" ? "text-red-600" : cert.status === "expiring" ? "text-amber-600" : "text-gray-600"}`}>
                    {cert.expiryDate}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{cert.usageCount}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${sc.color}`}>
                      {sc.icon} {sc.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
