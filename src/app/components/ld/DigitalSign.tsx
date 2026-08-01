import { useMemo, useState, useRef } from "react";
import { useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  PenTool, Upload, Type, Star, ChevronLeft, ChevronRight,
  ZoomIn, ZoomOut, X, CheckCircle, RotateCcw,
  Download, Shield, AlertCircle, Move, ArrowLeft,
  FileText, Inbox, CalendarDays, User, Building2
} from "lucide-react";
import { useDocuments } from "../../context/DocumentContext";
import type { OutboundDoc } from "../../context/DocumentContext";
import { useRole } from "../../context/RoleContext";
import { canUserSignDocument } from "../../utils/signingAuthorization";

type SignMethod = "draw" | "upload" | "saved" | "text";
type SignMode = "visual" | "digital";

const FONTS = ["Dancing Script", "Great Vibes", "Pacifico", "Satisfy"];
const SAVED_SIGS = [
  { id: 1, name: "Chữ ký chính thức", default: true },
  { id: 2, name: "Chữ ký viết tắt", default: false },
];

type PlacedSig = { id: number; x: number; y: number; w: number; h: number };

function createPdfLines(document: OutboundDoc, signerPosition?: string) {
  const bodyLines = (document.content || document.summary).split("\n");
  const signatureHeading = document.signingAuthority === "delegated"
    ? ["TUQ. GIÁM ĐỐC", (signerPosition || "TRƯỞNG PHÒNG").toUpperCase()]
    : [(signerPosition || "GIÁM ĐỐC").toUpperCase()];
  return [
    "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
    "Độc lập - Tự do - Hạnh phúc",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "",
    `SỐ: ${document.refNo}`,
    `Ngày ${document.date}`,
    "",
    document.type.toUpperCase(),
    `V/v: ${document.title}`,
    "",
    `Kính gửi: ${document.recipient}`,
    "",
    "Căn cứ Nghị định 30/2020/NĐ-CP ngày 05/3/2020 của Chính phủ về công tác",
    "văn thư; Thực hiện kế hoạch công tác và chương trình chuyển đổi số của đơn vị:",
    "",
    "I. NỘI DUNG",
    ...bodyLines,
    "",
    "II. YÊU CẦU THỰC HIỆN",
    "1. Các đơn vị liên quan chủ động phối hợp và triển khai đúng tiến độ.",
    "2. Kết quả thực hiện được cập nhật trên hệ thống quản lý văn bản.",
    "3. Báo cáo các khó khăn, vướng mắc để được xem xét, giải quyết.",
    "",
    "III. TỔ CHỨC THỰC HIỆN",
    "Thủ trưởng các đơn vị chịu trách nhiệm phổ biến và tổ chức thực hiện.",
    "",
    "",
    "",
    ...signatureHeading.map(line => `                                    ${line}`),
  ];
}

export default function DigitalSign() {
  const location = useLocation();
  const { user } = useRole();
  const { outbound, updateOutboundStatus } = useDocuments();
  const fromApprove = location.state as { docId?: string; refNo?: string; title?: string } | null;
  const [selectedDocId, setSelectedDocId] = useState<string | null>(() => fromApprove?.docId || null);
  const [mode, setMode] = useState<SignMode>("visual");
  const [method, setMethod] = useState<SignMethod>("saved");
  const [selectedFont, setSelectedFont] = useState(FONTS[0]);
  const [textName, setTextName] = useState(user?.name || "Người ký");
  const [selectedSaved, setSelectedSaved] = useState(SAVED_SIGS[0]);
  const [placedSigs, setPlacedSigs] = useState<PlacedSig[]>([]);
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [done, setDone] = useState(false);
  const [tokenVerified, setTokenVerified] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const pdfRef = useRef<HTMLDivElement>(null);
  const PAGES = 2;
  const pendingDocuments = useMemo(
    () => outbound.filter(document => canUserSignDocument(document, user)),
    [outbound, user],
  );
  const selectedDocument = useMemo(() => {
    const document = outbound.find(item => item.id === selectedDocId);
    if (!document) return null;
    return done || canUserSignDocument(document, user) ? document : null;
  }, [done, outbound, selectedDocId, user]);
  const pdfLines = selectedDocument ? createPdfLines(selectedDocument, user?.position) : [];
  const pageTitle = user?.role === "tp" ? "Ký số được ủy quyền" : "Ký số văn bản";
  const signerInitials = (user?.name || "NK")
    .split(" ")
    .filter(Boolean)
    .map(part => part[0])
    .join("")
    .slice(-3)
    .toUpperCase();

  // Canvas drawing
  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      const touch = e.touches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const pos = getPos(e);
    lastPos.current = pos;
    setHasDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || !canvasRef.current || !lastPos.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = "#1e3a5f";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    lastPos.current = pos;
  };

  const stopDraw = () => { setIsDrawing(false); lastPos.current = null; };

  const clearCanvas = () => {
    const canvas = canvasRef.current!;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
  };

  const addSigToPDF = () => {
    setPlacedSigs(prev => [...prev, { id: Date.now(), x: 55, y: 78, w: 130, h: 55 }]);
  };

  const removeSig = (id: number) => setPlacedSigs(prev => prev.filter(s => s.id !== id));

  const resetEditor = () => {
    setMode("visual");
    setMethod("saved");
    setPlacedSigs([]);
    setZoom(100);
    setPage(1);
    setDone(false);
    setHasDrawing(false);
    setTokenVerified(false);
    setShowRejectForm(false);
    setRejectionReason("");
  };

  const selectDocument = (documentId: string) => {
    resetEditor();
    setSelectedDocId(documentId);
  };

  const returnToQueue = () => {
    resetEditor();
    setSelectedDocId(null);
  };

  const completeSigning = () => {
    if (
      !selectedDocument ||
      !user ||
      mode !== "digital" ||
      !tokenVerified ||
      placedSigs.length === 0 ||
      !canUserSignDocument(selectedDocument, user)
    ) return;
    const signedAt = new Date().toLocaleString("vi-VN");
    const isDelegated = selectedDocument.signingAuthority === "delegated";
    updateOutboundStatus(
      selectedDocument.id,
      "DA_KY_SO",
      {
        status: "DA_KY_SO",
        actor: user.name,
        timestamp: new Date().toLocaleString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
        note: isDelegated
          ? `Đã hoàn tất mô phỏng ký số theo ủy quyền ${selectedDocument.signingDelegation?.authorizationRef || ""}; cần kiểm tra file thật khi triển khai production`
          : "Đã hoàn tất mô phỏng ký số; cần dịch vụ ký và kiểm tra file thật khi triển khai production",
      },
      {
        signMethod: "electronic",
        signer: user.name,
        signedAt,
        certificateSerial: "3A:F2:8B:1C",
        signatureStatus: "simulated_verified",
        signingDelegation: selectedDocument.signingDelegation
          ? { ...selectedDocument.signingDelegation, status: "consumed" }
          : undefined,
      },
    );
    setDone(true);
  };

  const rejectSigning = () => {
    if (!showRejectForm) {
      setShowRejectForm(true);
      return;
    }
    if (!selectedDocument || !user || !rejectionReason.trim() || !canUserSignDocument(selectedDocument, user)) return;
    updateOutboundStatus(
      selectedDocument.id,
      "DU_THAO",
      {
        status: "DU_THAO",
        actor: user.name,
        timestamp: new Date().toLocaleString("vi-VN"),
        note: `Từ chối ký và trả lại Chuyên viên chỉnh sửa: ${rejectionReason.trim()}`,
      },
      {
        assignedSignerRole: undefined,
        assignedSignerId: undefined,
        signer: undefined,
        signingAuthority: undefined,
        signingDelegation: selectedDocument.signingDelegation
          ? { ...selectedDocument.signingDelegation, status: "revoked" }
          : undefined,
        signedAt: undefined,
        certificateSerial: undefined,
        signatureStatus: "rejected",
        digitalSignatureVerified: undefined,
        electronicSealApplied: undefined,
      },
    );
    returnToQueue();
  };

  if (done && selectedDocument) return (
    <div className="flex items-center justify-center h-full">
      <motion.div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-sm"
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <motion.div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
          <CheckCircle className="w-8 h-8 text-green-600" />
        </motion.div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          {selectedDocument.signingAuthority === "delegated" ? "Mô phỏng ký số ủy quyền hoàn tất" : "Mô phỏng ký số hoàn tất"}
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          Văn bản {selectedDocument.refNo} đã qua đủ bước đặt vị trí và xác thực chứng thư trong bản mẫu.
        </p>
        <div className="bg-gray-50 rounded-xl p-4 text-left text-xs space-y-2 mb-5">
          {[
            ["Số văn bản", selectedDocument.refNo],
            ["Người ký", user?.name || "—"],
            ["Thẩm quyền", selectedDocument.signingAuthority === "delegated" ? `Ủy quyền bởi ${selectedDocument.signingDelegation?.delegatedByName || "Lãnh đạo"}` : "Trực tiếp"],
            ["Thời gian", new Date().toLocaleString("vi-VN")],
            ["Chứng thư", "USB Token (mô phỏng)"],
            ["Vị trí hiển thị", String(placedSigs.length)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between"><span className="text-gray-500">{k}:</span><span className="font-medium text-gray-800">{v}</span></div>
          ))}
        </div>
        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
          Bản demo chưa sinh PDF ký thật. Khi triển khai chính thức, chỉ cập nhật “Đã ký số” sau khi backend trả về file và kết quả kiểm tra chữ ký hợp lệ.
        </p>
        <button onClick={returnToQueue} className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700">Ký văn bản khác</button>
      </motion.div>
    </div>
  );

  if (!selectedDocument) {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <h1 className="text-xl font-bold text-gray-900">{pageTitle}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {user?.role === "tp"
                ? "Chỉ hiển thị công văn được Lãnh đạo ủy quyền đích danh, thuộc đúng phòng soạn thảo."
                : "Chỉ hiển thị công văn được giao đúng người ký và đúng thẩm quyền."}
            </p>
          </motion.div>

          <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { number: "1", label: "Chọn công văn", active: true },
                { number: "2", label: "Đặt vị trí hiển thị", active: false },
                { number: "3", label: "Xác thực & ký", active: false },
              ].map(step => (
                <div key={step.number} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${step.active ? "bg-blue-50 border border-blue-200" : "bg-gray-50 border border-gray-100"}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step.active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                    {step.number}
                  </div>
                  <span className={`text-sm font-medium ${step.active ? "text-blue-700" : "text-gray-500"}`}>{step.label}</span>
                </div>
              ))}
            </div>
          </div>

          {pendingDocuments.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 min-h-[420px] bg-white border border-gray-200 rounded-2xl flex items-center justify-center p-8 text-center"
            >
              <div className="max-w-md">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Inbox className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">Không có công văn được giao ký</h2>
                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                  Danh sách chỉ cập nhật khi văn bản đã được phê duyệt và gán cho đúng tài khoản người ký.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-gray-900">Công văn chờ ký số</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Có {pendingDocuments.length} công văn đang chờ bạn ký.</p>
                </div>
              </div>

              <div className="space-y-3">
                {pendingDocuments.map(document => {
                  const isRecommended = fromApprove?.docId === document.id;
                  return (
                    <button
                      key={document.id}
                      onClick={() => selectDocument(document.id)}
                      className={`w-full bg-white border rounded-2xl p-4 sm:p-5 text-left hover:border-blue-400 hover:shadow-md transition-all group ${isRecommended ? "border-blue-300 ring-2 ring-blue-100" : "border-gray-200"}`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                        <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-blue-600">{document.refNo}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">Chờ ký số</span>
                            {document.signingAuthority === "delegated" && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-medium">
                                Ủy quyền · {document.signingDelegation?.authorizationRef}
                              </span>
                            )}
                            {isRecommended && <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">Vừa phê duyệt</span>}
                          </div>
                          <h3 className="font-semibold text-gray-900 mt-1.5 group-hover:text-blue-700">{document.title}</h3>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {document.author}</span>
                            <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {document.recipient}</span>
                            <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> {document.date}</span>
                          </div>
                        </div>
                        <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold group-hover:bg-blue-700 shrink-0">
                          <PenTool className="w-4 h-4" /> Mở quy trình ký
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  const docLabel = selectedDocument.refNo;
  const docTitle = selectedDocument.title;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="document-reader-header bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shrink-0">
        <button
          onClick={returnToQueue}
          className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50"
          title="Quay lại danh sách công văn chờ ký"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-gray-900 truncate">{pageTitle}</h1>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium shrink-0">Chờ ký số</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 truncate">{docLabel} · {docTitle}</p>
        </div>
      </div>

      {/* Banner nếu vào từ phê duyệt */}
      {fromApprove?.docId === selectedDocument.id && (
        <motion.div initial={{ y: -32, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="bg-blue-600 text-white px-5 py-2.5 flex items-center gap-3 flex-shrink-0">
          <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <PenTool className="w-3.5 h-3.5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-semibold">Vừa phê duyệt — Sẵn sàng ký số: </span>
            <span className="text-xs font-mono bg-white/20 px-1.5 py-0.5 rounded ml-1">{docLabel}</span>
            <span className="text-xs text-blue-200 ml-2 truncate hidden sm:inline">{docTitle}</span>
          </div>
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-lg font-medium flex-shrink-0">Đặt vị trí → Xác thực → Ký</span>
        </motion.div>
      )}
      {selectedDocument.signingAuthority === "delegated" && selectedDocument.signingDelegation && (
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 flex items-center gap-3 text-amber-800 flex-shrink-0">
          <Shield className="w-4 h-4 shrink-0" />
          <div className="min-w-0 text-xs leading-relaxed">
            <span className="font-semibold">Ký theo ủy quyền {selectedDocument.signingDelegation.authorizationRef}</span>
            <span> · Người ủy quyền: {selectedDocument.signingDelegation.delegatedByName}</span>
            <span> · Phạm vi duy nhất văn bản {selectedDocument.refNo}</span>
          </div>
        </div>
      )}

    <div className="flex flex-1 overflow-hidden">
      {/* PDF Viewer */}
      <div className="flex-1 flex flex-col bg-gray-100 border-r border-gray-200 overflow-hidden min-w-0">
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">{docLabel}.pdf</span>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setZoom(z => Math.max(60, z - 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomOut className="w-3.5 h-3.5" /></button>
            <span className="text-xs font-medium text-gray-600 w-10 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(150, z + 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomIn className="w-3.5 h-3.5" /></button>
          </div>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Download className="w-3.5 h-3.5" /></button>
        </div>

        <div className="flex-1 overflow-auto flex justify-center p-6">
          <div ref={pdfRef} className="document-paper bg-white shadow-xl relative"
            style={{ width: `${595 * zoom / 100}px`, minHeight: `${842 * zoom / 100}px` }}>
            <div className="p-10 pt-8" style={{ fontSize: `${zoom / 100 * 10.5}px`, lineHeight: "1.7", color: "#1f2937" }}>
              {pdfLines.map((line, i) => (
                <p key={i} className={i < 3 ? "text-center font-bold mb-0.5" : i === 3 ? "" : ""}>{line || " "}</p>
              ))}
            </div>
            {/* Placed signatures */}
            {placedSigs.map(sig => (
              <motion.div key={sig.id}
                className="absolute border-2 border-blue-500 rounded-lg bg-blue-50/30 cursor-move group"
                style={{ left: `${sig.x}%`, bottom: `${sig.y / 10}%`, width: sig.w, height: sig.h }}
                drag dragConstraints={{ left: 0, top: 0, right: 400, bottom: 600 }}
                initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <div className="absolute inset-0 flex items-center justify-center">
                  {method === "text"
                    ? <span className="text-base font-bold italic text-blue-800" style={{ fontFamily: selectedFont }}>{textName}</span>
                    : <span className="text-base font-bold italic text-blue-800" style={{ fontFamily: "Dancing Script, cursive" }}>{textName}</span>}
                </div>
                <div className="absolute -top-5 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100">
                  <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded">Kéo để di chuyển</span>
                </div>
                <button onClick={() => removeSig(sig.id)}
                  className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-2.5 h-2.5 text-white" />
                </button>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-blue-400 rounded-sm cursor-se-resize" />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 text-gray-500"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm text-gray-600">Trang {page} / {PAGES}</span>
          <button onClick={() => setPage(p => Math.min(PAGES, p + 1))} disabled={page === PAGES} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 text-gray-500"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-80 bg-white flex flex-col overflow-hidden border-l border-gray-200">
        {/* Mode selector */}
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Các bước ký số</h3>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setMode("visual")}
              className={`py-2.5 px-3 rounded-xl border-2 text-xs font-medium transition-all ${mode === "visual" ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
              <PenTool className="w-4 h-4 mx-auto mb-1" />
              1. Vị trí hiển thị
            </button>
            <button
              onClick={() => setMode("digital")}
              disabled={placedSigs.length === 0}
              title={placedSigs.length === 0 ? "Cần đặt vị trí chữ ký trước khi xác thực" : undefined}
              className={`py-2.5 px-3 rounded-xl border-2 text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${mode === "digital" ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
              <Shield className="w-4 h-4 mx-auto mb-1" />
              2. Xác thực chứng thư
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {mode === "visual" && (
            <>
              {/* Signature method tabs */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Phương thức chữ ký</label>
                <div className="grid grid-cols-4 gap-1 bg-gray-100 rounded-xl p-1">
                  {([
                    { id: "saved", icon: <Star className="w-3.5 h-3.5" />, label: "Đã lưu" },
                    { id: "draw", icon: <PenTool className="w-3.5 h-3.5" />, label: "Vẽ tay" },
                    { id: "upload", icon: <Upload className="w-3.5 h-3.5" />, label: "Ảnh" },
                    { id: "text", icon: <Type className="w-3.5 h-3.5" />, label: "Văn bản" },
                  ] as { id: SignMethod; icon: React.ReactNode; label: string }[]).map(m => (
                    <button key={m.id} onClick={() => setMethod(m.id)}
                      className={`flex flex-col items-center gap-0.5 py-2 rounded-lg text-[10px] font-medium transition-all ${method === m.id ? "bg-white shadow-sm text-blue-700" : "text-gray-500 hover:text-gray-700"}`}>
                      {m.icon} {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Method content */}
              <AnimatePresence mode="wait">
                {method === "saved" && (
                  <motion.div key="saved" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="space-y-2">
                      {SAVED_SIGS.map(sig => (
                        <button key={sig.id} onClick={() => setSelectedSaved(sig)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${selectedSaved.id === sig.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                          <div className="w-16 h-9 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 flex-shrink-0">
                            <span className="text-base italic font-bold text-blue-800" style={{ fontFamily: "Dancing Script, cursive" }}>
                              {signerInitials}
                            </span>
                          </div>
                          <div className="flex-1 text-left">
                            <div className="text-xs font-medium text-gray-800">{sig.name}</div>
                            {sig.default && <div className="text-[10px] text-amber-600 flex items-center gap-0.5 mt-0.5"><Star className="w-2.5 h-2.5" /> Mặc định</div>}
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {method === "draw" && (
                  <motion.div key="draw" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="border-2 border-gray-200 rounded-xl overflow-hidden" style={{ height: 130 }}>
                      <canvas ref={canvasRef} width={280} height={126}
                        className="w-full h-full touch-none cursor-crosshair"
                        onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}
                        onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw} />
                    </div>
                    {!hasDrawing && (
                      <p className="text-center text-xs text-gray-400 mt-1">Vẽ chữ ký bằng chuột hoặc cảm ứng</p>
                    )}
                    {hasDrawing && (
                      <button onClick={clearCanvas} className="mt-2 flex items-center gap-1 text-xs text-red-500 hover:text-red-600 mx-auto">
                        <RotateCcw className="w-3 h-3" /> Xóa và vẽ lại
                      </button>
                    )}
                  </motion.div>
                )}

                {method === "upload" && (
                  <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-blue-400 cursor-pointer transition-colors hover:bg-blue-50/20">
                      <Upload className="w-7 h-7 text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">Tải lên ảnh chữ ký</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">PNG/JPG (nên có nền trong suốt)</p>
                    </div>
                  </motion.div>
                )}

                {method === "text" && (
                  <motion.div key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">Tên hiển thị</label>
                      <input value={textName} onChange={e => setTextName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 block mb-1.5">Phông chữ</label>
                      <div className="space-y-1.5">
                        {FONTS.map(f => (
                          <button key={f} onClick={() => setSelectedFont(f)}
                            className={`w-full text-left px-3 py-2 rounded-xl border text-sm transition-all ${selectedFont === f ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}
                            style={{ fontFamily: f }}>
                            {textName || "Chữ ký"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Preview */}
              <div>
                <label className="text-xs text-gray-500 block mb-1.5">Xem trước chữ ký</label>
                <div className="h-16 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center">
                  {method === "text" ? (
                    <span className="text-2xl font-bold italic text-blue-900" style={{ fontFamily: selectedFont }}>{textName}</span>
                  ) : method === "saved" ? (
                    <span className="text-2xl font-bold italic text-blue-900" style={{ fontFamily: "Dancing Script, cursive" }}>{textName}</span>
                  ) : method === "draw" && hasDrawing ? (
                    <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Chữ ký đã vẽ</span>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </div>
              </div>

              {/* Place button */}
              <button onClick={addSigToPDF}
                className="w-full bg-blue-50 border-2 border-dashed border-blue-300 rounded-xl py-3 text-sm text-blue-600 font-medium hover:bg-blue-100 transition-colors flex items-center justify-center gap-2">
                <Move className="w-4 h-4" /> Đặt chữ ký vào trang {page}
              </button>

              {placedSigs.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-xs text-green-700">
                  <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                  Đã đặt {placedSigs.length} chữ ký. Kéo để điều chỉnh vị trí.
                </div>
              )}
            </>
          )}

          {mode === "digital" && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-semibold text-green-700">Chứng thư số thử nghiệm</span>
                  <span className="ml-auto text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Mô phỏng</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {[["Chủ thể", (user?.name || "NGƯỜI KÝ").toUpperCase()], ["Nhà cấp phát", "CA DEMO"], ["Serial", "3A:F2:8B:1C"], ["Hết hạn", "31/12/2027"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-500">{k}:</span>
                      <span className="font-medium text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-700">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                Bản mẫu chỉ mô phỏng bước xác thực USB Token; chưa tạo chữ ký mật mã hoặc file PDF đã ký.
              </div>
              <button
                onClick={() => setTokenVerified(true)}
                className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm ${
                  tokenVerified
                    ? "bg-green-100 text-green-700 border border-green-200"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {tokenVerified ? <CheckCircle className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                {tokenVerified ? "Đã xác thực Token (mô phỏng)" : "Xác thực USB Token (mô phỏng)"}
              </button>
            </div>
          )}
        </div>

        {/* Confirm */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          {placedSigs.length === 0 && mode === "visual" && (
            <div className="flex items-center gap-2 bg-amber-50 text-amber-700 text-xs px-3 py-2 rounded-xl">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> Chưa đặt chữ ký vào văn bản
            </div>
          )}
          {mode === "visual" ? (
            <button
              onClick={() => setMode("digital")}
              disabled={placedSigs.length === 0}
              className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2">
              <Shield className="w-4 h-4" /> Tiếp tục xác thực chứng thư
            </button>
          ) : (
            <>
              {!tokenVerified && (
                <div className="flex items-center gap-2 bg-amber-50 text-amber-700 text-xs px-3 py-2 rounded-xl">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> Chưa xác thực USB Token
                </div>
              )}
              <button
                onClick={completeSigning}
                disabled={!tokenVerified || placedSigs.length === 0}
                className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2">
                <CheckCircle className="w-4 h-4" /> Hoàn tất mô phỏng ký số
              </button>
            </>
          )}
          {showRejectForm && (
            <textarea
              value={rejectionReason}
              onChange={event => setRejectionReason(event.target.value)}
              rows={2}
              placeholder="Nhập lý do từ chối ký (bắt buộc)..."
              className="w-full border border-red-200 rounded-xl px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
          )}
          <button
            onClick={rejectSigning}
            disabled={showRejectForm && !rejectionReason.trim()}
            className="w-full border border-red-200 text-red-600 py-2.5 rounded-xl text-sm hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <X className="w-4 h-4" /> {showRejectForm ? "Xác nhận từ chối & trả lại" : "Từ chối ký"}
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
