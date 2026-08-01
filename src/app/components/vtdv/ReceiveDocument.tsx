import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, FileText, Bot, CheckCircle, ArrowRight, X, Edit3, Eye } from "lucide-react";
import { useNavigate } from "react-router";
import { DocumentPaper } from "../documents/DocumentDetailPage";
import { useDocuments } from "../../context/DocumentContext";

type Step = "upload" | "ocr" | "metadata" | "confirm";

const TYPES = ["Công văn", "Quyết định", "Thông báo", "Báo cáo", "Kế hoạch", "Tờ trình"];
const PRIORITIES = ["Thường", "Quan trọng", "Khẩn", "Thượng khẩn"];
const CONFIDENTIALITIES = ["Thường", "Mật", "Tối mật", "Tuyệt mật"];
const DEPARTMENTS = ["Phòng CNTT", "Văn thư LT", "KH-TC", "Nhân sự", "Phòng Hành chính"];

const emptyForm = () => ({
  docNo: "",
  type: "Công văn",
  from: "",
  date: "",
  receivedDate: new Date().toLocaleDateString("vi-VN"),
  subject: "",
  priority: "Thường",
  confidentiality: "Thường",
  bookNo: "",
  department: "",
  note: "",
});

const MOCK_OCR_TEXT = `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc

BỘ THÔNG TIN VÀ TRUYỀN THÔNG        Số: 45/2024/CV-BTTTT

                                    Hà Nội, ngày 10 tháng 06 năm 2024

CÔNG VĂN
Về việc hướng dẫn triển khai phần mềm
quản lý văn bản điện tử

Kính gửi: Sở Thông tin và Truyền thông các tỉnh, thành phố

Căn cứ Nghị định số 30/2020/NĐ-CP ngày 05 tháng 3 năm 2020 của
Chính phủ về công tác văn thư, Bộ Thông tin và Truyền thông hướng
dẫn triển khai phần mềm quản lý văn bản điện tử như sau:

1. Về phạm vi áp dụng...
2. Về lộ trình triển khai...
3. Về các yêu cầu kỹ thuật...

                                    KT. BỘ TRƯỞNG
                                    THỨ TRƯỞNG
                                    (đã ký)
                                    Nguyễn Huy Dũng`;

export default function ReceiveDocument() {
  const navigate = useNavigate();
  const { addInbound, inbound } = useDocuments();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("upload");
  const [fileName, setFileName] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrDone, setOcrDone] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [previewTab, setPreviewTab] = useState<"preview" | "text">("preview");

  const handleFileSelect = () => {
    setFileName("45-2024-CV-BTTTT.pdf");
    setStep("ocr");
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) { setFileName(f.name); setStep("ocr"); }
  };

  const runOCR = async () => {
    setOcrRunning(true);
    setOcrProgress(0);
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(r => setTimeout(r, 80));
      setOcrProgress(i);
    }
    setOcrRunning(false);
    setOcrDone(true);
    setForm(f => ({
      ...f,
      docNo: "45/2024/CV-BTTTT",
      type: "Công văn",
      from: "Bộ Thông tin và Truyền thông",
      date: "10/06/2024",
      subject: "Hướng dẫn triển khai phần mềm quản lý văn bản điện tử",
      priority: "Thường",
      confidentiality: "Thường",
      bookNo: String(126 + inbound.filter(document => document.bookEntryNo).length),
      department: "Phòng CNTT",
    }));
  };

  const registerInbound = () => {
    if (!form.docNo.trim() || !form.subject.trim() || !form.bookNo.trim() || !form.department) {
      setError("Vui lòng nhập đủ Số hiệu, Trích yếu, Số đến cấp 1 và Phòng ban xử lý.");
      return;
    }

    const priority = form.priority.includes("Khẩn")
      ? "khan"
      : form.priority === "Quan trọng"
        ? "quan_trong"
        : "thuong";
    const confidentiality = form.confidentiality === "Mật"
      ? "mat"
      : form.confidentiality === "Tối mật"
        ? "toi_mat"
        : form.confidentiality === "Tuyệt mật"
          ? "tuyet_mat"
          : "thuong";
    const timestamp = new Date().toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    addInbound({
      id: `ib-${Date.now()}`,
      refNo: form.docNo.trim(),
      title: form.subject.trim(),
      from: form.from.trim() || "Chưa xác định",
      date: form.date || form.receivedDate,
      receivedDate: form.receivedDate,
      type: form.type,
      priority,
      confidentiality,
      current_status: "DA_CHUYEN_XU_LY",
      bookEntryNo: form.bookNo.trim(),
      assignedDept: form.department,
      ocrConfidence: 94,
      ocrFields: {
        "Số hiệu": form.docNo.trim(),
        "Ngày ban hành": form.date,
        "Cơ quan gửi": form.from.trim(),
      },
      workflow: [
        { status: "MOI_TIEP_NHAN", actor: "Văn thư đơn vị", timestamp, note: `Tiếp nhận ${fileName}` },
        { status: "DA_OCR", actor: "AI OCR", timestamp, note: "Đã đối soát metadata · Độ chính xác 94%" },
        {
          status: "DA_CHUYEN_XU_LY",
          actor: "Văn thư đơn vị",
          timestamp,
          note: `Ghi sổ cấp 1: ${form.bookNo.trim()} · Chuyển ${form.department}`,
        },
      ],
    });
    setError("");
    setDone(true);
  };

  const STEPS: { id: Step; label: string }[] = [
    { id: "upload", label: "Tải lên" },
    { id: "ocr", label: "OCR AI" },
    { id: "metadata", label: "Metadata" },
    { id: "confirm", label: "Xác nhận" },
  ];
  const stepIdx = STEPS.findIndex(s => s.id === step);

  if (done) {
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center justify-center h-full p-10">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Tiếp nhận thành công!</h2>
          <p className="text-gray-500 text-sm mb-6">Đã ghi sổ cấp 1 và chuyển Văn thư phòng ban ghi sổ cấp 2</p>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-center mb-6">
          <p className="font-mono font-bold text-blue-600 text-base">{form.docNo}</p>
          <p className="text-gray-700 mt-1">{form.subject}</p>
          <p className="text-gray-500 mt-2">Số đến: <span className="font-mono font-semibold">{form.bookNo}</span> · {form.department}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setStep("upload"); setFileName(""); setOcrDone(false); setDone(false); setOcrProgress(0); setError(""); setForm(emptyForm()); }}
            className="border border-gray-200 text-gray-600 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
            Tiếp nhận mới
          </button>
          <button onClick={() => navigate("/vtdv/documents?direction=incoming&queue=actionable")}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            Xem danh sách công văn đến
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="receive-document-page p-4 sm:p-6 max-w-[1500px] mx-auto">
      <motion.div className="mb-6 text-center max-w-2xl mx-auto" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Tiếp nhận công văn</h1>
        <p className="text-gray-500 text-sm mt-0.5">Tải lên → OCR AI → Nhập metadata → Ghi sổ</p>
      </motion.div>

      {/* Step indicator */}
      <div className="flex items-center mb-8 max-w-3xl mx-auto">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < stepIdx ? "bg-green-500 text-white" : i === stepIdx ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              {i < stepIdx ? <CheckCircle className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`ml-1.5 text-xs font-medium whitespace-nowrap ${i === stepIdx ? "text-blue-600" : i < stepIdx ? "text-green-600" : "text-gray-400"}`}>{s.label}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px mx-3 ${i < stepIdx ? "bg-green-300" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: Upload */}
        {step === "upload" && (
          <motion.div key="upload" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-2xl mx-auto">
            <div className="receive-panel bg-white border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-blue-400 transition-colors cursor-pointer"
              onDragOver={e => e.preventDefault()} onDrop={handleFileDrop} onClick={handleFileSelect}>
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Upload className="w-7 h-7 text-blue-600" />
              </div>
              <p className="font-semibold text-gray-800 mb-1">Kéo thả file hoặc click để tải lên</p>
              <p className="text-sm text-gray-400 mb-4">Hỗ trợ PDF, DOCX, JPG, PNG · Tối đa 50MB</p>
              <button className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">Chọn file</button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: OCR AI */}
        {step === "ocr" && (
          <motion.div key="ocr" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-2xl mx-auto">
            <div className="receive-panel bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-5 p-3 bg-gray-50 rounded-xl">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-800">{fileName}</p>
                  <p className="text-xs text-gray-400">PDF · 2.4 MB · Đã tải lên thành công</p>
                </div>
                <button onClick={() => { setFileName(""); setStep("upload"); }} className="ml-auto p-1 hover:bg-gray-200 rounded text-gray-400"><X className="w-4 h-4" /></button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Bot className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">OCR AI — Nhận dạng văn bản tự động</h3>
              </div>

              {!ocrRunning && !ocrDone && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Bot className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-gray-500 text-sm mb-2">AI sẽ tự động nhận dạng nội dung từ file đã tải lên</p>
                  <p className="text-xs text-gray-400 mb-5">Kết quả OCR sẽ được điền vào form metadata để bạn kiểm tra và hiệu chỉnh</p>
                  <button onClick={runOCR} className="bg-purple-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700 flex items-center gap-2 mx-auto">
                    <Bot className="w-4 h-4" /> Bắt đầu OCR
                  </button>
                </div>
              )}

              {ocrRunning && (
                <div className="py-8">
                  <motion.div className="w-12 h-12 border-4 border-purple-100 border-t-purple-600 rounded-full mx-auto mb-4"
                    animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
                  <p className="text-center text-sm text-gray-600 mb-3">Đang nhận dạng văn bản...</p>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden mx-4 mb-1.5">
                    <motion.div className="h-full bg-purple-500 rounded-full" style={{ width: `${ocrProgress}%` }} transition={{ duration: 0.1 }} />
                  </div>
                  <p className="text-center text-xs text-gray-400">{ocrProgress}% — Đang xử lý trang {Math.ceil(ocrProgress / 25)} / 4</p>
                </div>
              )}

              {ocrDone && (
                <div>
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5 text-xs text-green-700 mb-4">
                    <CheckCircle className="w-4 h-4" /> OCR hoàn thành — Đã nhận dạng nội dung. Vui lòng kiểm tra metadata.
                  </div>
                  <button onClick={() => setStep("metadata")}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
                    Kiểm tra & Nhập metadata <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* STEP 3: Metadata with side-by-side preview */}
        {step === "metadata" && (
          <motion.div key="metadata" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(420px,0.85fr)] gap-5 items-start">
              {/* Left: Document preview */}
              <div className="receive-panel bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col min-w-0 xl:h-[780px]">
                <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Eye className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold text-gray-800 text-sm shrink-0">Xem văn bản gốc</span>
                    <span className="text-xs text-gray-400 truncate">({fileName})</span>
                  </div>
                  <div className="receive-tab-bar flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 shrink-0">
                    <button onClick={() => setPreviewTab("preview")}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${previewTab === "preview" ? "bg-white shadow-sm text-gray-800" : "text-gray-500"}`}>
                      Toàn văn
                    </button>
                    <button onClick={() => setPreviewTab("text")}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${previewTab === "text" ? "bg-white shadow-sm text-gray-800" : "text-gray-500"}`}>
                      Văn bản OCR
                    </button>
                  </div>
                </div>
                <div className="receive-document-viewer flex-1 p-3 sm:p-5 overflow-auto bg-gray-100 min-h-[720px] xl:min-h-0">
                  {previewTab === "preview" ? (
                    <DocumentPaper
                      refNo={form.docNo || "45/2024/CV-BTTTT"}
                      title={form.subject || "Hướng dẫn triển khai phần mềm quản lý văn bản điện tử"}
                      issuer={form.from || "Bộ Thông tin và Truyền thông"}
                      date={form.date || "10/06/2024"}
                      type={form.type || "Công văn"}
                      summary="Hướng dẫn các cơ quan, đơn vị triển khai phần mềm quản lý văn bản điện tử, chuẩn hóa quy trình xử lý hồ sơ và bảo đảm kết nối, chia sẻ dữ liệu theo quy định."
                    />
                  ) : (
                    <div className="receive-ocr-text bg-white border border-gray-200 rounded-xl p-5 sm:p-6 font-mono text-xs text-gray-700 whitespace-pre-line leading-relaxed min-h-[680px]">
                      <div className="flex items-center gap-1.5 mb-3 pb-2 border-b border-gray-200">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-green-700 font-semibold">Độ chính xác OCR: 94%</span>
                      </div>
                      {MOCK_OCR_TEXT}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Metadata form */}
              <div className="receive-panel bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col xl:sticky xl:top-4 xl:h-[780px]">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-blue-600" />
                  <span className="font-semibold text-gray-800 text-sm">Kiểm tra & Chỉnh sửa Metadata</span>
                  <span className="ml-auto text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">AI đã điền</span>
                </div>
                <div className="receive-metadata-form flex-1 p-5 overflow-y-auto space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Số hiệu văn bản <span className="text-red-500">*</span></label>
                    <input value={form.docNo} onChange={e => setForm(f => ({ ...f, docNo: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ngày ban hành</label>
                      <input value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Loại văn bản</label>
                      <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                        {TYPES.map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Nơi gửi / Cơ quan ban hành</label>
                    <input value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Trích yếu nội dung <span className="text-red-500">*</span></label>
                    <textarea value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} rows={2}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Độ khẩn</label>
                    <div className="grid grid-cols-4 gap-2">
                      {PRIORITIES.map(p => (
                        <button key={p} type="button" onClick={() => setForm(f => ({ ...f, priority: p }))}
                          className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${form.priority === p ? "bg-blue-600 text-white border-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Độ mật</label>
                    <select value={form.confidentiality} onChange={e => setForm(f => ({ ...f, confidentiality: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                      {CONFIDENTIALITIES.map(level => <option key={level}>{level}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ghi chú</label>
                    <input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Ghi chú thêm..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                </div>
                <div className="p-4 border-t border-gray-100">
                  <button onClick={() => setStep("confirm")}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
                    Xác nhận metadata <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 4: Confirm */}
        {step === "confirm" && (
          <motion.div key="confirm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-2xl mx-auto">
            <div className="receive-panel bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Xác nhận & Ghi sổ tiếp nhận</h3>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 space-y-2">
                {[
                  ["Số hiệu văn bản", form.docNo || "—"],
                  ["Ngày ban hành", form.date || "—"],
                  ["Loại văn bản", form.type],
                  ["Nơi gửi", form.from || "—"],
                  ["Độ khẩn", form.priority],
                  ["Độ mật", form.confidentiality],
                  ["Trích yếu", form.subject || "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs">
                    <span className="text-blue-600 font-medium">{k}</span>
                    <span className="text-blue-900 font-semibold text-right max-w-[60%]">{v}</span>
                  </div>
                ))}
              </div>
              {form.note && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-4 text-xs text-gray-600">
                  <span className="font-medium text-gray-700">Ghi chú: </span>{form.note}
                </div>
              )}
              <div className="border border-green-200 bg-green-50/60 rounded-xl p-4 mb-4">
                <p className="text-xs font-bold text-green-800 mb-3">Ghi sổ cấp 1 & chuyển phòng ban</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Số đến / Số sổ cấp 1 <span className="text-red-500">*</span></label>
                    <input value={form.bookNo} onChange={event => setForm(current => ({ ...current, bookNo: event.target.value }))}
                      className="w-full border border-green-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/20" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ngày đến</label>
                    <input value={form.receivedDate} onChange={event => setForm(current => ({ ...current, receivedDate: event.target.value }))}
                      className="w-full border border-green-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Phòng ban xử lý <span className="text-red-500">*</span></label>
                    <select value={form.department} onChange={event => setForm(current => ({ ...current, department: event.target.value }))}
                      className="w-full border border-green-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                      <option value="">— Chọn phòng ban —</option>
                      {DEPARTMENTS.map(department => <option key={department}>{department}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 text-xs mb-4">
                  {error}
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setStep("metadata")}
                  className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
                  Quay lại
                </button>
                <button onClick={registerInbound}
                  className="flex-1 bg-green-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Ghi sổ cấp 1 & Chuyển phòng
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
