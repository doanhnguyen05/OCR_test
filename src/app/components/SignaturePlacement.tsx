import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ZoomIn, ZoomOut, RotateCw, Download, ChevronLeft, ChevronRight,
  Move, Maximize2, RotateCcw, Layers, CheckCircle, X, PenTool,
  Upload, Type, AlertCircle, Bot
} from "lucide-react";

const PAGES = 4;
const sigOptions = ["Chữ ký chính thức", "Chữ ký viết tắt", "Chữ ký scan"];

type PlacedSig = {
  id: number;
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
};

export default function SignaturePlacement() {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [placedSigs, setPlacedSigs] = useState<PlacedSig[]>([]);
  const [selectedSig, setSelectedSig] = useState(0);
  const [dragging, setDragging] = useState<number | null>(null);
  const [showAI, setShowAI] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const mockDocLines = [
    "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
    "Độc lập - Tự do - Hạnh phúc",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "",
    "CÔNG VĂN SỐ: CV-2024/058",
    "",
    "Về việc: Triển khai hệ thống chữ ký số tại đơn vị",
    "",
    "Kính gửi: Trưởng các phòng ban đơn vị",
    "",
    "Căn cứ Nghị định 30/2020/NĐ-CP ngày 05/3/2020 của Chính phủ về công tác",
    "văn thư; Căn cứ Thông tư 01/2019/TT-BNV ngày 24/01/2019 của Bộ Nội vụ...",
    "",
    "I. MỤC ĐÍCH VÀ YÊU CẦU",
    "",
    "1. Triển khai ứng dụng chữ ký số nhằm số hóa quy trình ký duyệt văn bản,",
    "nâng cao hiệu quả công tác hành chính.",
    "",
    "2. Đảm bảo tuân thủ các quy định pháp luật về chữ ký số và văn bản điện tử.",
    "",
    "II. NỘI DUNG TRIỂN KHAI",
    "",
    "1. Đào tạo cán bộ sử dụng hệ thống...",
    "2. Cấp phát USB Token cho lãnh đạo...",
    "3. Tích hợp với hệ thống quản lý văn bản...",
  ];

  const addSignature = useCallback(() => {
    const newSig: PlacedSig = {
      id: Date.now(),
      page,
      x: 60,
      y: 65,
      w: 120,
      h: 50,
      name: sigOptions[selectedSig],
    };
    setPlacedSigs(prev => [...prev, newSig]);
  }, [page, selectedSig]);

  const removeSig = (id: number) => {
    setPlacedSigs(prev => prev.filter(s => s.id !== id));
  };

  const currentPageSigs = placedSigs.filter(s => s.page === page);

  if (confirmed) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <motion.div
          className="bg-white rounded-2xl border border-gray-200 p-12 text-center"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <motion.div
            className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <CheckCircle className="w-8 h-8 text-green-600" />
          </motion.div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Ký số thành công!</h2>
          <p className="text-gray-500 text-sm mb-6">Văn bản đã được ký số và lưu trữ. Đã đặt {placedSigs.length} chữ ký trên {PAGES} trang.</p>
          <div className="bg-gray-50 rounded-xl p-4 text-left text-sm space-y-2 mb-6">
            <div className="flex justify-between"><span className="text-gray-500">Số văn bản:</span><span className="font-medium">CV-2024/058</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Thời gian ký:</span><span className="font-medium">10/06/2024 14:32:05</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Số chữ ký:</span><span className="font-medium">{placedSigs.length}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Thuật toán:</span><span className="font-medium">RSA-SHA256</span></div>
          </div>
          <button onClick={() => setConfirmed(false)} className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-blue-700">
            Quay lại
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Left: PDF Viewer */}
      <div className="flex-1 flex flex-col bg-gray-100 border-r border-gray-200 overflow-hidden">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
          <div className="flex items-center gap-1 text-sm text-gray-600 font-medium">
            <span>CV-2024/058.pdf</span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="p-1.5 rounded text-gray-500 hover:bg-white hover:text-gray-800 transition-all">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-medium text-gray-600 w-12 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="p-1.5 rounded text-gray-500 hover:bg-white hover:text-gray-800 transition-all">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><RotateCw className="w-3.5 h-3.5" /></button>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Download className="w-3.5 h-3.5" /></button>
          <button onClick={() => setShowAI(!showAI)} className={`p-1.5 rounded-lg transition-all flex items-center gap-1.5 text-xs ${showAI ? "bg-purple-100 text-purple-700" : "text-gray-500 hover:bg-gray-100"}`}>
            <Bot className="w-3.5 h-3.5" /> AI
          </button>
        </div>

        {/* PDF Content */}
        <div ref={containerRef} className="flex-1 overflow-auto flex items-start justify-center p-6 relative">
          <div
            className="bg-white shadow-xl rounded-sm relative"
            style={{ width: `${(595 * zoom) / 100}px`, minHeight: `${(842 * zoom) / 100}px`, fontSize: `${zoom / 100}em` }}
          >
            {/* PDF content */}
            <div className="p-12 pt-10 text-gray-800 leading-relaxed" style={{ fontSize: "11px" }}>
              {mockDocLines.map((line, i) => (
                <p key={i} className={`${i === 0 ? "text-center font-bold" : i === 1 ? "text-center" : i === 2 ? "text-center" : ""} ${i < 3 ? "mb-1" : "mb-1"}`}>
                  {line || <br />}
                </p>
              ))}
            </div>

            {/* Placed signatures on current page */}
            {currentPageSigs.map(sig => (
              <motion.div
                key={sig.id}
                className="absolute border-2 border-blue-500 bg-blue-50/40 rounded cursor-move group"
                style={{ left: `${sig.x}%`, bottom: `${sig.y / 10}%`, width: sig.w, height: sig.h }}
                drag
                dragConstraints={containerRef}
                whileDrag={{ scale: 1.02, zIndex: 50 }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm text-blue-700 font-medium italic" style={{ fontFamily: "cursive" }}>Nguyễn Văn A</span>
                </div>
                <button
                  onClick={() => removeSig(sig.id)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-blue-500 rounded-sm cursor-se-resize" />
              </motion.div>
            ))}
          </div>

          {/* AI Assistant floating */}
          <AnimatePresence>
            {showAI && (
              <motion.div
                className="absolute right-4 top-4 w-64 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-10"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 100, opacity: 0 }}
              >
                <div className="bg-purple-600 px-3 py-2.5 flex items-center gap-2">
                  <Bot className="w-4 h-4 text-white" />
                  <span className="text-white text-sm font-medium">AI Trợ lý văn bản</span>
                  <button onClick={() => setShowAI(false)} className="ml-auto text-white/70 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 space-y-2">
                  {[
                    "📋 Tóm tắt nội dung",
                    "📍 Gợi ý vị trí ký",
                    "👤 Xác định người ký",
                    "⚡ Phân loại mức độ ưu tiên",
                    "📌 Trích xuất thông tin chính",
                  ].map((item, i) => (
                    <button key={i} className="w-full text-left px-3 py-2 text-xs text-gray-700 bg-gray-50 rounded-lg hover:bg-purple-50 hover:text-purple-700 transition-colors">
                      {item}
                    </button>
                  ))}
                  <div className="mt-2 bg-purple-50 rounded-lg p-3 text-xs text-purple-700">
                    <strong>Gợi ý AI:</strong> Vị trí ký phù hợp nhất là cuối trang 4, phía dưới bên phải.
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Page navigation */}
        <div className="bg-white border-t border-gray-200 px-4 py-2.5 flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: PAGES }).map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${page === i + 1 ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"}`}>
                {i + 1}
              </button>
            ))}
          </div>
          <button onClick={() => setPage(p => Math.min(PAGES, p + 1))} disabled={page === PAGES}
            className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-72 bg-white flex flex-col overflow-y-auto">
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Đặt chữ ký</h3>
          <p className="text-xs text-gray-500 mt-0.5">Trang {page}/{PAGES}</p>
        </div>

        <div className="p-4 space-y-4 flex-1">
          {/* Signature selector */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Chọn chữ ký</label>
            <div className="space-y-2">
              {sigOptions.map((sig, i) => (
                <button key={i} onClick={() => setSelectedSig(i)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border-2 transition-all ${selectedSig === i ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-xs italic font-bold text-gray-600" style={{ fontFamily: "cursive" }}>NVA</span>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-gray-800">{sig}</div>
                      {i === 0 && <div className="text-xs text-amber-600">⭐ Mặc định</div>}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Add signature button */}
          <button onClick={addSignature}
            className="w-full bg-blue-50 border-2 border-dashed border-blue-300 rounded-xl py-3 text-sm text-blue-600 font-medium hover:bg-blue-100 transition-colors flex items-center justify-center gap-2">
            <Layers className="w-4 h-4" /> Đặt chữ ký vào trang {page}
          </button>

          {/* Placed sigs list */}
          {placedSigs.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Chữ ký đã đặt ({placedSigs.length})</label>
              <div className="space-y-1.5">
                {placedSigs.map((sig, i) => (
                  <div key={sig.id} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                    <div>
                      <div className="text-xs font-medium text-gray-700">Trang {sig.page}</div>
                      <div className="text-xs text-gray-400">{sig.name}</div>
                    </div>
                    <button onClick={() => removeSig(sig.id)} className="text-red-400 hover:text-red-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          {placedSigs.length === 0 && (
            <div className="flex items-center gap-2 bg-amber-50 text-amber-700 text-xs px-3 py-2 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              Chưa có chữ ký nào được đặt
            </div>
          )}
          <button
            onClick={() => placedSigs.length > 0 && setConfirmed(true)}
            disabled={placedSigs.length === 0}
            className="w-full bg-green-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
          >
            <CheckCircle className="w-4 h-4" /> Xác nhận & Ký số
          </button>
          <button className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50">
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}
