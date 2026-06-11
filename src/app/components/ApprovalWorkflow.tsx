import { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle, Clock, AlertCircle, ChevronRight, FileText, User, MessageSquare, ArrowRight, X } from "lucide-react";

const workflows = [
  {
    id: "WF-2024-058",
    docId: "CV-2024/058",
    docTitle: "Triển khai hệ thống chữ ký số",
    type: "Văn bản đi",
    priority: "Khẩn",
    startDate: "08/06/2024",
    currentStep: 3,
    steps: [
      { id: 1, name: "Soạn thảo", actor: "Trần Thị B", role: "Văn thư đơn vị", date: "08/06/2024 08:30", status: "done", note: "Đã soạn thảo và kiểm tra nội dung." },
      { id: 2, name: "Trưởng phòng duyệt", actor: "Lê Văn C", role: "Trưởng phòng CNTT", date: "09/06/2024 10:15", status: "done", note: "Đã xem xét và phê duyệt nội dung." },
      { id: 3, name: "Lãnh đạo phê duyệt", actor: "Nguyễn Văn A", role: "Giám đốc", date: "10/06/2024 14:00", status: "current", note: "" },
      { id: 4, name: "Ký số", actor: "Nguyễn Văn A", role: "Giám đốc", date: "", status: "pending", note: "" },
      { id: 5, name: "Phát hành", actor: "Trần Thị B", role: "Văn thư đơn vị", date: "", status: "pending", note: "" },
      { id: 6, name: "Lưu trữ", actor: "Hệ thống", role: "eOffice Pro", date: "", status: "pending", note: "" },
    ]
  },
  {
    id: "WF-2024-057",
    docId: "QĐ-2024/012",
    docTitle: "Quyết định bổ nhiệm nhân sự",
    type: "Văn bản đi",
    priority: "Thường",
    startDate: "05/06/2024",
    currentStep: 5,
    steps: [
      { id: 1, name: "Soạn thảo", actor: "Phạm Thị D", role: "Phòng Nhân sự", date: "05/06/2024", status: "done", note: "" },
      { id: 2, name: "Trưởng phòng duyệt", actor: "Hồ Văn E", role: "Trưởng phòng NS", date: "06/06/2024", status: "done", note: "" },
      { id: 3, name: "Lãnh đạo phê duyệt", actor: "Nguyễn Văn A", role: "Giám đốc", date: "07/06/2024", status: "done", note: "Đã phê duyệt." },
      { id: 4, name: "Ký số", actor: "Nguyễn Văn A", role: "Giám đốc", date: "08/06/2024", status: "done", note: "" },
      { id: 5, name: "Phát hành", actor: "Trần Thị B", role: "Văn thư đơn vị", date: "09/06/2024", status: "current", note: "" },
      { id: 6, name: "Lưu trữ", actor: "Hệ thống", role: "eOffice Pro", date: "", status: "pending", note: "" },
    ]
  }
];

const statusConf = {
  done: { icon: <CheckCircle className="w-5 h-5" />, color: "text-green-600", bg: "bg-green-100", line: "bg-green-400" },
  current: { icon: <Clock className="w-5 h-5" />, color: "text-blue-600", bg: "bg-blue-100", line: "bg-gray-200" },
  pending: { icon: <div className="w-2 h-2 bg-gray-300 rounded-full" />, color: "text-gray-400", bg: "bg-gray-100", line: "bg-gray-200" },
};

export default function ApprovalWorkflow() {
  const [selectedWF, setSelectedWF] = useState(workflows[0]);
  const [comment, setComment] = useState("");

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Quy trình phê duyệt</h1>
        <p className="text-gray-500 text-sm mt-0.5">Theo dõi tiến trình xử lý và phê duyệt văn bản</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* WF list */}
        <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
          initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="px-4 py-3.5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Quy trình đang xử lý</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {workflows.map((wf) => (
              <button
                key={wf.id}
                onClick={() => setSelectedWF(wf)}
                className={`w-full text-left px-4 py-3.5 hover:bg-gray-50 transition-colors ${selectedWF.id === wf.id ? "bg-blue-50 border-r-2 border-blue-600" : ""}`}
              >
                <div className="flex items-start justify-between mb-1">
                  <span className="font-mono text-xs text-gray-500">{wf.docId}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${wf.priority === "Khẩn" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"}`}>
                    {wf.priority}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-800 truncate mb-1">{wf.docTitle}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  <span>Bước {wf.currentStep}/{wf.steps.length}</span>
                  <span>·</span>
                  <span>{wf.startDate}</span>
                </div>
                {/* Mini progress bar */}
                <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${(wf.steps.filter(s => s.status === "done").length / wf.steps.length) * 100}%` }} />
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Timeline */}
        <motion.div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden"
          initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{selectedWF.docTitle}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{selectedWF.docId} · {selectedWF.type}</p>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Tiến độ: </span>
              <span className="font-semibold text-blue-600">
                {selectedWF.steps.filter(s => s.status === "done").length}/{selectedWF.steps.length} bước
              </span>
            </div>
          </div>

          <div className="p-6">
            {/* Timeline */}
            <div className="relative">
              {selectedWF.steps.map((step, i) => {
                const sc = statusConf[step.status as keyof typeof statusConf];
                const isLast = i === selectedWF.steps.length - 1;
                return (
                  <motion.div
                    key={step.id}
                    className="flex gap-4 mb-0"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    {/* Icon + line */}
                    <div className="flex flex-col items-center">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${sc.bg} ${sc.color} ${step.status === "current" ? "ring-2 ring-blue-300 ring-offset-2" : ""}`}>
                        {sc.icon}
                      </div>
                      {!isLast && <div className={`w-0.5 h-10 ${sc.line} mt-0.5`} />}
                    </div>

                    {/* Content */}
                    <div className={`flex-1 pb-8 ${isLast ? "pb-0" : ""}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className={`font-semibold text-sm ${step.status === "pending" ? "text-gray-400" : "text-gray-800"}`}>
                            {step.name}
                            {step.status === "current" && (
                              <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Đang xử lý</span>
                            )}
                          </div>
                          <div className={`flex items-center gap-1.5 mt-0.5 text-xs ${step.status === "pending" ? "text-gray-300" : "text-gray-500"}`}>
                            <User className="w-3 h-3" />
                            <span>{step.actor}</span>
                            <span>·</span>
                            <span>{step.role}</span>
                          </div>
                        </div>
                        {step.date && (
                          <span className="text-xs text-gray-400 flex-shrink-0">{step.date}</span>
                        )}
                      </div>
                      {step.note && (
                        <div className="mt-2 bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-600 flex items-start gap-2">
                          <MessageSquare className="w-3 h-3 mt-0.5 text-gray-400 flex-shrink-0" />
                          {step.note}
                        </div>
                      )}
                      {step.status === "current" && (
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            value={comment}
                            onChange={e => setComment(e.target.value)}
                            placeholder="Thêm ghi chú..."
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                          />
                          <button className="px-3 py-2 bg-green-600 text-white rounded-xl text-xs font-medium hover:bg-green-700 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Phê duyệt
                          </button>
                          <button className="px-3 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-medium hover:bg-red-100">
                            Từ chối
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
