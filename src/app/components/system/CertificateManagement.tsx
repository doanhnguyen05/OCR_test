import { useState } from "react";
import { motion } from "motion/react";
import { Award, CheckCircle, AlertCircle, Clock, Shield, Plus, Search, RefreshCw, Eye, Trash2, X } from "lucide-react";

const certs = [
  { id: 1, owner: "NGUYỄN VĂN A", org: "Sở Thông tin và Truyền thông", issuer: "CA VNPT I", serial: "3A:F2:8B:1C", validFrom: "01/01/2024", validTo: "31/12/2025", status: "active", type: "USB Token" },
  { id: 2, owner: "TRẦN THỊ B", org: "Phòng Văn thư - Lưu trữ", issuer: "BKAV CA", serial: "2B:D4:7E:3F", validFrom: "01/06/2023", validTo: "31/05/2025", status: "expiring", type: "Soft Token" },
  { id: 3, owner: "LÊ VĂN C", org: "Phòng Kế hoạch - Tài chính", issuer: "Viettel CA", serial: "5C:A1:9D:4B", validFrom: "15/03/2022", validTo: "14/03/2024", status: "expired", type: "HSM" },
  { id: 4, owner: "PHẠM THỊ D", org: "Phòng Nhân sự", issuer: "CA VNPT I", serial: "1E:B8:6C:2A", validFrom: "01/09/2023", validTo: "31/08/2025", status: "active", type: "USB Token" },
  { id: 5, owner: "HỒ VĂN E", org: "Lãnh đạo đơn vị", issuer: "BKAV CA", serial: "4F:C3:7A:8D", validFrom: "01/01/2024", validTo: "31/12/2024", status: "revoked", type: "Remote Sign" },
];

const statusConf: Record<string, { label: string; color: string; icon: JSX.Element }> = {
  active: { label: "Hiệu lực", color: "bg-green-100 text-green-700", icon: <CheckCircle className="w-3.5 h-3.5" /> },
  expiring: { label: "Sắp hết hạn", color: "bg-amber-100 text-amber-700", icon: <AlertCircle className="w-3.5 h-3.5" /> },
  expired: { label: "Hết hạn", color: "bg-gray-100 text-gray-600", icon: <Clock className="w-3.5 h-3.5" /> },
  revoked: { label: "Đã thu hồi", color: "bg-red-100 text-red-600", icon: <X className="w-3.5 h-3.5" /> },
};

export default function CertificateManagement() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<typeof certs[0] | null>(null);

  const filtered = certs.filter(c =>
    (filter === "all" || c.status === filter) &&
    (c.owner.toLowerCase().includes(search.toLowerCase()) || c.org.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="flex items-center justify-between mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Quản lý chứng thư số</h1>
          <p className="text-gray-500 text-sm mt-0.5">Giám sát và quản lý toàn bộ chứng thư số trong hệ thống</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Nhập chứng thư
        </button>
      </motion.div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: "Đang hiệu lực", count: certs.filter(c => c.status === "active").length, color: "text-green-600", bg: "bg-green-50" },
          { label: "Sắp hết hạn", count: certs.filter(c => c.status === "expiring").length, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Đã hết hạn", count: certs.filter(c => c.status === "expired").length, color: "text-gray-600", bg: "bg-gray-100" },
          { label: "Đã thu hồi", count: certs.filter(c => c.status === "revoked").length, color: "text-red-600", bg: "bg-red-50" },
        ].map((s, i) => (
          <motion.div key={i} className={`${s.bg} rounded-xl p-4`}
            initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-sm text-gray-600 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 max-w-xs">
            <Search className="w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Tìm kiếm..." className="bg-transparent text-sm outline-none flex-1 placeholder-gray-400" />
          </div>
          <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
            {["all", "active", "expiring", "expired", "revoked"].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${filter === f ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}>
                {f === "all" ? "Tất cả" : statusConf[f]?.label}
              </button>
            ))}
          </div>
          <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><RefreshCw className="w-4 h-4" /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-left px-5 py-3 font-medium">Chủ thể</th>
                <th className="text-left px-4 py-3 font-medium">Nhà cấp phát</th>
                <th className="text-left px-4 py-3 font-medium">Serial</th>
                <th className="text-left px-4 py-3 font-medium">Loại</th>
                <th className="text-left px-4 py-3 font-medium">Hiệu lực</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cert, i) => {
                const sc = statusConf[cert.status];
                return (
                  <motion.tr key={cert.id} className="border-t border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    onClick={() => setSelected(cert)}>
                    <td className="px-5 py-3">
                      <div className="font-medium text-gray-800">{cert.owner}</div>
                      <div className="text-xs text-gray-400">{cert.org}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{cert.issuer}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{cert.serial}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{cert.type}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{cert.validFrom} – {cert.validTo}</td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 w-fit px-2 py-0.5 rounded-full text-xs font-medium ${sc.color}`}>
                        {sc.icon} {sc.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button className="text-xs text-blue-600 hover:underline" onClick={e => { e.stopPropagation(); setSelected(cert); }}>Chi tiết</button>
                        <button className="text-xs text-gray-400 hover:text-red-500">Thu hồi</button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Detail drawer */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-end" onClick={() => setSelected(null)}>
          <motion.div
            className="bg-white w-96 h-full overflow-y-auto shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Chi tiết chứng thư số</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex flex-col items-center bg-gray-50 rounded-xl p-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                  <Award className="w-8 h-8 text-blue-600" />
                </div>
                <div className="font-bold text-gray-900 text-center">{selected.owner}</div>
                <div className="text-sm text-gray-500 text-center mt-1">{selected.org}</div>
                <span className={`mt-3 flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusConf[selected.status].color}`}>
                  {statusConf[selected.status].icon} {statusConf[selected.status].label}
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Nhà cấp phát", value: selected.issuer },
                  { label: "Serial number", value: selected.serial },
                  { label: "Loại token", value: selected.type },
                  { label: "Hiệu lực từ", value: selected.validFrom },
                  { label: "Hết hiệu lực", value: selected.validTo },
                  { label: "Thuật toán", value: "RSA 2048-bit, SHA-256" },
                  { label: "Mục đích sử dụng", value: "Ký số, Xác thực" },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-500 text-sm">{item.label}</span>
                    <span className="text-gray-800 text-sm font-medium text-right">{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-2">
                <button className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4" /> Xác minh chứng thư
                </button>
                {selected.status !== "revoked" && (
                  <button className="w-full border border-red-200 text-red-600 py-2.5 rounded-xl text-sm hover:bg-red-50">
                    Thu hồi chứng thư
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
