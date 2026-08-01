import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  FileUp,
  Paperclip,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useDocuments } from "../../context/DocumentContext";
import type { DocumentAttachment, OutboundStatus } from "../../context/DocumentContext";
import { useRole } from "../../context/RoleContext";

type DraftEntryMode = "form" | "upload";

interface Draft {
  id: string;
  docNo: string;
  title: string;
  type: string;
  to: string;
  content: string;
  note: string;
  status: "DU_THAO" | "CHO_DUYET_PHONG" | "CHO_DUYET_DON_VI" | "DA_DUYET" | "TRA_LAI" | "DA_PHAT_HANH";
  date: string;
  version: number;
  feedback?: string;
  testLabel?: string;
  attachment?: DocumentAttachment;
  creationMode?: DraftEntryMode;
}

const MAX_DRAFT_FILE_SIZE = 20 * 1024 * 1024;
const DRAFT_FILE_ACCEPT = ".doc,.docx,.pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf";
const SUPPORTED_FILE_TYPES = {
  doc: ["application/msword"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  pdf: ["application/pdf"],
} as const;

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB`;
}

function fileExtension(fileName: string): DocumentAttachment["extension"] | null {
  const extension = fileName.split(".").pop()?.toLowerCase();
  return extension === "doc" || extension === "docx" || extension === "pdf" ? extension : null;
}

function validateDraftFile(file: File) {
  const extension = fileExtension(file.name);
  if (!extension) return "Định dạng không được hỗ trợ. Vui lòng chọn tệp DOC, DOCX hoặc PDF.";
  const allowedMimeTypes: readonly string[] = SUPPORTED_FILE_TYPES[extension];
  if (file.type && !allowedMimeTypes.includes(file.type)) {
    return "Loại tệp không khớp với phần mở rộng. Vui lòng kiểm tra lại tệp trước khi tải lên.";
  }
  if (file.size === 0) return "Tệp đang trống. Vui lòng chọn tệp có nội dung.";
  if (file.size > MAX_DRAFT_FILE_SIZE) return "Tệp vượt quá dung lượng tối đa 20 MB.";
  return "";
}

function titleFromFileName(fileName: string) {
  const baseName = fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return baseName ? `${baseName.charAt(0).toLocaleUpperCase("vi-VN")}${baseName.slice(1)}` : "";
}

function inferDocumentType(fileName: string) {
  const normalized = titleFromFileName(fileName)
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
  if (normalized.includes("quyet dinh")) return "Quyết định";
  if (normalized.includes("thong bao")) return "Thông báo";
  if (normalized.includes("bao cao")) return "Báo cáo";
  if (normalized.includes("ke hoach")) return "Kế hoạch";
  if (normalized.includes("to trinh")) return "Tờ trình";
  return "Công văn";
}

const INIT_DRAFTS: Draft[] = [
  {
    id: "D003",
    docNo: "DT-2026/001",
    title: "Về việc hướng dẫn chuẩn hóa dữ liệu dùng chung năm 2026",
    type: "Công văn",
    to: "Các phòng ban trực thuộc",
    date: "30/07/2026",
    content: "Thực hiện kế hoạch chuyển đổi số năm 2026, Phòng CNTT đề nghị các phòng ban rà soát và chuẩn hóa danh mục dữ liệu thuộc phạm vi quản lý.\n\n1. Kiểm tra tên trường dữ liệu, định dạng, đơn vị tính và tần suất cập nhật.\n2. Loại bỏ dữ liệu trùng lặp; bổ sung thông tin còn thiếu theo biểu mẫu đính kèm.\n3. Gửi kết quả rà soát về Phòng CNTT trước ngày 15/08/2026 để tổng hợp.\n\nTrong quá trình thực hiện, đề nghị liên hệ đầu mối Phòng CNTT để được hỗ trợ.",
    note: "",
    status: "DU_THAO",
    version: 1,
    testLabel: "Kịch bản test ký số",
    creationMode: "upload",
    attachment: {
      id: "ATT-D003",
      name: "Huong-dan-chuan-hoa-du-lieu-2026.docx",
      size: 184320,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      extension: "docx",
      uploadedAt: "30/07/2026 09:12",
    },
  },
  {
    id: "D001", docNo: "DT-2024/007", title: "Đề xuất phương án triển khai chữ ký số", type: "Công văn",
    to: "Trưởng phòng CNTT", date: "10/06/2024",
    content: "Kính gửi Trưởng phòng CNTT,\n\nCăn cứ vào công văn số 45/2024/CV-BTTTT của Bộ TT&TT về việc triển khai chữ ký số, tôi xin đề xuất phương án triển khai như sau:\n\n1. Lựa chọn nhà cung cấp CA đã được Bộ TT&TT công nhận\n2. Dự trù kinh phí: 850 triệu đồng\n3. Lộ trình: 3 tháng (7-9/2024)\n\nKính trình Trưởng phòng xem xét và phê duyệt.",
    note: "", status: "DU_THAO", version: 1,
  },
  {
    id: "D002", docNo: "DT-2024/008", title: "Báo cáo tổng kết Q2 phòng CNTT", type: "Báo cáo",
    to: "Lãnh đạo đơn vị", date: "09/06/2024",
    content: "BÁO CÁO TỔNG KẾT HOẠT ĐỘNG Q2/2024\nPhòng Công nghệ thông tin\n\n1. Kết quả đạt được\n- Triển khai thành công 3/5 hệ thống CNTT theo kế hoạch\n- Đào tạo 45 cán bộ sử dụng phần mềm mới\n\n2. Tồn tại, hạn chế\n- Chưa hoàn thành 2 hệ thống do khó khăn ngân sách\n\n3. Kế hoạch Q3...",
    note: "Chú ý bổ sung số liệu cụ thể cho phần 2", status: "CHO_DUYET_PHONG", version: 2,
    feedback: "Bổ sung thêm số liệu chi tiết phần kết quả. Revise lại format theo mẫu BM-BC-01.",
  },
  {
    id: "D004", docNo: "DT-2026/014", title: "Kế hoạch kiểm tra an toàn thông tin quý III năm 2026", type: "Kế hoạch",
    to: "Lãnh đạo đơn vị", date: "29/07/2026",
    content: "Phòng CNTT xây dựng kế hoạch kiểm tra an toàn thông tin quý III năm 2026, tập trung vào tài khoản đặc quyền, sao lưu dữ liệu và phương án ứng cứu sự cố.",
    note: "Đã tiếp thu ý kiến Trưởng phòng", status: "CHO_DUYET_DON_VI", version: 2,
  },
  {
    id: "D005", docNo: "DT-2026/013", title: "Tờ trình bổ sung thiết bị lưu trữ phục vụ sao lưu dữ liệu", type: "Tờ trình",
    to: "Trưởng phòng CNTT", date: "28/07/2026",
    content: "Kính trình Trưởng phòng xem xét nhu cầu bổ sung thiết bị lưu trữ phục vụ sao lưu dữ liệu tập trung và bảo đảm khả năng khôi phục sau sự cố.",
    note: "Chờ cập nhật báo giá", status: "TRA_LAI", version: 2,
    feedback: "Bổ sung bảng báo giá của tối thiểu ba nhà cung cấp và làm rõ nguồn kinh phí.",
  },
  {
    id: "D006", docNo: "78/BC-CNTT", title: "Báo cáo tình hình thực hiện nhiệm vụ tháng 7 năm 2026", type: "Báo cáo",
    to: "Ban Giám đốc", date: "24/07/2026",
    content: "Báo cáo tiến độ các nhiệm vụ tháng 7, kết quả đã hoàn thành và danh sách công việc chuyển tiếp sang tháng 8 năm 2026.",
    note: "Đã hoàn tất phát hành", status: "DA_PHAT_HANH", version: 3,
  },
];

const TYPES = ["Công văn", "Quyết định", "Thông báo", "Báo cáo", "Kế hoạch", "Tờ trình"];

const statusConf: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  DU_THAO: { label: "Bản nháp", cls: "bg-gray-100 text-gray-600", icon: <Edit3 className="w-3 h-3" /> },
  CHO_DUYET_PHONG: { label: "Chờ duyệt TP", cls: "bg-amber-100 text-amber-700", icon: <Clock className="w-3 h-3" /> },
  CHO_DUYET_DON_VI: { label: "Chờ duyệt LD", cls: "bg-blue-100 text-blue-700", icon: <Clock className="w-3 h-3" /> },
  DA_DUYET: { label: "Đã phê duyệt", cls: "bg-green-100 text-green-700", icon: <CheckCircle className="w-3 h-3" /> },
  TRA_LAI: { label: "Trả lại", cls: "bg-red-100 text-red-700", icon: <RotateCcw className="w-3 h-3" /> },
  DA_PHAT_HANH: { label: "Đã phát hành", cls: "bg-indigo-100 text-indigo-700", icon: <Send className="w-3 h-3" /> },
};

function DraftEditor({ draft, onSave, onClose, isNew, entryMode }: {
  draft: Draft;
  onSave: (d: Draft) => void;
  onClose: () => void;
  isNew: boolean;
  entryMode: DraftEntryMode;
}) {
  const [form, setForm] = useState(draft);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [validationError, setValidationError] = useState("");
  const [attachmentError, setAttachmentError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectFile = (file?: File) => {
    if (!file) return;
    const error = validateDraftFile(file);
    if (error) {
      setAttachmentError(error);
      return;
    }

    const extension = fileExtension(file.name)!;
    const attachment: DocumentAttachment = {
      id: `ATT-${Date.now()}`,
      name: file.name,
      size: file.size,
      mimeType: file.type || SUPPORTED_FILE_TYPES[extension][0],
      extension,
      uploadedAt: new Date().toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setForm(current => {
      const mayPrefillFromFile = !current.attachment && !current.title.trim();
      return {
        ...current,
        attachment,
        title: mayPrefillFromFile ? titleFromFileName(file.name) : current.title,
        type: mayPrefillFromFile ? inferDocumentType(file.name) : current.type,
      };
    });
    setAttachmentError("");
    setValidationError("");
  };

  const removeAttachment = () => {
    setForm(current => ({ ...current, attachment: undefined }));
    setAttachmentError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const ensureUploadEntryHasFile = () => {
    if (entryMode === "upload" && !form.attachment) {
      setAttachmentError("Vui lòng tải lên tệp văn bản trước khi tiếp tục theo luồng này.");
      setActiveTab("edit");
      return false;
    }
    return true;
  };

  const saveAsDraft = () => {
    if (!ensureUploadEntryHasFile()) return;
    onSave({ ...form, status: "DU_THAO", version: form.version });
  };

  const submitForReview = () => {
    if (!ensureUploadEntryHasFile()) return;
    if (!form.title.trim() || !form.to.trim() || !form.content.trim()) {
      setValidationError("Vui lòng nhập đầy đủ tiêu đề, nơi nhận và nội dung trước khi trình duyệt.");
      setActiveTab("edit");
      return;
    }
    onSave({ ...form, status: "CHO_DUYET_PHONG", version: form.version + (form.feedback ? 1 : 0) });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="draft-editor-title">
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 id="draft-editor-title" className="font-semibold text-gray-900">
                {isNew ? (entryMode === "upload" ? "Tạo dự thảo từ tệp" : "Soạn văn bản mới") : `Chỉnh sửa — ${draft.docNo}`}
              </h3>
              <p className="text-xs text-gray-400">Version {form.version}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
              <button type="button" onClick={() => setActiveTab("edit")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${activeTab === "edit" ? "bg-white shadow-sm text-gray-800" : "text-gray-500"}`}>
                <Edit3 className="w-3 h-3 inline mr-1" />Soạn thảo
              </button>
              <button type="button" onClick={() => setActiveTab("preview")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${activeTab === "preview" ? "bg-white shadow-sm text-gray-800" : "text-gray-500"}`}>
                <Eye className="w-3 h-3 inline mr-1" />Xem trước
              </button>
            </div>
            <button type="button" onClick={onClose} aria-label="Đóng cửa sổ soạn thảo" className="rounded-lg p-1.5 hover:bg-gray-100">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "edit" ? (
            <div className="p-6 space-y-4">
              {form.feedback && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2">
                  <RotateCcw className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-amber-700">Nhận xét từ Trưởng phòng:</p>
                    <p className="text-xs text-amber-800 mt-0.5">{form.feedback}</p>
                  </div>
                </div>
              )}

              <section aria-labelledby="draft-attachment-heading">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <label id="draft-attachment-heading" className="text-xs font-semibold text-gray-700">
                    Tệp dự thảo {entryMode === "upload" ? <span className="text-red-500">*</span> : <span className="font-normal text-gray-400">(không bắt buộc)</span>}
                  </label>
                  <span className="text-[11px] text-gray-400">DOC, DOCX, PDF · Tối đa 20 MB</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={DRAFT_FILE_ACCEPT}
                  className="sr-only"
                  aria-label="Chọn tệp dự thảo DOC, DOCX hoặc PDF"
                  onChange={event => {
                    selectFile(event.currentTarget.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                />

                {form.attachment ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                        <FileCheck2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">{form.attachment.name}</p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {form.attachment.extension.toUpperCase()} · {formatFileSize(form.attachment.size)} · Đã tải lên {form.attachment.uploadedAt}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <button type="button" onClick={() => fileInputRef.current?.click()}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50">
                        Thay tệp
                      </button>
                      <button type="button" onClick={removeAttachment} aria-label={`Xóa tệp ${form.attachment.name}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" /> Xóa
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={event => { event.preventDefault(); setIsDragging(true); }}
                    onDragOver={event => { event.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={event => {
                      event.preventDefault();
                      setIsDragging(false);
                      if (event.dataTransfer.files.length > 1) {
                        setAttachmentError("Mỗi dự thảo chỉ nhận một tệp gốc. Vui lòng chọn một tệp.");
                        return;
                      }
                      selectFile(event.dataTransfer.files[0]);
                    }}
                    className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                      isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50"
                    }`}
                  >
                    <UploadCloud className={`mb-2 h-7 w-7 ${isDragging ? "text-blue-600" : "text-gray-400"}`} />
                    <span className="text-sm font-semibold text-gray-700">Kéo thả tệp vào đây hoặc bấm để chọn</span>
                    <span className="mt-1 text-xs text-gray-400">Tên tệp sẽ được dùng để gợi ý tiêu đề và loại văn bản; bạn vẫn có thể chỉnh sửa.</span>
                  </button>
                )}

                {attachmentError && (
                  <div role="alert" className="mt-2 flex items-start gap-1.5 text-xs text-red-600">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{attachmentError}</span>
                  </div>
                )}
              </section>

              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Tiêu đề văn bản <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Loại văn bản</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ngày soạn</label>
                  <input value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Kính gửi</label>
                  <input value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Nội dung văn bản <span className="text-red-500">*</span></label>
                <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={12}
                  placeholder={form.attachment ? "Tóm tắt hoặc nhập nội dung chính của văn bản trong tệp đính kèm..." : "Nhập nội dung văn bản..."}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono leading-relaxed" />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Ghi chú / Lý do chỉnh sửa</label>
                <input value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>

              {validationError && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-xs text-red-700">
                  {validationError}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 bg-gray-50 min-h-full">
              <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-8 max-w-2xl mx-auto">
                <div className="text-center mb-6 space-y-1">
                  <p className="text-xs font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="text-xs">Độc lập - Tự do - Hạnh phúc</p>
                  <div className="w-24 h-px bg-gray-400 mx-auto mt-1" />
                </div>
                <div className="flex justify-between text-xs mb-4">
                  <div>
                    <p className="font-bold">SỞ TT&TT — PHÒNG CNTT</p>
                    <p className="text-gray-500">Số: {form.docNo}</p>
                  </div>
                  <div className="text-right text-gray-500">
                    <p>Ngày {form.date}</p>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <p className="font-bold text-sm">{form.type.toUpperCase()}</p>
                  <p className="text-xs font-medium mt-0.5">{form.title}</p>
                </div>
                <p className="text-xs text-gray-600 mb-3">Kính gửi: {form.to}</p>
                <p className="text-xs text-gray-700 whitespace-pre-line leading-relaxed">{form.content}</p>
                {form.attachment && (
                  <div className="mt-6 flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-left">
                    <Paperclip className="h-4 w-4 shrink-0 text-blue-600" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-gray-800">{form.attachment.name}</p>
                      <p className="mt-0.5 text-[11px] text-gray-400">
                        Tệp dự thảo gốc · {form.attachment.extension.toUpperCase()} · {formatFileSize(form.attachment.size)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button type="button" onClick={onClose} className="border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">Hủy</button>
          <button type="button" onClick={saveAsDraft}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">
            <Save className="w-3.5 h-3.5" /> Lưu nháp
          </button>
          <button type="button" onClick={submitForReview}
            className="ml-auto flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700">
            <Send className="w-3.5 h-3.5" /> Trình duyệt Trưởng phòng
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const newDraft = (creationMode: DraftEntryMode): Draft => ({
  id: Date.now().toString(), docNo: `DT-2026/${String(Math.floor(Math.random() * 900) + 100)}`,
  title: "", type: "Công văn", to: "", content: "", note: "", status: "DU_THAO",
  date: new Date().toLocaleDateString("vi-VN"), version: 1, creationMode,
});

export default function CVDraftDoc() {
  const { addOutbound, outbound, updateOutboundStatus } = useDocuments();
  const { user } = useRole();
  const [drafts, setDrafts] = useState<Draft[]>(INIT_DRAFTS);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [entryMode, setEntryMode] = useState<DraftEntryMode>("form");

  const openNewDraft = (mode: DraftEntryMode) => {
    setEntryMode(mode);
    setEditing(newDraft(mode));
    setIsNew(true);
  };

  const saveDraft = (d: Draft) => {
    setDrafts(prev => prev.find(x => x.id === d.id) ? prev.map(x => x.id === d.id ? d : x) : [d, ...prev]);
    const contextId = `cv-${d.id}`;
    const contextStatus: OutboundStatus =
      d.status === "CHO_DUYET_PHONG"
        ? "CHO_DUYET_PHONG"
        : d.status === "CHO_DUYET_DON_VI"
          ? "CHO_DUYET_DON_VI"
          : d.status === "DA_PHAT_HANH"
            ? "DA_PHAT_HANH"
            : "DU_THAO";
    const timestamp = new Date().toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const existing = outbound.find(document => document.id === contextId);
    if (existing) {
      updateOutboundStatus(
        contextId,
        contextStatus,
        {
          status: contextStatus,
          actor: user?.name || "Chuyên viên",
          timestamp,
          note: contextStatus === "CHO_DUYET_PHONG" ? "Trình Trưởng phòng duyệt" : "Cập nhật bản dự thảo",
        },
        {
          refNo: d.docNo,
          title: d.title,
          type: d.type,
          recipient: d.to,
          summary: d.content.slice(0, 240),
          attachments: d.attachment ? [d.attachment] : [],
          content: d.content,
          draftVersion: d.version,
          date: d.date,
          draftingDept: user?.dept,
        },
      );
    } else {
      addOutbound({
        id: contextId,
        refNo: d.docNo,
        title: d.title,
        author: user?.name || "Chuyên viên",
        date: d.date,
        type: d.type,
        recipient: d.to,
        summary: d.content.slice(0, 240),
        attachments: d.attachment ? [d.attachment] : undefined,
        content: d.content,
        draftVersion: d.version,
        draftingDept: user?.dept,
        priority: "thuong",
        confidentiality: "thuong",
        current_status: contextStatus,
        workflow: [{
          status: contextStatus,
          actor: user?.name || "Chuyên viên",
          timestamp,
          note: contextStatus === "CHO_DUYET_PHONG" ? "Trình Trưởng phòng duyệt" : "Lưu bản dự thảo",
        }],
      });
    }
    setEditing(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Soạn thảo công văn đi</h1>
            <p className="text-gray-500 text-sm mt-0.5">Soạn thảo → Trình duyệt Trưởng phòng → Lãnh đạo phê duyệt → Phát hành</p>
            <p className="text-orange-700 text-xs mt-1">Chuyên viên soạn và trình duyệt; Văn thư đơn vị cấp số, ghi sổ cấp 1 sau khi văn bản được ký.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <button type="button" onClick={() => openNewDraft("upload")}
              className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50">
              <FileUp className="w-4 h-4" /> Tải tệp để soạn
            </button>
            <button type="button" onClick={() => openNewDraft("form")}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Soạn văn bản mới
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: "Bản nháp", count: drafts.filter(d => d.status === "DU_THAO").length, cls: "text-gray-800" },
          { label: "Đang chờ duyệt", count: drafts.filter(d => d.status === "CHO_DUYET_PHONG" || d.status === "CHO_DUYET_DON_VI").length, cls: "text-amber-700" },
          { label: "Đã phát hành", count: drafts.filter(d => d.status === "DA_PHAT_HANH" || d.status === "DA_DUYET").length, cls: "text-green-700" },
        ].map(s => (
          <motion.div key={s.label} className="bg-white rounded-xl border border-gray-200 p-3.5 text-center"
            initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className={`text-2xl font-bold ${s.cls}`}>{s.count}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Draft list */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-sm">Danh sách văn bản đang soạn thảo</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {drafts.map((d, i) => {
            const sc = statusConf[d.status];
            return (
              <motion.div key={d.id} className="px-5 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-mono text-xs text-blue-600 font-semibold">{d.docNo}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${sc.cls}`}>
                        {sc.icon} {sc.label}
                      </span>
                      {d.testLabel && (
                        <span className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full font-medium">
                          {d.testLabel}
                        </span>
                      )}
                      <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{d.type}</span>
                      {d.version > 1 && <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">v{d.version}</span>}
                    </div>
                    <p className="font-medium text-gray-900 text-sm">{d.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Kính gửi: {d.to} · {d.date}</p>
                    {d.attachment && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-blue-600">
                        <Paperclip className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{d.attachment.name}</span>
                        <span className="shrink-0 text-gray-400">· {formatFileSize(d.attachment.size)}</span>
                      </p>
                    )}
                    {d.feedback && (
                      <p className="text-xs text-amber-700 mt-1.5 bg-amber-50 px-2.5 py-1.5 rounded-lg truncate">
                        <span className="font-medium">Nhận xét:</span> {d.feedback}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {(d.status === "DU_THAO" || d.status === "TRA_LAI") && (
                      <button onClick={() => { setEntryMode(d.creationMode || "form"); setEditing(d); setIsNew(false); }}
                        className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                        <Edit3 className="w-3.5 h-3.5" /> Chỉnh sửa
                      </button>
                    )}
                    {d.status === "DU_THAO" && (
                      <button onClick={() => setDrafts(prev => prev.filter(x => x.id !== d.id))}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {d.status !== "DU_THAO" && d.status !== "TRA_LAI" && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> Đang xử lý
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          {drafts.length === 0 && (
            <div className="text-center py-16">
              <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Chưa có văn bản nào</p>
              <button onClick={() => openNewDraft("form")}
                className="mt-3 text-xs text-blue-600 hover:underline">Soạn văn bản đầu tiên →</button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {editing && (
          <DraftEditor
            draft={editing}
            onSave={saveDraft}
            onClose={() => setEditing(null)}
            isNew={isNew}
            entryMode={entryMode}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
