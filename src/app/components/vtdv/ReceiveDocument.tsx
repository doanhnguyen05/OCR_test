import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, FileText, Bot, CheckCircle, ArrowRight, X } from "lucide-react";
import { useNavigate } from "react-router";

type Step = "upload" | "metadata" | "ocr" | "confirm";

const TYPES = ["Công văn", "Quyết định", "Thông báo", "Báo cáo", "Kế hoạch", "Tờ trình"];
const PRIORITIES = ["Thường", "Quan trọng", "Khẩn", "Thượng khẩn"];

export default function ReceiveDocument() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("upload");
  const [fileName, setFileName] = useState("");
  const [form, setForm] = useState({
    docNo: "", type: "Công văn", from: "", date: "10/06/2024",
    subject: "", priority: "Thường", note: "",
  });
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrDone, setOcrDone] = useState(false);
  const [done, setDone] = useState(false);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) { setFileName(f.name); setStep("metadata"); }
  };

  const handleFileSelect = () => {
    setFileName("45-2024-CV-BTTTT.pdf");
    setStep("metadata");
  };

  const runOCR = async () => {
    setOcrRunning(true);
    setOcrProgress(0);
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 120));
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
    }));
  };

  const confirm = () => setDone(true);

  const STEPS: { id: Step; label: string }[] = [
    { id: "upload", label: "1. Tải lên" },
    { id: "metadata", label: "2. Metadata" },
    { id: "ocr", label: "3. OCR AI" },
    { id: "confirm", label: "4. Xác nhận" },
  ];

  const stepIdx = STEPS.findIndex(s => s.id === step);

  if (done) {
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Tiếp nhận thành công!</h2>
        <p className="text-gray-500 text-sm mb-6">Công văn đã được ghi vào sổ và sẵn sàng xử lý</p>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-center mb-6">
          <p className="font-mono font-bold text-blue-600 text-base">{form.docNo}</p>
          <p className="text-gray-700 mt-1">{form.subject}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setStep("upload"); setFileName(""); setOcrDone(false); setDone(false); setForm({ docNo: "", type: "Công văn", from: "", date: "10/06/2024", subject: "", priority: "Thường", note: "" }); }}
            className="border border-gray-200 text-gray-600 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
            Tiếp nhận mới
          </button>
          <button onClick={() => navigate("/vtdv/incoming")}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
            Xem danh sách công văn đến
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Tiếp nhận công văn</h1>
        <p className="text-gray-500 text-sm mt-0.5">Tải lên → OCR AI → Nhập metadata → Ghi sổ</p>
      </motion.div>

      {/* Step indicator */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < stepIdx ? "bg-green-500 text-white" : i === stepIdx ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              {i < stepIdx ? <CheckCircle className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`ml-1.5 text-xs font-medium ${i === stepIdx ? "text-blue-600" : "text-gray-400"}`}>{s.label.split(". ")[1]}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px mx-3 ${i < stepIdx ? "bg-green-300" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "upload" && (
          <motion.div key="upload" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-blue-400 transition-colors cursor-pointer"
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

        {step === "metadata" && (
          <motion.div key="metadata" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-5 p-3 bg-gray-50 rounded-xl">
              <FileText className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-800">{fileName}</p>
                <p className="text-xs text-gray-400">PDF · 2.4 MB</p>
              </div>
              <button onClick={() => { setFileName(""); setStep("upload"); }} className="ml-auto p-1 hover:bg-gray-200 rounded text-gray-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              {[["Số hiệu văn bản", "docNo"], ["Ngày ban hành", "date"]].map(([label, key]) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">{label}</label>
                  <input value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Loại văn bản</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Độ khẩn</label>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Nơi gửi</label>
                <input value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} placeholder="Cơ quan / Đơn vị gửi..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Trích yếu nội dung</label>
                <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Nhập trích yếu..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep("ocr")}
                className="flex-1 flex items-center justify-center gap-2 bg-purple-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700">
                <Bot className="w-4 h-4" /> Tiếp tục với OCR AI
              </button>
              <button onClick={() => setStep("confirm")}
                className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
                Bỏ qua OCR <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === "ocr" && (
          <motion.div key="ocr" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Bot className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">OCR AI — Nhận dạng tự động</h3>
            </div>
            {!ocrRunning && !ocrDone && (
              <div className="text-center py-8">
                <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Bot className="w-7 h-7 text-purple-600" />
                </div>
                <p className="text-gray-500 text-sm mb-4">AI sẽ tự động nhận dạng và điền thông tin từ file PDF</p>
                <button onClick={runOCR} className="bg-purple-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-700">Chạy OCR</button>
              </div>
            )}
            {ocrRunning && (
              <div className="py-8">
                <motion.div className="w-12 h-12 border-4 border-purple-100 border-t-purple-600 rounded-full mx-auto mb-4"
                  animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
                <p className="text-center text-sm text-gray-600 mb-3">Đang nhận dạng...</p>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden mx-4">
                  <motion.div className="h-full bg-purple-500 rounded-full" animate={{ width: `${ocrProgress}%` }} />
                </div>
                <p className="text-center text-xs text-gray-400 mt-1.5">{ocrProgress}%</p>
              </div>
            )}
            {ocrDone && (
              <div>
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 mb-4">
                  <CheckCircle className="w-3.5 h-3.5" /> OCR hoàn thành! Đã tự động điền thông tin.
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {Object.entries({ "Số hiệu": form.docNo, "Ngày": form.date, "Nơi gửi": form.from, "Loại VB": form.type, "Trích yếu": form.subject, "Độ khẩn": form.priority }).map(([k, v]) => (
                    <div key={k} className={k === "Trích yếu" ? "col-span-2" : ""}>
                      <p className="text-xs text-gray-400 mb-0.5">{k}</p>
                      <p className="text-xs font-medium text-gray-800 bg-gray-50 px-2 py-1.5 rounded">{v}</p>
                    </div>
                  ))}
                </div>
                <button onClick={() => setStep("confirm")}
                  className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
                  Xác nhận thông tin <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {step === "confirm" && (
          <motion.div key="confirm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Xác nhận & Ghi sổ</h3>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 space-y-2">
              {[["Số hiệu văn bản", form.docNo || "—"], ["Ngày ban hành", form.date], ["Loại văn bản", form.type], ["Nơi gửi", form.from || "—"], ["Độ khẩn", form.priority], ["Trích yếu", form.subject || "—"]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs">
                  <span className="text-blue-600 font-medium">{k}</span>
                  <span className="text-blue-900 font-semibold">{v}</span>
                </div>
              ))}
            </div>
            <div className="mb-4">
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Ghi chú thêm</label>
              <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={2} placeholder="Ghi chú nếu cần..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <button onClick={confirm}
              className="w-full bg-green-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" /> Xác nhận & Ghi sổ tiếp nhận
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
