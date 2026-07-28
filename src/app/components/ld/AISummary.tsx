import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileSearch,
  FileText,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useDocuments } from "../../context/DocumentContext";
import { useRole } from "../../context/RoleContext";

type SortMode = "newest" | "oldest" | "priority";

interface SummaryDocument {
  id: string;
  direction: "incoming" | "outgoing";
  refNo: string;
  title: string;
  origin: string;
  date: string;
  type: string;
  priority: number;
  priorityLabel: string;
  summary: string;
  keyPoints: string[];
  recommendation: string;
  confidence: number;
}

function parseDate(value: string) {
  const [day, month, year] = value.split("/").map(Number);
  return new Date(year, month - 1, day).getTime();
}

function FullDocument({ document }: { document: SummaryDocument }) {
  return (
    <div className="bg-gray-100 p-3 sm:p-5 min-h-[680px] overflow-auto">
      <motion.article
        key={document.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="document-paper bg-white border border-gray-200 shadow-sm max-w-[720px] mx-auto min-h-[860px] px-8 sm:px-12 py-10 text-gray-800"
      >
        <div className="grid grid-cols-2 gap-6 text-center text-[11px] leading-relaxed">
          <div>
            <p className="font-bold uppercase">{document.origin}</p>
            <p className="mt-1">Số: {document.refNo}</p>
          </div>
          <div>
            <p className="font-bold uppercase">Cộng hòa xã hội chủ nghĩa Việt Nam</p>
            <p className="font-semibold">Độc lập - Tự do - Hạnh phúc</p>
            <div className="w-28 h-px bg-gray-500 mx-auto mt-2" />
            <p className="mt-2 italic">Ngày {document.date}</p>
          </div>
        </div>
        <div className="text-center mt-12">
          <p className="font-bold uppercase">{document.type}</p>
          <h3 className="text-lg font-bold mt-2 leading-relaxed">Về việc: {document.title}</h3>
        </div>
        <div className="mt-10 space-y-5 text-sm leading-8 text-justify">
          <p><span className="font-semibold">Kính gửi:</span> Các cơ quan, đơn vị có liên quan.</p>
          <p>{document.summary}</p>
          <p>
            Căn cứ chương trình công tác và các quy định hiện hành, đề nghị đơn vị được
            giao chủ trì phối hợp với các bộ phận liên quan tổ chức triển khai, theo dõi
            tiến độ và cập nhật kết quả trên hệ thống quản lý văn bản.
          </p>
          <p>
            Các đầu mối chịu trách nhiệm rà soát hồ sơ, bảo đảm nội dung thực hiện đúng
            thẩm quyền, đúng thời hạn và tuân thủ quy định về bảo mật thông tin.
          </p>
          <p>
            Trường hợp phát sinh khó khăn, vướng mắc, đề nghị tổng hợp và báo cáo lãnh
            đạo xem xét, chỉ đạo kịp thời.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 mt-14 text-xs">
          <div><p className="font-semibold">Nơi nhận:</p><p>- Như trên;</p><p>- Lưu: VT, hồ sơ.</p></div>
          <div className="text-center"><p className="font-bold">THỦ TRƯỞNG ĐƠN VỊ</p><p className="mt-16 italic">(Đã ký)</p><p className="font-bold mt-2">Nguyễn Văn A</p></div>
        </div>
      </motion.article>
    </div>
  );
}

export default function AISummary() {
  const { inbound, outbound } = useDocuments();
  const { user } = useRole();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");
  const [selected, setSelected] = useState<SummaryDocument | null>(null);
  const [generating, setGenerating] = useState(false);
  const [summaryReady, setSummaryReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const documents = useMemo<SummaryDocument[]>(() => {
    const priorityWeight = { khan: 3, quan_trong: 2, thuong: 1 };
    const priorityLabel = { khan: "Khẩn", quan_trong: "Quan trọng", thuong: "Thường" };
    const incomingDocuments = inbound.map((doc) => ({
      id: `incoming-${doc.id}`,
      direction: "incoming" as const,
      refNo: doc.refNo,
      title: doc.title,
      origin: doc.from,
      date: doc.date,
      type: doc.type,
      priority: priorityWeight[doc.priority],
      priorityLabel: priorityLabel[doc.priority],
      summary: `Văn bản ${doc.priority === "khan" ? "khẩn " : ""}do ${doc.from} ban hành, yêu cầu nghiên cứu và triển khai nội dung “${doc.title}”. Hồ sơ cần được chuyển đúng đơn vị chủ trì và cập nhật kết quả xử lý trên hệ thống.`,
      keyPoints: [
        `Cơ quan ban hành: ${doc.from}`,
        `Trạng thái hồ sơ: ${doc.current_status.replaceAll("_", " ").toLowerCase()}`,
        doc.assignedDept ? `Đơn vị chủ trì: ${doc.assignedDept}` : "Chưa xác định đơn vị chủ trì",
        doc.assignedStaff ? `Cán bộ xử lý: ${doc.assignedStaff}` : "Chưa phân công cán bộ xử lý",
      ],
      recommendation:
        doc.priority === "khan"
          ? "Ưu tiên xử lý ngay, giao đầu mối và xác lập thời hạn phản hồi trong ngày."
          : "Rà soát nội dung, giao đúng đơn vị chuyên môn và theo dõi tiến độ theo quy trình.",
      confidence: doc.ocrConfidence || 93,
    }));

    const outgoingDocuments = outbound.map((doc) => ({
      id: `outgoing-${doc.id}`,
      direction: "outgoing" as const,
      refNo: doc.refNo,
      title: doc.title,
      origin: doc.author,
      date: doc.date,
      type: doc.type,
      priority: 1,
      priorityLabel: "Thường",
      summary: doc.summary,
      keyPoints: [
        `Người soạn: ${doc.author}`,
        `Nơi nhận: ${doc.recipient}`,
        `Trạng thái hồ sơ: ${doc.current_status.replaceAll("_", " ").toLowerCase()}`,
        doc.signMethod === "electronic" ? "Hình thức dự kiến: Ký số điện tử" : doc.signMethod === "paper" ? "Hình thức dự kiến: Bản giấy" : "Chưa xác định hình thức phát hành",
      ],
      recommendation:
        doc.current_status.includes("CHO_DUYET")
          ? "Đọc soát nội dung, kiểm tra căn cứ và nơi nhận trước khi phê duyệt."
          : "Tiếp tục xử lý theo trạng thái hiện tại và lưu đầy đủ ý kiến trên luồng.",
      confidence: 95,
    }));

    if (user?.role === "tp") {
      return [
        ...incomingDocuments.filter((doc) => !doc.title.toLowerCase().includes("lịch họp")),
        ...outgoingDocuments,
      ];
    }
    return [...incomingDocuments, ...outgoingDocuments];
  }, [inbound, outbound, user?.role]);

  const visibleDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = documents.filter(
      (doc) =>
        !normalizedQuery ||
        doc.refNo.toLowerCase().includes(normalizedQuery) ||
        doc.title.toLowerCase().includes(normalizedQuery) ||
        doc.origin.toLowerCase().includes(normalizedQuery),
    );
    return [...filtered].sort((a, b) => {
      if (sort === "priority") return b.priority - a.priority || parseDate(b.date) - parseDate(a.date);
      if (sort === "oldest") return parseDate(a.date) - parseDate(b.date);
      return parseDate(b.date) - parseDate(a.date);
    });
  }, [documents, query, sort]);

  useEffect(() => {
    if (!selected) return;
    setGenerating(true);
    setSummaryReady(false);
    setFeedback(null);
    const timer = window.setTimeout(() => {
      setGenerating(false);
      setSummaryReady(true);
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [selected]);

  const runSummary = () => {
    if (!selected) return;
    setGenerating(true);
    setSummaryReady(false);
    window.setTimeout(() => {
      setGenerating(false);
      setSummaryReady(true);
    }, 1600);
  };

  const copySummary = async () => {
    if (!selected) return;
    await navigator.clipboard?.writeText(selected.summary);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex h-[calc(100vh-65px)] min-h-[620px] overflow-hidden">
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center">
              <Bot className="w-4.5 h-4.5 text-purple-600" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-gray-900">AI Tóm tắt văn bản</h1>
              <p className="text-[11px] text-gray-400">{documents.length} công văn bạn được phép xem</p>
            </div>
          </div>

          <div className="relative mt-4">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm số hiệu, tiêu đề..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <div className="relative mt-2">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortMode)}
              className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-600 focus:outline-none"
            >
              <option value="newest">Mới nhất → Cũ nhất</option>
              <option value="oldest">Cũ nhất → Mới nhất</option>
              <option value="priority">Khẩn → Bình thường</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
          {visibleDocuments.map((document) => (
            <button
              key={document.id}
              onClick={() => setSelected(document)}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                selected?.id === document.id
                  ? "bg-purple-50 border-purple-200 shadow-sm"
                  : "border-transparent hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-purple-600 font-semibold">{document.refNo}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  document.priority === 3 ? "bg-red-100 text-red-600" : document.priority === 2 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-500"
                }`}>{document.priorityLabel}</span>
              </div>
              <p className="text-xs font-medium text-gray-800 leading-snug mt-1.5 line-clamp-2">{document.title}</p>
              <p className="text-[10px] text-gray-400 mt-1">{document.origin} · {document.date}</p>
            </button>
          ))}
          {visibleDocuments.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <FileSearch className="w-8 h-8 mx-auto opacity-40 mb-2" />
              <p className="text-xs">Không tìm thấy công văn</p>
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 min-w-0 bg-gray-50 overflow-hidden">
        {!selected ? (
          <div className="h-full flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="font-bold text-gray-900 mt-4">Chọn công văn cần tóm tắt</h2>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                Chọn một văn bản ở danh sách bên trái. Toàn văn sẽ mở để bạn đọc soát,
                đồng thời AI bắt đầu phân tích nội dung.
              </p>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col">
            <div className="bg-white border-b border-gray-200 px-5 py-3 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-bold text-gray-900 truncate">{selected.title}</h2>
                <p className="text-[11px] text-gray-400 mt-0.5">{selected.refNo} · {selected.origin} · {selected.date}</p>
              </div>
              <button
                onClick={runSummary}
                disabled={generating}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-purple-700 disabled:opacity-70"
              >
                {generating ? (
                  <motion.span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8 }} />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {generating ? "Đang tóm tắt..." : summaryReady ? "Phân tích lại" : "Tóm tắt văn bản"}
              </button>
            </div>

            <div className="flex-1 overflow-hidden grid grid-cols-1 grid-rows-[minmax(0,1.15fr)_minmax(300px,0.85fr)] 2xl:grid-cols-[minmax(520px,1.45fr)_minmax(360px,0.8fr)] 2xl:grid-rows-1">
              <div className="overflow-y-auto border-r border-gray-200">
                <FullDocument document={selected} />
              </div>
              <div className="overflow-y-auto p-4 sm:p-5">
                <AnimatePresence mode="wait">
                  {generating ? (
                    <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="bg-white border border-purple-200 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-5">
                        <motion.div className="w-10 h-10 border-4 border-purple-100 border-t-purple-600 rounded-full" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9 }} />
                        <div><p className="text-sm font-bold text-gray-900">AI đang đọc toàn văn</p><p className="text-xs text-gray-400 mt-0.5">Trích xuất nội dung, ý chính và khuyến nghị...</p></div>
                      </div>
                      <div className="space-y-3">
                        {[92, 78, 85, 60, 72].map((width, index) => (
                          <motion.div key={width} className="h-3 bg-purple-100 rounded-full" style={{ width: `${width}%` }}
                            animate={{ opacity: [0.35, 1, 0.35] }} transition={{ repeat: Infinity, duration: 1.2, delay: index * 0.12 }} />
                        ))}
                      </div>
                    </motion.div>
                  ) : summaryReady ? (
                    <motion.div key="summary" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-2"><Bot className="w-4 h-4 text-purple-600" /><h3 className="font-bold text-sm text-gray-900">Kết quả tóm tắt AI</h3></div>
                          <button onClick={copySummary} className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] ${copied ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                            {copied ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {copied ? "Đã sao chép" : "Sao chép"}
                          </button>
                        </div>
                        <div className="p-4 space-y-5">
                          <div><p className="summary-label">Tóm tắt nội dung</p><p className="text-sm text-gray-700 leading-relaxed">{selected.summary}</p></div>
                          <div>
                            <p className="summary-label">Các điểm chính</p>
                            <ul className="space-y-2">
                              {selected.keyPoints.map((point) => <li key={point} className="flex gap-2 text-sm text-gray-700 leading-relaxed"><span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 shrink-0" />{point}</li>)}
                            </ul>
                          </div>
                          <div className="bg-green-50 border border-green-100 rounded-xl p-3">
                            <p className="text-xs font-bold text-green-700 flex items-center gap-1.5"><Sparkles className="w-3 h-3" /> Khuyến nghị</p>
                            <p className="text-sm text-green-800 mt-1.5 leading-relaxed">{selected.recommendation}</p>
                          </div>
                          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-xs text-gray-400">Độ tin cậy: <strong className="text-purple-600">{selected.confidence}%</strong></span>
                            <div className="flex gap-1">
                              <button onClick={() => setFeedback("up")} className={`p-1.5 rounded-lg ${feedback === "up" ? "bg-green-100 text-green-600" : "text-gray-400 hover:bg-gray-100"}`}><ThumbsUp className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setFeedback("down")} className={`p-1.5 rounded-lg ${feedback === "down" ? "bg-red-100 text-red-600" : "text-gray-400 hover:bg-gray-100"}`}><ThumbsDown className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
