import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, CheckCircle, XCircle, AlertCircle, Shield, Clock, User, FileText, Award, RefreshCw, Search } from "lucide-react";

type ValidationResult = {
  status: "valid" | "invalid" | "expired" | "revoked";
  signerName: string;
  signerOrg: string;
  signDate: string;
  certSerial: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  algorithm: string;
  integrityOk: boolean;
  certOk: boolean;
};

const mockResult: ValidationResult = {
  status: "valid",
  signerName: "NGUYỄN VĂN A",
  signerOrg: "Sở Thông tin và Truyền thông",
  signDate: "10/06/2024 14:32:05",
  certSerial: "3A:F2:8B:1C:0D:4E:5F:6A",
  issuer: "CA VNPT I (Root CA)",
  validFrom: "01/01/2024",
  validTo: "31/12/2025",
  algorithm: "SHA-256 with RSA Encryption",
  integrityOk: true,
  certOk: true,
};

const statusConfig = {
  valid: { label: "Chữ ký hợp lệ", icon: <CheckCircle className="w-6 h-6" />, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
  invalid: { label: "Chữ ký không hợp lệ", icon: <XCircle className="w-6 h-6" />, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
  expired: { label: "Chứng thư đã hết hạn", icon: <Clock className="w-6 h-6" />, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
  revoked: { label: "Chứng thư đã thu hồi", icon: <AlertCircle className="w-6 h-6" />, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
};

export default function SignatureValidation() {
  const [file, setFile] = useState<string | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ValidationResult["status"]>("valid");

  const handleVerify = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1800));
    setResult({ ...mockResult, status: selectedStatus });
    setLoading(false);
  };

  const cfg = result ? statusConfig[result.status] : null;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Xác thực chữ ký số</h1>
        <p className="text-gray-500 text-sm mt-0.5">Kiểm tra tính hợp lệ và toàn vẹn của chữ ký số trên văn bản</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upload panel */}
        <motion.div
          className="bg-white rounded-xl border border-gray-200 overflow-hidden"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Tài liệu cần xác thực</h3>
          </div>
          <div className="p-5 space-y-4">
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${file ? "border-green-400 bg-green-50" : "border-gray-200 hover:border-blue-400 hover:bg-blue-50/20"}`}
              onClick={() => setFile("CV-2024-058-signed.pdf")}
            >
              {file ? (
                <div className="flex flex-col items-center">
                  <FileText className="w-10 h-10 text-green-500 mb-2" />
                  <p className="text-sm font-medium text-green-700">{file}</p>
                  <p className="text-xs text-green-500 mt-1">PDF đã ký số · 2.4 MB</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <Upload className="w-10 h-10 text-gray-300 mb-2" />
                  <p className="text-sm text-gray-500">Kéo thả hoặc <span className="text-blue-600">chọn file PDF</span></p>
                  <p className="text-xs text-gray-400 mt-1">File PDF có chữ ký số</p>
                </div>
              )}
            </div>

            {/* Demo: select result type */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Trạng thái demo (để xem kết quả khác nhau):</label>
              <div className="grid grid-cols-2 gap-2">
                {(["valid", "invalid", "expired", "revoked"] as const).map(s => (
                  <button key={s} onClick={() => setSelectedStatus(s)}
                    className={`py-2 px-3 rounded-lg text-xs border transition-all ${selectedStatus === s ? "border-blue-500 bg-blue-50 text-blue-700 font-medium" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    {statusConfig[s].label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleVerify}
              disabled={!file || loading}
              className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? (
                <>
                  <motion.div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                  Đang xác thực...
                </>
              ) : (
                <><Shield className="w-4 h-4" /> Xác thực chữ ký</>
              )}
            </button>

            {file && (
              <button onClick={() => { setFile(null); setResult(null); }} className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50">
                Xóa và chọn file khác
              </button>
            )}
          </div>
        </motion.div>

        {/* Result panel */}
        <motion.div
          className="bg-white rounded-xl border border-gray-200 overflow-hidden"
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Kết quả xác thực</h3>
          </div>
          <div className="p-5">
            <AnimatePresence mode="wait">
              {!result && !loading && (
                <motion.div
                  key="empty"
                  className="text-center py-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Search className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">Chưa có kết quả xác thực</p>
                </motion.div>
              )}

              {loading && (
                <motion.div key="loading" className="text-center py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.div
                    className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <p className="text-gray-500 text-sm">Đang xác thực chữ ký...</p>
                  <p className="text-gray-400 text-xs mt-1">Kiểm tra chuỗi chứng thư và tính toàn vẹn</p>
                </motion.div>
              )}

              {result && cfg && (
                <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  {/* Status banner */}
                  <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border mb-4 ${cfg.bg} ${cfg.border}`}>
                    <div className={cfg.color}>{cfg.icon}</div>
                    <div>
                      <div className={`font-bold ${cfg.color}`}>{cfg.label}</div>
                      <div className={`text-xs mt-0.5 opacity-75 ${cfg.color}`}>
                        {result.status === "valid" ? "Chữ ký hợp lệ, toàn vẹn và đáng tin cậy" :
                         result.status === "invalid" ? "Tài liệu có thể đã bị chỉnh sửa sau khi ký" :
                         result.status === "expired" ? "Chứng thư số đã hết hiệu lực" :
                         "Chứng thư đã bị thu hồi trước ngày ký"}
                      </div>
                    </div>
                  </div>

                  {/* Checks */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs ${result.integrityOk ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                      {result.integrityOk ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      Toàn vẹn tài liệu
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs ${result.certOk ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                      {result.certOk ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      Chứng thư hợp lệ
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Người ký", value: result.signerName, icon: <User className="w-3.5 h-3.5" /> },
                      { label: "Tổ chức", value: result.signerOrg, icon: <Award className="w-3.5 h-3.5" /> },
                      { label: "Thời gian ký", value: result.signDate, icon: <Clock className="w-3.5 h-3.5" /> },
                      { label: "Nhà cấp phát (CA)", value: result.issuer, icon: <Shield className="w-3.5 h-3.5" /> },
                      { label: "Serial number", value: result.certSerial, icon: <FileText className="w-3.5 h-3.5" /> },
                      { label: "Hiệu lực", value: `${result.validFrom} — ${result.validTo}`, icon: <Clock className="w-3.5 h-3.5" /> },
                      { label: "Thuật toán", value: result.algorithm, icon: <Shield className="w-3.5 h-3.5" /> },
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-2 py-1.5 border-b border-gray-50 last:border-0">
                        <span className="text-gray-400 mt-0.5 flex-shrink-0">{item.icon}</span>
                        <span className="text-gray-500 w-32 flex-shrink-0">{item.label}</span>
                        <span className="text-gray-800 font-medium text-xs break-all">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
