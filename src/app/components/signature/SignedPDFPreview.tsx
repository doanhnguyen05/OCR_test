import { useState } from "react";
import { motion } from "motion/react";
import { Download, Share2, CheckCircle, Shield, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Printer, Eye, Lock, Clock, User } from "lucide-react";

const pdfContent = [
  "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
  "Độc lập - Tự do - Hạnh phúc",
  "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
  "",
  "CÔNG VĂN SỐ: CV-2024/058",
  "V/v: Triển khai hệ thống chữ ký số tại đơn vị",
  "",
  "Hà Nội, ngày 10 tháng 06 năm 2024",
  "",
  "Kính gửi: Trưởng các phòng ban đơn vị",
  "",
  "Căn cứ Nghị định 30/2020/NĐ-CP ngày 05/3/2020 của Chính phủ về công tác",
  "văn thư; Căn cứ Thông tư 01/2019/TT-BNV của Bộ Nội vụ; Thực hiện kế hoạch",
  "chuyển đổi số của đơn vị năm 2024.",
  "",
  "I. MỤC ĐÍCH VÀ YÊU CẦU",
  "",
  "1. Triển khai ứng dụng chữ ký số nhằm số hóa quy trình ký duyệt văn bản,",
  "nâng cao hiệu quả công tác hành chính và quản lý văn bản.",
  "",
  "2. Đảm bảo tuân thủ các quy định pháp luật về chữ ký số và văn bản điện tử",
  "theo quy định hiện hành.",
  "",
  "II. NỘI DUNG TRIỂN KHAI",
  "",
  "1. Đào tạo cán bộ sử dụng hệ thống ký số điện tử.",
  "2. Cấp phát USB Token cho lãnh đạo và cán bộ có thẩm quyền ký.",
  "3. Tích hợp với hệ thống quản lý văn bản eOffice Pro.",
  "",
  "III. TỔ CHỨC THỰC HIỆN",
  "",
  "Phòng Công nghệ thông tin chịu trách nhiệm triển khai và hướng dẫn.",
  "",
];

const signatories = [
  { name: "NGUYỄN VĂN A", role: "Giám đốc", date: "10/06/2024 14:32", status: "valid", position: "Ký duyệt" },
  { name: "TRẦN THỊ B", role: "Trưởng phòng Văn thư", date: "10/06/2024 09:15", status: "valid", position: "Trình ký" },
];

export default function SignedPDFPreview() {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const PAGES = 2;

  return (
    <div className="flex h-full">
      {/* PDF Viewer */}
      <div className="flex-1 flex flex-col bg-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg">
              <CheckCircle className="w-3.5 h-3.5 text-green-600" />
              <span className="text-xs font-medium text-green-700">PDF đã ký số hợp lệ</span>
            </div>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomOut className="w-3.5 h-3.5" /></button>
            <span className="text-xs font-medium text-gray-600 w-12 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomIn className="w-3.5 h-3.5" /></button>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700">
            <Download className="w-3.5 h-3.5" /> Tải xuống
          </button>
          <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><Printer className="w-4 h-4" /></button>
          <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><Share2 className="w-4 h-4" /></button>
        </div>

        {/* PDF content */}
        <div className="flex-1 overflow-auto flex items-start justify-center p-8">
          <motion.div
            className="bg-white shadow-2xl relative"
            style={{ width: `${(595 * zoom) / 100}px`, minHeight: `${(842 * zoom) / 100}px` }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* PDF content */}
            <div className="p-12 pt-10 text-gray-800" style={{ fontSize: `${zoom / 100 * 11}px`, lineHeight: "1.7" }}>
              {pdfContent.map((line, i) => (
                <p key={i} className={i < 3 ? "text-center mb-1" : "mb-0.5"}>{line || " "}</p>
              ))}
            </div>

            {/* Signature stamps */}
            {page === 2 && signatories.map((sig, i) => (
              <div
                key={i}
                className="absolute border-2 border-red-400 rounded-lg p-2 text-center"
                style={{ bottom: `${80 + i * 80}px`, right: `${50 + i * 130}px`, width: "110px" }}
              >
                <div className="text-red-600 font-bold italic text-sm" style={{ fontFamily: "cursive" }}>{sig.name.split(" ").pop()}</div>
                <div className="text-red-500 text-xs mt-0.5 font-medium">{sig.name}</div>
                <div className="text-xs text-gray-500">{sig.date}</div>
                <div className="text-xs text-red-400">{sig.role}</div>
              </div>
            ))}

            {/* Digital signature badge */}
            <div className="absolute bottom-4 left-4 right-4 border border-blue-200 bg-blue-50 rounded-lg p-3 flex items-center gap-3">
              <Shield className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div className="text-xs text-blue-700">
                <strong>Đã ký số hợp lệ</strong> · Tài liệu này được ký số bởi {signatories.map(s => s.name).join(" và ")} · {signatories[0].date}
              </div>
              <Lock className="w-4 h-4 text-blue-400 flex-shrink-0 ml-auto" />
            </div>
          </motion.div>
        </div>

        {/* Page nav */}
        <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-gray-600">Trang {page} / {PAGES}</span>
          <button onClick={() => setPage(p => Math.min(PAGES, p + 1))} disabled={page === PAGES} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right panel: Signature info */}
      <div className="w-72 bg-white border-l border-gray-200 flex flex-col overflow-y-auto">
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Thông tin chữ ký số</h3>
        </div>
        <div className="p-4 space-y-4">
          {/* Integrity check */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-3.5">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-green-700">Tài liệu hợp lệ</span>
            </div>
            <ul className="text-xs text-green-600 space-y-1">
              <li className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Tính toàn vẹn đảm bảo</li>
              <li className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Chứng thư còn hiệu lực</li>
              <li className="flex items-center gap1"><CheckCircle className="w-3 h-3" /> Chuỗi tin cậy hợp lệ</li>
            </ul>
          </div>

          {/* Signatories */}
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Người ký ({signatories.length})</h4>
            {signatories.map((sig, i) => (
              <motion.div
                key={i}
                className="bg-gray-50 rounded-xl p-3.5 mb-2.5 border border-gray-100"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800 text-sm truncate">{sig.name}</div>
                    <div className="text-xs text-gray-500">{sig.role}</div>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">{sig.position}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-400">
                      <Clock className="w-3 h-3" /> {sig.date}
                    </div>
                  </div>
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Document info */}
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Thông tin văn bản</h4>
            <div className="space-y-2 text-sm">
              {[
                ["Số hiệu", "CV-2024/058"],
                ["Loại văn bản", "Công văn"],
                ["Ngày ban hành", "10/06/2024"],
                ["Thuật toán", "SHA-256/RSA"],
                ["Tổng số chữ ký", "2"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500">{k}</span>
                  <span className="text-gray-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2">
            <Eye className="w-4 h-4" /> Xác thực chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}
