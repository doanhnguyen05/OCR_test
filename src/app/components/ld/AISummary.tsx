import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, Sparkles, FileText, ChevronDown, ChevronUp, Clock, CheckCircle, Copy, ThumbsUp, ThumbsDown } from "lucide-react";

interface DocSummary {
  id: string;
  docNo: string;
  title: string;
  from: string;
  date: string;
  summary: string;
  keyPoints: string[];
  recommendation: string;
  confidence: number;
  aiGenerated: boolean;
}

const DOCS: DocSummary[] = [
  {
    id: "1", docNo: "CV-2024/058", title: "Triển khai hệ thống chữ ký số", from: "Phòng CNTT", date: "10/06/2024",
    summary: "Đề xuất triển khai hệ thống chữ ký số USB Token tích hợp với phần mềm QLVB hiện có. Kinh phí ước tính 850 triệu đồng từ ngân sách CNTT 2024.",
    keyPoints: [
      "Tích hợp USB Token với 3 nhà cung cấp được Bộ TT&TT chứng nhận",
      "Thời gian triển khai: 3 tháng (tháng 7-9/2024)",
      "Đào tạo 45 cán bộ sử dụng chữ ký số",
      "Tiết kiệm 60% chi phí in ấn, phát hành văn bản giấy",
    ],
    recommendation: "Phê duyệt — Dự án phù hợp lộ trình chuyển đổi số quốc gia, ROI dự kiến đạt trong 18 tháng.",
    confidence: 94, aiGenerated: true,
  },
  {
    id: "2", docNo: "QĐ-2024/014", title: "Bổ nhiệm nhân sự phòng kỹ thuật", from: "Phòng Nhân sự", date: "09/06/2024",
    summary: "Quyết định bổ nhiệm Nguyễn Văn A vào vị trí Phó trưởng phòng Kỹ thuật từ 01/07/2024. Ứng viên có 8 năm kinh nghiệm, đạt tất cả tiêu chí bổ nhiệm.",
    keyPoints: [
      "Ứng viên đạt tiêu chuẩn chức danh theo Thông tư 02/2021",
      "Được Hội đồng bổ nhiệm nhất trí 100%",
      "Không có hồ sơ vi phạm kỷ luật",
    ],
    recommendation: "Phê duyệt — Hồ sơ đầy đủ, hợp lệ theo quy định.",
    confidence: 97, aiGenerated: true,
  },
  {
    id: "3", docNo: "BC-2024/022", title: "Báo cáo kết quả triển khai Q2/2024", from: "Phòng KH-TC", date: "09/06/2024",
    summary: "Kết quả Q2/2024 đạt 87% kế hoạch. Một số chỉ tiêu về chuyển đổi số chưa đạt do khó khăn ngân sách. Đề xuất điều chỉnh kế hoạch Q3.",
    keyPoints: [
      "Doanh thu dịch vụ đạt 92% kế hoạch",
      "Chi phí vận hành giảm 8% so với Q1",
      "2/5 chỉ tiêu chuyển đổi số chưa đạt (83% và 71%)",
      "Đề xuất bổ sung 200 triệu ngân sách CNTT Q3",
    ],
    recommendation: "Ghi nhận & Chỉ đạo phòng KH-TC xây dựng phương án bổ sung nguồn lực cho các chỉ tiêu chưa đạt.",
    confidence: 91, aiGenerated: true,
  },
];

export default function AISummary() {
  const [selected, setSelected] = useState<DocSummary>(DOCS[0]);
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState<string>("1");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<Record<string, "up" | "down" | null>>({});

  const regenerate = async (id: string) => {
    setGenerating(true);
    await new Promise(r => setTimeout(r, 1800));
    setGenerating(false);
  };

  const copy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar doc list */}
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <Bot className="w-4 h-4 text-purple-600" />
            <h3 className="font-semibold text-gray-900 text-sm">AI Tóm tắt văn bản</h3>
          </div>
          <p className="text-xs text-gray-400">Phân tích và tóm tắt tự động bằng AI</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {DOCS.map(doc => (
            <button key={doc.id} onClick={() => setSelected(doc)}
              className={`w-full text-left p-3 rounded-xl transition-all ${selected.id === doc.id ? "bg-purple-50 border border-purple-200" : "hover:bg-gray-50 border border-transparent"}`}>
              <div className="flex items-start justify-between mb-1">
                <span className="font-mono text-xs text-purple-600 font-semibold">{doc.docNo}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${doc.confidence >= 95 ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"}`}>{doc.confidence}%</span>
              </div>
              <p className="text-xs text-gray-800 font-medium leading-snug line-clamp-2">{doc.title}</p>
              <p className="text-[10px] text-gray-400 mt-1">{doc.from} · {doc.date}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <h2 className="font-bold text-gray-900 text-sm">{selected.title}</h2>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{selected.from} · {selected.date} · {selected.docNo}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${selected.confidence >= 95 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              Độ chính xác AI: {selected.confidence}%
            </span>
            <button onClick={() => regenerate(selected.id)}
              className="flex items-center gap-1.5 text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
              {generating ? <motion.div className="w-3 h-3 border-2 border-purple-300 border-t-purple-600 rounded-full" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }} /> : <Bot className="w-3 h-3 text-purple-600" />}
              Phân tích lại
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Summary card */}
          <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="font-semibold text-gray-800 text-sm">Tóm tắt AI</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={copy} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg ${copied ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                  {copied ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Đã sao chép" : "Sao chép"}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {generating ? (
                <div className="p-5">
                  <div className="space-y-2">
                    {[80, 65, 90, 55].map((w, i) => (
                      <motion.div key={i} className="h-3 bg-purple-100 rounded-full"
                        style={{ width: `${w}%` }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} />
                    ))}
                  </div>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-5 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tóm tắt nội dung</p>
                    <p className="text-sm text-gray-800 leading-relaxed">{selected.summary}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Điểm chính</p>
                    <ul className="space-y-1.5">
                      {selected.keyPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 bg-green-50 border border-green-100 rounded-xl">
                    <p className="text-xs font-semibold text-green-700 mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Khuyến nghị AI
                    </p>
                    <p className="text-sm text-green-800 font-medium">{selected.recommendation}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                    <p className="text-xs text-gray-400">Phân tích hữu ích không?</p>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setFeedback(f => ({ ...f, [selected.id]: "up" }))}
                        className={`p-1.5 rounded-lg transition-colors ${feedback[selected.id] === "up" ? "bg-green-100 text-green-600" : "hover:bg-gray-100 text-gray-400"}`}>
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setFeedback(f => ({ ...f, [selected.id]: "down" }))}
                        className={`p-1.5 rounded-lg transition-colors ${feedback[selected.id] === "down" ? "bg-red-100 text-red-600" : "hover:bg-gray-100 text-gray-400"}`}>
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Document metadata */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Thông tin văn bản</p>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div><p className="text-gray-400 mb-0.5">Số hiệu</p><p className="font-medium text-gray-800 font-mono">{selected.docNo}</p></div>
              <div><p className="text-gray-400 mb-0.5">Ngày ban hành</p><p className="font-medium text-gray-800">{selected.date}</p></div>
              <div><p className="text-gray-400 mb-0.5">Đơn vị trình</p><p className="font-medium text-gray-800">{selected.from}</p></div>
              <div><p className="text-gray-400 mb-0.5">Độ tin cậy AI</p>
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: `${selected.confidence}%` }} />
                  </div>
                  <span className="font-medium text-purple-600">{selected.confidence}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
