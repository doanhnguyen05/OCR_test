import { useState } from "react";
import { motion } from "motion/react";
import { Eye, FileText, Save } from "lucide-react";
import { useNavigate } from "react-router";
import { INBOUND_STATUS_LABELS, PRIORITY_LABELS, useDocuments } from "../../context/DocumentContext";
import type { InboundStatus } from "../../context/DocumentContext";
import { useRole } from "../../context/RoleContext";
import { isSameDepartment } from "../../utils/departmentIdentity";

const priorityColor: Record<string, string> = {
  khan: "bg-red-100 text-red-700",
  quan_trong: "bg-orange-100 text-orange-700",
  thuong: "bg-gray-100 text-gray-600",
};

const statusColor: Record<string, string> = {
  DA_CHUYEN_XU_LY: "bg-amber-100 text-amber-700",
  CHO_PHAN_CONG: "bg-indigo-100 text-indigo-700",
  DANG_XU_LY: "bg-blue-100 text-blue-700",
  CHO_DUYET_KET_QUA: "bg-cyan-100 text-cyan-700",
  CHO_DUYET_LD: "bg-purple-100 text-purple-700",
  HOAN_TAT: "bg-green-100 text-green-700",
};

const FILTER_OPTIONS: { key: InboundStatus | "all"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "DA_CHUYEN_XU_LY", label: "Chờ ghi sổ cấp 2" },
  { key: "CHO_PHAN_CONG", label: "Đã chuyển Trưởng phòng" },
  { key: "DANG_XU_LY", label: "Chuyên viên đang xử lý" },
  { key: "HOAN_TAT", label: "Hoàn tất" },
];

const TRACKED_STATUSES: InboundStatus[] = [
  "DA_CHUYEN_XU_LY",
  "CHO_PHAN_CONG",
  "DANG_XU_LY",
  "CHO_DUYET_KET_QUA",
  "CHO_DUYET_LD",
  "HOAN_TAT",
  "LUU_TRU",
];

export default function DeptIncoming() {
  const navigate = useNavigate();
  const { inbound } = useDocuments();
  const { user } = useRole();
  const [filter, setFilter] = useState<InboundStatus | "all">("all");

  const relevantDocs = inbound.filter(document =>
    isSameDepartment(document.assignedDept, user?.dept) &&
    TRACKED_STATUSES.includes(document.current_status)
  );
  const filtered = filter === "all"
    ? relevantDocs
    : relevantDocs.filter(document => document.current_status === filter);
  const pendingCount = relevantDocs.filter(document => document.current_status === "DA_CHUYEN_XU_LY").length;

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 sm:px-6 py-4 bg-white border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-gray-900">Ghi sổ văn bản phòng ban · Cấp 2</h1>
              <p className="text-gray-500 text-xs mt-0.5">
                Nhận từ sổ cấp 1 → Ghi sổ cấp 2 → Chuyển Trưởng phòng phân công
              </p>
            </div>
            <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-700">
              Văn thư phòng ban không phân công Chuyên viên
            </div>
          </div>
        </div>

        <div className="flex gap-1 px-4 sm:px-6 py-3 bg-white border-b border-gray-100 flex-wrap">
          {FILTER_OPTIONS.map(({ key, label }) => {
            const count = key === "all"
              ? relevantDocs.length
              : relevantDocs.filter(document => document.current_status === key).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  filter === key ? "bg-teal-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {label}
                {key === "DA_CHUYEN_XU_LY" && pendingCount > 0
                  ? <span className="ml-1 bg-red-500 text-white rounded-full text-[10px] px-1.5">{pendingCount}</span>
                  : <span className={`ml-1 text-[10px] ${filter === key ? "text-white/70" : "text-gray-400"}`}>{count}</span>
                }
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Không có công văn nào trong phạm vi {user?.dept}</p>
            </div>
          ) : (
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100 sticky top-0">
                  <th className="text-left px-5 py-3 font-medium">Số ký hiệu</th>
                  <th className="text-left px-4 py-3 font-medium">Trích yếu</th>
                  <th className="text-left px-4 py-3 font-medium">Sổ cấp 1</th>
                  <th className="text-left px-4 py-3 font-medium">Sổ cấp 2</th>
                  <th className="text-left px-4 py-3 font-medium">Chuyên viên</th>
                  <th className="text-left px-4 py-3 font-medium">Độ khẩn</th>
                  <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                  <th className="text-left px-4 py-3 font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((document, index) => (
                  <motion.tr
                    key={document.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => navigate(`/vtpb/documents/incoming/${document.id}`)}
                    className="border-t border-gray-50 hover:bg-teal-50/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-teal-700 font-semibold">{document.refNo}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-gray-800 max-w-[260px]">{document.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{document.from} · {document.receivedDate || document.date}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{document.bookEntryNo || "—"}</td>
                    <td className="px-4 py-3 text-xs font-mono font-semibold text-indigo-700">{document.deptBookEntryNo || "Chưa ghi"}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{document.assignedStaff || "Chưa phân công"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[document.priority]}`}>
                        {PRIORITY_LABELS[document.priority]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[document.current_status] || "bg-gray-100 text-gray-600"}`}>
                        {INBOUND_STATUS_LABELS[document.current_status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={event => {
                          event.stopPropagation();
                          navigate(`/vtpb/documents/incoming/${document.id}`);
                        }}
                        className={`text-xs px-3 py-1.5 rounded-lg inline-flex items-center gap-1 font-medium ${
                          document.current_status === "DA_CHUYEN_XU_LY"
                            ? "bg-teal-600 text-white hover:bg-teal-700"
                            : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {document.current_status === "DA_CHUYEN_XU_LY"
                          ? <><Save className="w-3 h-3" /> Ghi sổ cấp 2</>
                          : <><Eye className="w-3 h-3" /> Xem</>
                        }
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
