import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, Play, RefreshCw, CheckCircle, Edit, Save, ZoomIn, ZoomOut, FileText } from "lucide-react";
import { useDocuments } from "../../context/DocumentContext";

const pdfLines = [
  "BỘ THÔNG TIN VÀ TRUYỀN THÔNG", "Số: 45/2024/CV-BTTTT", "",
  "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
  "Độc lập - Tự do - Hạnh phúc", "Hà Nội, ngày 10 tháng 6 năm 2024", "",
  "CÔNG VĂN",
  "V/v: Hướng dẫn triển khai phần mềm quản lý văn bản điện tử",
  "", "Kính gửi: Sở Thông tin và Truyền thông các tỉnh, thành phố",
  "", "Thực hiện Nghị định số 30/2020/NĐ-CP ngày 05/3/2020 của Chính phủ về công tác",
  "văn thư; Bộ Thông tin và Truyền thông hướng dẫn các đơn vị triển khai phần mềm",
  "quản lý văn bản điện tử theo các nội dung sau đây:", "",
  "I. YÊU CẦU CHUNG",
  "1. Đảm bảo tích hợp chữ ký số theo TCVN 7540-1:2005.",
  "2. Sử dụng phần mềm trong danh mục được Bộ phê duyệt.",
  "3. Đảm bảo bảo mật thông tin theo tiêu chuẩn ISO/IEC 27001.",
  "", "II. LỘ TRÌNH",
  "Giai đoạn 1 (Q3/2024): Đào tạo cán bộ",
  "Giai đoạn 2 (Q4/2024): Triển khai thử nghiệm",
];

type Field = { key: string; label: string; value: string; confidence: number };
const DEFAULT_FIELDS: Field[] = [
  { key: "so_hieu", label: "Số hiệu văn bản", value: "45/2024/CV-BTTTT", confidence: 98 },
  { key: "ngay_ban_hanh", label: "Ngày ban hành", value: "10/06/2024", confidence: 97 },
  { key: "trich_yeu", label: "Trích yếu", value: "Hướng dẫn triển khai phần mềm quản lý văn bản điện tử", confidence: 95 },
  { key: "noi_gui", label: "Nơi gửi", value: "Bộ Thông tin và Truyền thông", confidence: 99 },
  { key: "noi_nhan", label: "Nơi nhận", value: "Sở TT&TT các tỉnh, thành phố", confidence: 94 },
  { key: "do_khan", label: "Độ khẩn", value: "Thường", confidence: 92 },
  { key: "do_mat", label: "Độ mật", value: "Thường", confidence: 96 },
  { key: "loai_van_ban", label: "Loại văn bản", value: "Công văn", confidence: 98 },
];

type Stage = "idle" | "running" | "done";

export default function OCRCenter() {
  const { inbound, updateInboundStatus } = useDocuments();
  const ocrDocs = inbound.filter(doc => ["MOI_TIEP_NHAN", "CHO_NHAP_CHI_TIET", "CHO_OCR"].includes(doc.current_status));
  const [selectedDocId, setSelectedDocId] = useState(ocrDocs[0]?.id || inbound[0]?.id || "");
  const selectedDoc = inbound.find(doc => doc.id === selectedDocId) || ocrDocs[0] || inbound[0];
  const [stage, setStage] = useState<Stage>("idle");
  const [fields, setFields] = useState<Field[]>([]);
  const [editing, setEditing] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState(100);
  const [confirmed, setConfirmed] = useState(false);
  const [progress, setProgress] = useState(0);
  const selectedPdfLines = selectedDoc ? [
    selectedDoc.from.toUpperCase(), `Số: ${selectedDoc.refNo}`, "",
    "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
    "Độc lập - Tự do - Hạnh phúc", `Hà Nội, ngày ${selectedDoc.date}`, "",
    selectedDoc.type.toUpperCase(),
    `V/v: ${selectedDoc.title}`,
    "", "Kính gửi: Sở Thông tin và Truyền thông",
    "", "Văn bản được chọn từ hàng đợi tiếp nhận của văn thư đơn vị.",
    "Hệ thống OCR sẽ trích xuất số hiệu, ngày ban hành, nơi gửi, nơi nhận và trích yếu.",
    "", "I. YÊU CẦU CHUNG",
    "1. Kiểm tra chất lượng bản scan trước khi xác nhận kết quả OCR.",
    "2. Đối chiếu thông tin trước khi ghi sổ văn thư.",
  ] : pdfLines;

  const runOCR = async () => {
    if (!selectedDoc) return;
    setStage("running");
    setProgress(0);
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 150));
      setProgress(i);
    }
    setFields(DEFAULT_FIELDS.map(field => {
      if (field.key === "so_hieu") return { ...field, value: selectedDoc.refNo };
      if (field.key === "ngay_ban_hanh") return { ...field, value: selectedDoc.date };
      if (field.key === "trich_yeu") return { ...field, value: selectedDoc.title };
      if (field.key === "noi_gui") return { ...field, value: selectedDoc.from };
      if (field.key === "loai_van_ban") return { ...field, value: selectedDoc.type };
      return field;
    }));
    setStage("done");
  };

  const updateField = (key: string, value: string) => {
    setFields(prev => prev.map(f => f.key === key ? { ...f, value } : f));
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: PDF viewer */}
      <div className="flex-1 flex flex-col bg-gray-100 border-r border-gray-200 min-w-0">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Bot className="w-4 h-4 text-purple-600" /> Trung tâm OCR AI
          </div>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">{selectedDoc ? `${selectedDoc.refNo}.pdf` : "Chưa chọn văn bản"}</span>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setZoom(z => Math.max(60, z - 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomOut className="w-3.5 h-3.5" /></button>
            <span className="text-xs font-medium text-gray-600 w-10 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(150, z + 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomIn className="w-3.5 h-3.5" /></button>
          </div>
        </div>

        {/* PDF */}
        <div className="flex-1 overflow-auto flex justify-center p-6">
          <motion.div className="bg-white shadow-xl relative"
            style={{ width: `${595 * zoom / 100}px`, minHeight: `${500 * zoom / 100}px` }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="p-10" style={{ fontSize: `${zoom / 100 * 10.5}px`, lineHeight: "1.7" }}>
              {selectedPdfLines.map((line, i) => (
                <p key={i} className={i < 2 ? "font-bold" : i < 6 ? "text-center" : ""}>{line || " "}</p>
              ))}
            </div>
            {/* OCR highlight overlay when done */}
            {stage === "done" && (
              <div className="absolute top-12 left-10 right-10 border-2 border-purple-400 bg-purple-50/20 rounded pointer-events-none"
                style={{ height: "60px" }}>
                <span className="absolute -top-3 left-2 text-[10px] bg-purple-500 text-white px-1.5 py-0.5 rounded font-medium">OCR đã nhận dạng</span>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Right: OCR result panel */}
      <div className="w-80 bg-white flex flex-col overflow-hidden">
        <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-2">
          <Bot className="w-4 h-4 text-purple-600" />
          <h3 className="font-semibold text-gray-900">Kết quả OCR AI</h3>
        </div>

        <div className="border-b border-gray-100 p-4">
          <label className="text-xs font-medium text-gray-600 mb-2 block">Chọn văn bản cần OCR</label>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {(ocrDocs.length ? ocrDocs : inbound).map(doc => (
              <button key={doc.id} onClick={() => { setSelectedDocId(doc.id); setStage("idle"); setFields([]); setConfirmed(false); setProgress(0); }}
                className={`w-full text-left p-3 rounded-xl border transition-all ${selectedDoc?.id === doc.id ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-gray-300"}`}>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-gray-900">{doc.refNo}</span>
                  <span className="ml-auto text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">{doc.current_status}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{doc.title}</p>
                <p className="text-[10px] text-gray-400 mt-1">{doc.from} · {doc.date}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Run OCR */}
          {stage === "idle" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
              <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bot className="w-7 h-7 text-purple-600" />
              </div>
              <p className="text-gray-500 text-sm mb-4">Chọn văn bản trong hàng đợi rồi chạy OCR để trích xuất thông tin</p>
              <button onClick={runOCR}
                disabled={!selectedDoc}
                className="flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700 mx-auto shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                <Play className="w-4 h-4" /> Chạy OCR
              </button>
            </motion.div>
          )}

          {stage === "running" && (
            <div className="py-8">
              <motion.div className="w-14 h-14 border-4 border-purple-200 border-t-purple-600 rounded-full mx-auto mb-4"
                animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
              <p className="text-center text-sm text-gray-600 mb-3">Đang nhận dạng văn bản...</p>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div className="h-full bg-purple-500 rounded-full" animate={{ width: `${progress}%` }} />
              </div>
              <p className="text-center text-xs text-gray-400 mt-1.5">{progress}%</p>
            </div>
          )}

          {stage === "done" && !confirmed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 mb-3">
                <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
                OCR hoàn thành! Kiểm tra và chỉnh sửa nếu cần.
              </div>
              {fields.map(field => (
                <div key={field.key} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-gray-600">{field.label}</label>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${field.confidence >= 95 ? "bg-green-100 text-green-600" : field.confidence >= 85 ? "bg-amber-100 text-amber-600" : "bg-red-100 text-red-600"}`}>
                        {field.confidence}%
                      </span>
                      <button onClick={() => setEditing(e => ({ ...e, [field.key]: !e[field.key] }))}
                        className="p-1 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Edit className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  {editing[field.key] ? (
                    <input value={field.value} onChange={e => updateField(field.key, e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-blue-400 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  ) : (
                    <div className="px-2.5 py-1.5 bg-gray-50 rounded-lg text-xs text-gray-800 cursor-pointer hover:bg-blue-50/40"
                      onClick={() => setEditing(e => ({ ...e, [field.key]: true }))}>
                      {field.value}
                    </div>
                  )}
                </div>
              ))}
            </motion.div>
          )}

          {confirmed && (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
              <p className="font-semibold text-gray-900">Đã xác nhận OCR!</p>
              <p className="text-xs text-gray-500 mt-1">Thông tin đã lưu vào hệ thống</p>
              <button onClick={() => { setStage("idle"); setConfirmed(false); setFields([]); }}
                className="mt-4 text-sm text-blue-600 hover:underline flex items-center gap-1 mx-auto">
                <RefreshCw className="w-3.5 h-3.5" /> Xử lý văn bản mới
              </button>
            </motion.div>
          )}
        </div>

        {/* Actions */}
        {stage === "done" && !confirmed && (
          <div className="p-4 border-t border-gray-100 space-y-2">
            <button onClick={runOCR}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
              <RefreshCw className="w-3.5 h-3.5" /> Chạy lại OCR
            </button>
            <button onClick={() => {
              if (selectedDoc) {
                updateInboundStatus(selectedDoc.id, "DA_OCR", {
                  status: "DA_OCR",
                  actor: "AI OCR",
                  timestamp: "10/06 08:12",
                  note: "Độ chính xác 94%",
                }, {
                  ocrConfidence: 94,
                  ocrFields: Object.fromEntries(fields.map(field => [field.label, field.value])),
                });
              }
              setConfirmed(true);
            }}
              className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 shadow-sm">
              <CheckCircle className="w-4 h-4" /> Xác nhận & Ghi sổ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
