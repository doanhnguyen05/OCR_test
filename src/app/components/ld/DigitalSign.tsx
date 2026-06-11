import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  PenTool, Upload, Type, Star, ChevronLeft, ChevronRight,
  ZoomIn, ZoomOut, X, CheckCircle, Trash2, RotateCcw,
  Download, Shield, Eye, AlertCircle, Move, FileText
} from "lucide-react";
import { useDocuments } from "../../context/DocumentContext";
import { useRole } from "../../context/RoleContext";

type SignMethod = "draw" | "upload" | "saved" | "text";
type SignMode = "visual" | "digital";

const FONTS = ["Dancing Script", "Great Vibes", "Pacifico", "Satisfy"];
const SAVED_SIGS = [
  { id: 1, name: "Chữ ký chính thức", default: true },
  { id: 2, name: "Chữ ký viết tắt", default: false },
];

const PDF_LINES = [
  "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
  "Độc lập - Tự do - Hạnh phúc",
  "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
  "", "SỐ: CV-2024/058", "Hà Nội, ngày 10 tháng 6 năm 2024",
  "", "CÔNG VĂN", "V/v: Triển khai hệ thống chữ ký số tại đơn vị",
  "", "Kính gửi: Trưởng các phòng ban trực thuộc",
  "", "Căn cứ Nghị định 30/2020/NĐ-CP ngày 05/3/2020 của Chính phủ về công tác",
  "văn thư; Thực hiện kế hoạch chuyển đổi số năm 2024 của đơn vị:",
  "", "I. MỤC ĐÍCH", "Triển khai hệ thống chữ ký số để nâng cao hiệu quả công tác",
  "văn thư và đảm bảo giá trị pháp lý của văn bản điện tử.",
  "", "II. YÊU CẦU", "1. Tất cả văn bản đi phải có chữ ký số hợp lệ.",
  "2. Triển khai trước 31/08/2024.", "3. Báo cáo kết quả về Văn phòng Sở.",
  "", "III. TỔ CHỨC THỰC HIỆN",
  "Trưởng các phòng ban chịu trách nhiệm triển khai tại đơn vị mình.",
  "", "", "", "",
  "                                    GIÁM ĐỐC",
];

type PlacedSig = { id: number; x: number; y: number; w: number; h: number };

export default function DigitalSign() {
  const { user } = useRole();
  const { outbound, updateOutboundStatus } = useDocuments();
  const [mode, setMode] = useState<SignMode>("visual");
  const [method, setMethod] = useState<SignMethod>("saved");
  const [selectedFont, setSelectedFont] = useState(FONTS[0]);
  const [textName, setTextName] = useState("Nguyễn Văn A");
  const [selectedSaved, setSelectedSaved] = useState(SAVED_SIGS[0]);
  const [placedSigs, setPlacedSigs] = useState<PlacedSig[]>([]);
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [done, setDone] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const pdfRef = useRef<HTMLDivElement>(null);
  const PAGES = 2;
  const signableDocs = outbound.filter(doc => {
    if (user?.role === "tp") return doc.current_status === "CHO_DUYET_PHONG" || doc.current_status === "CHO_KY_SO";
    return doc.current_status === "CHO_KY_SO" || doc.current_status === "CHO_DUYET_DON_VI";
  });
  const fallbackDocs = signableDocs.length ? signableDocs : outbound.filter(doc => doc.current_status !== "DA_KY_SO");
  const [selectedDocId, setSelectedDocId] = useState(fallbackDocs[0]?.id || outbound[0]?.id || "");
  const selectedDoc = outbound.find(doc => doc.id === selectedDocId) || fallbackDocs[0] || outbound[0];
  const signerName = user?.name || "Nguyễn Văn A";
  const dynamicPdfLines = selectedDoc ? [
    "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
    "Độc lập - Tự do - Hạnh phúc",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "", `SỐ: ${selectedDoc.refNo}`, `Hà Nội, ngày ${selectedDoc.date.replaceAll("/", " tháng ").replace("2024", "2024")}`,
    "", selectedDoc.type.toUpperCase(), `V/v: ${selectedDoc.title}`,
    "", `Kính gửi: ${selectedDoc.recipient}`,
    "", selectedDoc.summary,
    "", "I. NỘI DUNG",
    "Văn bản đã được kiểm tra thể thức, nội dung và quy trình xử lý trên hệ thống.",
    "Đề nghị các bộ phận liên quan phối hợp thực hiện theo đúng thời hạn.",
    "", "II. TỔ CHỨC THỰC HIỆN",
    "Các đơn vị chịu trách nhiệm triển khai, báo cáo kết quả theo quy định.",
    "", "", "", "",
    user?.role === "tp" ? "                                  TRƯỞNG PHÒNG" : "                                    GIÁM ĐỐC",
  ] : PDF_LINES;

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

  const getSignaturePreview = () => {
    if (method === "saved") return (
      <span className="text-xl font-bold italic text-blue-900" style={{ fontFamily: "Dancing Script, cursive" }}>{selectedSaved.name.includes("viết tắt") ? signerName.split(" ").map(part => part[0]).join("") : signerName}</span>
    );
    return <span className="text-gray-400 text-sm">Chữ ký</span>;
  };

  const finishSign = () => {
    if (selectedDoc) {
      updateOutboundStatus(selectedDoc.id, "DA_KY_SO", {
        status: "DA_KY_SO",
        actor: user?.role === "tp" ? "Trưởng phòng" : "Lãnh đạo",
        timestamp: "10/06 14:32",
        note: mode === "digital" ? "Đã ký số điện tử" : "Đã ký mô phỏng",
      }, { signMethod: mode === "digital" ? "electronic" : "paper" });
    }
    setDone(true);
  };

  if (done) return (
    <div className="flex items-center justify-center h-full">
      <motion.div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-sm"
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <motion.div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
          <CheckCircle className="w-8 h-8 text-green-600" />
        </motion.div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Ký thành công!</h2>
        <p className="text-gray-500 text-sm mb-4">Văn bản {selectedDoc?.refNo || "đã chọn"} đã được ký {mode === "digital" ? "số pháp lý" : "mô phỏng"}.</p>
        <div className="bg-gray-50 rounded-xl p-4 text-left text-xs space-y-2 mb-5">
          {[["Số văn bản", selectedDoc?.refNo || "—"], ["Người ký", signerName], ["Thời gian", "10/06/2024 14:32:05"], ["Loại chữ ký", mode === "digital" ? "Chữ ký số RSA-SHA256" : "Ký mô phỏng (Visual)"], ["Số chữ ký", String(placedSigs.length || 1)]].map(([k, v]) => (
            <div key={k} className="flex justify-between"><span className="text-gray-500">{k}:</span><span className="font-medium text-gray-800">{v}</span></div>
          ))}
        </div>
        <button onClick={() => { setDone(false); setPlacedSigs([]); }} className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700">Ký văn bản khác</button>
      </motion.div>
    </div>
  );

  return (
    <div className="flex h-full overflow-hidden">
      {/* PDF Viewer */}
      <div className="flex-1 flex flex-col bg-gray-100 border-r border-gray-200 overflow-hidden min-w-0">
        <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">{selectedDoc ? `${selectedDoc.refNo}.pdf` : "Chưa chọn văn bản"}</span>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setZoom(z => Math.max(60, z - 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomOut className="w-3.5 h-3.5" /></button>
            <span className="text-xs font-medium text-gray-600 w-10 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(150, z + 10))} className="p-1.5 rounded text-gray-500 hover:bg-white"><ZoomIn className="w-3.5 h-3.5" /></button>
          </div>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Download className="w-3.5 h-3.5" /></button>
        </div>

        <div className="flex-1 overflow-auto flex justify-center p-6">
          <div ref={pdfRef} className="bg-white shadow-xl relative"
            style={{ width: `${595 * zoom / 100}px`, minHeight: `${842 * zoom / 100}px` }}>
            <div className="p-10 pt-8" style={{ fontSize: `${zoom / 100 * 10.5}px`, lineHeight: "1.7", color: "#1f2937" }}>
              {dynamicPdfLines.map((line, i) => (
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
                    : <span className="text-base font-bold italic text-blue-800" style={{ fontFamily: "Dancing Script, cursive" }}>{signerName}</span>}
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
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Chọn văn bản để ký số</h3>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {fallbackDocs.map(doc => (
              <button key={doc.id} onClick={() => { setSelectedDocId(doc.id); setPlacedSigs([]); }}
                className={`w-full text-left p-3 rounded-xl border transition-all ${selectedDoc?.id === doc.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-gray-900">{doc.refNo}</span>
                  <span className="ml-auto text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">{doc.current_status}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{doc.title}</p>
                <p className="text-[10px] text-gray-400 mt-1">{doc.type} · {doc.recipient}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Mode selector */}
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Chế độ ký</h3>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setMode("visual")}
              className={`py-2.5 px-3 rounded-xl border-2 text-xs font-medium transition-all ${mode === "visual" ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
              <PenTool className="w-4 h-4 mx-auto mb-1" />
              Ký mô phỏng
            </button>
            <button onClick={() => setMode("digital")}
              className={`py-2.5 px-3 rounded-xl border-2 text-xs font-medium transition-all ${mode === "digital" ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
              <Shield className="w-4 h-4 mx-auto mb-1" />
              Ký số pháp lý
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
                              {sig.name.includes("viết tắt") ? signerName.split(" ").map(part => part[0]).join("") : signerName.split(" ").slice(-2).join(" ")}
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
                    <span className="text-2xl font-bold italic text-blue-900" style={{ fontFamily: "Dancing Script, cursive" }}>{signerName}</span>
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
                  <span className="text-sm font-semibold text-green-700">Chứng thư số</span>
                  <span className="ml-auto text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">Hiệu lực</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {[["Chủ thể", signerName.toUpperCase()], ["Nhà cấp phát", "CA VNPT I"], ["Serial", "3A:F2:8B:1C"], ["Hết hạn", "31/12/2025"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-500">{k}:</span>
                      <span className="font-medium text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-700">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                Vui lòng kết nối USB Token trước khi ký. Đảm bảo phần mềm CA đã cài đặt.
              </div>
              <button className="w-full bg-green-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-green-700 flex items-center justify-center gap-2 shadow-sm">
                <Shield className="w-4 h-4" /> Xác thực USB Token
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
          <button
            onClick={finishSign}
            disabled={mode === "visual" && placedSigs.length === 0}
            className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4" />
            {mode === "visual" ? "Xác nhận ký mô phỏng" : "Ký số pháp lý"}
          </button>
          <button className="w-full border border-red-200 text-red-600 py-2.5 rounded-xl text-sm hover:bg-red-50 flex items-center justify-center gap-2">
            <X className="w-4 h-4" /> Từ chối ký
          </button>
        </div>
      </div>
    </div>
  );
}
