import { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, MessageSquare, CheckCircle, Clock, User, FileText, Bot, X, Send } from "lucide-react";

const docLines = [
  "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
  "Độc lập - Tự do - Hạnh phúc",
  "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
  "", "SỐ: ĐT-2024/152", "",
  "Hà Nội, ngày 10 tháng 06 năm 2024",
  "", "CÔNG VĂN", "",
  "Về việc: Hướng dẫn triển khai phần mềm quản lý văn bản điện tử",
  "", "Kính gửi: Giám đốc Sở Thông tin và Truyền thông",
  "", "Bộ Thông tin và Truyền thông hướng dẫn các Sở Thông tin và Truyền thông",
  "triển khai phần mềm quản lý văn bản điện tử theo các nội dung sau:",
  "", "1. YÊU CẦU CHUNG",
  "", "1.1. Đảm bảo tuân thủ Nghị định 30/2020/NĐ-CP về công tác văn thư.",
  "1.2. Tích hợp chữ ký số theo quy định của Bộ Thông tin và Truyền thông.",
  "1.3. Sử dụng phần mềm được Bộ phê duyệt trong danh mục chính thức.",
  "", "2. LỘ TRÌNH TRIỂN KHAI",
  "", "- Giai đoạn 1 (Q3/2024): Đào tạo cán bộ và cài đặt hệ thống.",
  "- Giai đoạn 2 (Q4/2024): Triển khai chính thức và vận hành thử nghiệm.",
  "- Giai đoạn 3 (Q1/2025): Đưa vào sử dụng chính thức toàn đơn vị.",
  "", "3. ĐÀO TẠO VÀ HỖ TRỢ",
  "", "Bộ sẽ tổ chức các khóa đào tạo trực tiếp và trực tuyến cho cán bộ.",
  "",
];

const history = [
  { actor: "Hệ thống OCR AI", role: "Tự động", date: "10/06/2024 08:00", action: "Trích xuất thông tin", note: "Đã xử lý OCR thành công" },
  { actor: "Trần Thị B", role: "Văn thư đơn vị", date: "10/06/2024 09:15", action: "Tiếp nhận", note: "Đã kiểm tra và đăng ký vào hệ thống" },
  { actor: "Nguyễn Văn A", role: "Lãnh đạo", date: "10/06/2024 10:00", action: "Chờ xử lý", note: "Đang xem xét nội dung" },
];

const aiSuggestions = [
  { label: "Tóm tắt", result: "Công văn hướng dẫn triển khai PMVB điện tử theo 3 giai đoạn. Yêu cầu tuân thủ NĐ30/2020 và tích hợp chữ ký số." },
  { label: "Đề xuất xử lý", result: "Chuyển Phòng CNTT để triển khai. Ưu tiên: Cao. Deadline: 30/06/2024." },
  { label: "Người phụ trách", result: "Trưởng phòng CNTT - Lê Văn C" },
];

export default function DocumentReview() {
  const navigate = useNavigate();
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [showAI, setShowAI] = useState(false);
  const [selectedAI, setSelectedAI] = useState<typeof aiSuggestions[0] | null>(null);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState(["Văn bản quan trọng, cần xử lý sớm."]);
  const PAGES = 3;

  const handleAddComment = () => {
    if (!comment.trim()) return;
    setComments(prev => [...prev, comment]);
    setComment("");
  };

  return (
    <div className="flex h-full">
      {/* PDF Viewer */}
      <div className="flex-1 flex flex-col bg-gray-100 border-r border-gray-200 overflow-hidden">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm">
            <ChevronLeft className="w-4 h-4" /> Quay lại
          </button>
          <div className="w-px h-5 bg-gray-200" />
          <span className="text-sm font-medium text-gray-700">ĐT-2024/152.pdf</span>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomOut className="w-3.5 h-3.5" /></button>
            <span className="text-xs font-medium text-gray-600 w-12 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomIn className="w-3.5 h-3.5" /></button>
          </div>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Download className="w-3.5 h-3.5" /></button>
          <button onClick={() => setShowAI(!showAI)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${showAI ? "bg-purple-100 text-purple-700" : "text-gray-500 hover:bg-gray-100"}`}>
            <Bot className="w-3.5 h-3.5" /> AI Trợ lý
          </button>
          <button onClick={() => navigate("/signature/placement")}
            className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700">
            <CheckCircle className="w-3.5 h-3.5" /> Ký số văn bản
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto flex justify-center p-6 relative">
          <motion.div className="bg-white shadow-xl" style={{ width: `${595 * zoom / 100}px`, minHeight: `${842 * zoom / 100}px` }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="p-12 pt-10" style={{ fontSize: `${zoom / 100 * 11}px`, lineHeight: "1.8" }}>
              {docLines.map((line, i) => (
                <p key={i} className={i < 4 ? "text-center mb-1 font-bold" : "mb-0.5"}>{line || " "}</p>
              ))}
            </div>
          </motion.div>

          {/* AI Panel */}
          {showAI && (
            <motion.div className="absolute right-4 top-4 w-72 bg-white rounded-xl shadow-xl border border-gray-200 z-10"
              initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-3 rounded-t-xl flex items-center gap-2">
                <Bot className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-medium">AI Trợ lý</span>
                <button onClick={() => setShowAI(false)} className="ml-auto text-white/70 hover:text-white"><X className="w-3.5 h-3.5" /></button>
              </div>
              <div className="p-3 space-y-2">
                {aiSuggestions.map((s, i) => (
                  <button key={i} onClick={() => setSelectedAI(selectedAI?.label === s.label ? null : s)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs border transition-all ${selectedAI?.label === s.label ? "border-purple-300 bg-purple-50 text-purple-700" : "border-gray-200 text-gray-700 hover:border-purple-200 hover:bg-purple-50/50"}`}>
                    <div className="font-medium mb-0.5">{s.label}</div>
                    {selectedAI?.label === s.label && <div className="text-purple-600">{s.result}</div>}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Page nav */}
        <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm text-gray-600">Trang {page} / {PAGES}</span>
          <button onClick={() => setPage(p => Math.min(PAGES, p + 1))} disabled={page === PAGES} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-72 bg-white flex flex-col overflow-y-auto">
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Thông tin văn bản</h3>
        </div>
        <div className="flex-1 p-4 space-y-5 overflow-y-auto">
          {/* Metadata */}
          <div className="space-y-2 text-sm">
            {[
              ["Số hiệu", "ĐT-2024/152"], ["Loại", "Công văn"],
              ["Từ", "Bộ TT&TT"], ["Ngày", "10/06/2024"],
              ["Ưu tiên", "Thường"], ["Mức bảo mật", "Thường"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500">{k}</span>
                <span className="text-gray-800 font-medium">{v}</span>
              </div>
            ))}
          </div>

          {/* History */}
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Lịch sử xử lý</h4>
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={i} className="flex gap-2.5">
                  <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium text-gray-800">{h.actor}</div>
                    <div className="text-xs text-gray-400">{h.action} · {h.date}</div>
                    {h.note && <div className="text-xs text-gray-500 mt-0.5 bg-gray-50 px-2 py-1 rounded">{h.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Ghi chú ({comments.length})</h4>
            <div className="space-y-2 mb-3">
              {comments.map((c, i) => (
                <div key={i} className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-700 flex items-start gap-2">
                  <MessageSquare className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
                  {c}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={comment} onChange={e => setComment(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAddComment()}
                placeholder="Thêm ghi chú..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
              <button onClick={handleAddComment} className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
