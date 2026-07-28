import { useState } from "react";
import { motion } from "motion/react";
import { Building2, Calendar, Download, Edit2, Eye, FileText, Gauge, Save, User, X } from "lucide-react";
import { DocumentPaper } from "../documents/DocumentDetailPage";

interface Task {
  id: string;
  docNo: string;
  title: string;
  type: string;
  issuer: string;
  date: string;
  summary: string;
  assignee: string;
  due: string;
  status: "processing" | "completed" | "overdue" | "pending";
  progress: number;
}

const STAFF = ["Nguyễn T. Cường", "Lê V. Chiến", "Trần T. Mai"];

const INIT_TASKS: Task[] = [
  {
    id: "1", docNo: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB",
    type: "Công văn", issuer: "Bộ Thông tin và Truyền thông", date: "10/06/2024",
    summary: "Hướng dẫn triển khai phần mềm quản lý văn bản điện tử, chuẩn hóa quy trình tiếp nhận, xử lý và phát hành văn bản trên môi trường số.",
    assignee: "Lê V. Chiến", due: "12/06", status: "processing", progress: 60,
  },
  {
    id: "2", docNo: "ĐT-2024/149", title: "Đề nghị phê duyệt đầu tư CNTT",
    type: "Tờ trình", issuer: "Sở Kế hoạch và Đầu tư", date: "09/06/2024",
    summary: "Đề nghị xem xét, phê duyệt chủ trương đầu tư hạ tầng công nghệ thông tin phục vụ chương trình chuyển đổi số của đơn vị.",
    assignee: "Nguyễn T. Cường", due: "14/06", status: "processing", progress: 30,
  },
  {
    id: "3", docNo: "ĐT-2024/148", title: "Kế hoạch đào tạo chuyển đổi số",
    type: "Kế hoạch", issuer: "Sở Nội vụ", date: "07/06/2024",
    summary: "Tổ chức các lớp bồi dưỡng kỹ năng số, khai thác dữ liệu và sử dụng hệ thống quản lý văn bản cho cán bộ, công chức.",
    assignee: "Lê V. Chiến", due: "10/06", status: "overdue", progress: 80,
  },
  {
    id: "4", docNo: "ĐT-2024/146", title: "Quy định bảo mật thông tin nội bộ",
    type: "Quy định", issuer: "Phòng Công nghệ thông tin", date: "06/06/2024",
    summary: "Quy định trách nhiệm bảo vệ tài khoản, dữ liệu, thiết bị và quy trình xử lý sự cố an toàn thông tin trong toàn đơn vị.",
    assignee: "Nguyễn T. Cường", due: "14/06", status: "processing", progress: 50,
  },
  {
    id: "5", docNo: "ĐT-2024/143", title: "Báo cáo kết quả triển khai Q2/2024",
    type: "Báo cáo", issuer: "Văn thư đơn vị", date: "05/06/2024",
    summary: "Tổng hợp kết quả thực hiện nhiệm vụ quý II năm 2024, các chỉ tiêu đã hoàn thành và nội dung cần tiếp tục xử lý trong quý III.",
    assignee: "Lê V. Chiến", due: "11/06", status: "processing", progress: 90,
  },
  {
    id: "6", docNo: "ĐT-2024/138", title: "Công văn phối hợp liên cơ quan",
    type: "Công văn", issuer: "Sở Tư pháp", date: "01/06/2024",
    summary: "Đề nghị phối hợp xây dựng cơ sở dữ liệu pháp lý liên ngành và thống nhất đầu mối chia sẻ thông tin giữa các cơ quan.",
    assignee: "Trần T. Mai", due: "08/06", status: "completed", progress: 100,
  },
  {
    id: "7", docNo: "ĐT-2024/135", title: "Đề xuất nâng cấp hạ tầng CNTT",
    type: "Tờ trình", issuer: "Phòng Công nghệ thông tin", date: "30/05/2024",
    summary: "Đề xuất nâng cấp máy chủ, thiết bị mạng và hệ thống sao lưu nhằm bảo đảm năng lực vận hành, an toàn và tính liên tục của dịch vụ.",
    assignee: "Nguyễn T. Cường", due: "07/06", status: "completed", progress: 100,
  },
];

const statusColor: Record<string, string> = {
  processing: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  overdue: "bg-red-100 text-red-600",
  pending: "bg-gray-100 text-gray-600",
};

const statusLabel: Record<string, string> = {
  processing: "Đang xử lý",
  completed: "Hoàn thành",
  overdue: "Quá hạn",
  pending: "Chờ xử lý",
};

export default function TeamManagement() {
  const [tasks, setTasks] = useState<Task[]>(INIT_TASKS);
  const [editing, setEditing] = useState<string | null>(null);
  const [editAssignee, setEditAssignee] = useState("");
  const [editDue, setEditDue] = useState("");
  const [filterStaff, setFilterStaff] = useState("all");
  const [detailTask, setDetailTask] = useState<Task | null>(null);

  const startEdit = (t: Task) => {
    setEditing(t.id);
    setEditAssignee(t.assignee);
    setEditDue(t.due);
  };

  const saveEdit = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, assignee: editAssignee, due: editDue } : t));
    setEditing(null);
  };

  const staffStats = STAFF.map(s => ({
    name: s,
    total: tasks.filter(t => t.assignee === s).length,
    done: tasks.filter(t => t.assignee === s && t.status === "completed").length,
    overdue: tasks.filter(t => t.assignee === s && t.status === "overdue").length,
  }));

  const filtered = filterStaff === "all" ? tasks : tasks.filter(t => t.assignee === filterStaff);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div className="mb-6" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-xl font-bold text-gray-900">Phân công & Theo dõi tiến độ</h1>
        <p className="text-gray-500 text-sm mt-0.5">Phân công nhân viên xử lý · Theo dõi deadline · Quản lý tiến độ</p>
      </motion.div>

      {/* Staff cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {staffStats.map((s, i) => (
          <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}
            className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md ${filterStaff === s.name ? "border-blue-400 bg-blue-50/30" : "border-gray-200"}`}
            onClick={() => setFilterStaff(filterStaff === s.name ? "all" : s.name)}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">{s.name.charAt(0)}</div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{s.name}</p>
                <p className="text-xs text-gray-400">{s.total} công việc được giao</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-1 text-center p-2 bg-gray-50 rounded-lg">
                <p className="text-lg font-bold text-blue-600">{s.total - s.done}</p>
                <p className="text-[10px] text-gray-500">Đang xử lý</p>
              </div>
              <div className="flex-1 text-center p-2 bg-green-50 rounded-lg">
                <p className="text-lg font-bold text-green-600">{s.done}</p>
                <p className="text-[10px] text-gray-500">Hoàn thành</p>
              </div>
              <div className="flex-1 text-center p-2 bg-red-50 rounded-lg">
                <p className="text-lg font-bold text-red-600">{s.overdue}</p>
                <p className="text-[10px] text-gray-500">Quá hạn</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-sm font-medium text-gray-700">Lọc:</span>
        <button onClick={() => setFilterStaff("all")}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium ${filterStaff === "all" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>
          Tất cả
        </button>
        {STAFF.map(s => (
          <button key={s} onClick={() => setFilterStaff(s)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium ${filterStaff === s ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>
            {s.split(" ").slice(-1)[0]}
          </button>
        ))}
      </div>

      {/* Task table */}
      <motion.div className="bg-white rounded-xl border border-gray-200 overflow-hidden"
        initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100">
              <th className="text-left px-5 py-3 font-medium">Số hiệu</th>
              <th className="text-left px-4 py-3 font-medium">Tiêu đề</th>
              <th className="text-left px-4 py-3 font-medium">Phân công</th>
              <th className="text-left px-4 py-3 font-medium">Tiến độ</th>
              <th className="text-left px-4 py-3 font-medium">Hạn xử lý</th>
              <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
              <th className="text-left px-4 py-3 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(task => (
              <tr key={task.id} className={`border-t border-gray-50 hover:bg-gray-50/50 ${task.status === "overdue" ? "bg-red-50/20" : ""}`}>
                <td className="px-5 py-3 font-mono text-xs text-blue-600 font-semibold">{task.docNo}</td>
                <td className="px-4 py-3 text-xs text-gray-800 max-w-xs truncate">{task.title}</td>
                <td className="px-4 py-3 text-xs">
                  {editing === task.id ? (
                    <select value={editAssignee} onChange={e => setEditAssignee(e.target.value)}
                      className="border border-gray-200 rounded px-2 py-1 text-xs w-36">
                      {STAFF.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-[10px] font-bold">{task.assignee.charAt(0)}</div>
                      <span className="text-gray-700">{task.assignee}</span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden w-20">
                      <div className={`h-full rounded-full transition-all ${task.progress === 100 ? "bg-green-500" : task.status === "overdue" ? "bg-red-400" : "bg-blue-500"}`}
                        style={{ width: `${task.progress}%` }} />
                    </div>
                    <span className="text-xs text-gray-500">{task.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs">
                  {editing === task.id ? (
                    <input value={editDue} onChange={e => setEditDue(e.target.value)} className="border border-gray-200 rounded px-2 py-1 text-xs w-20" />
                  ) : (
                    <span className={`flex items-center gap-1 ${task.status === "overdue" ? "text-red-500 font-medium" : "text-gray-500"}`}>
                      <Calendar className="w-3 h-3" />{task.due}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[task.status]}`}>{statusLabel[task.status]}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => setDetailTask(task)}
                      className="p-1.5 border border-gray-200 text-gray-500 rounded-lg hover:bg-blue-50 hover:text-blue-600"
                      title={`Xem toàn văn ${task.docNo}`}>
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    {editing === task.id ? (
                      <button onClick={() => saveEdit(task.id)} className="text-xs bg-blue-600 text-white px-2 py-1.5 rounded-lg hover:bg-blue-700 flex items-center gap-1">
                        <Save className="w-3 h-3" /> Lưu
                      </button>
                    ) : (
                      <button onClick={() => startEdit(task)} className="text-xs border border-gray-200 text-gray-600 px-2 py-1.5 rounded-lg hover:bg-gray-50 flex items-center gap-1">
                        <Edit2 className="w-3 h-3" /> Sửa
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {detailTask && (
        <div className="document-reader-shell fixed inset-0 z-50 bg-gray-100 overflow-y-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-full">
            <div className="document-reader-header sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
                <button
                  onClick={() => setDetailTask(null)}
                  className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl"
                  title="Đóng trang đọc văn bản"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-mono font-semibold text-blue-600">{detailTask.docNo}</p>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${statusColor[detailTask.status]}`}>
                      {statusLabel[detailTask.status]}
                    </span>
                  </div>
                  <h2 className="font-bold text-gray-900 mt-0.5 truncate">{detailTask.title}</h2>
                </div>
                <button className="hidden sm:flex items-center gap-2 px-3.5 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">
                  <Download className="w-4 h-4" /> Tải xuống
                </button>
              </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
              <DocumentPaper
                refNo={detailTask.docNo}
                title={detailTask.title}
                issuer={detailTask.issuer}
                date={detailTask.date}
                type={detailTask.type}
                summary={detailTask.summary}
              />

              <aside className="space-y-4 xl:sticky xl:top-24">
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-gray-900">Công văn đang xử lý</h3>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex gap-2">
                      <FileText className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Số hiệu · Loại văn bản</p>
                        <p className="font-medium text-gray-800">{detailTask.docNo} · {detailTask.type}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Cơ quan ban hành</p>
                        <p className="font-medium text-gray-800">{detailTask.issuer}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Ngày văn bản</p>
                        <p className="font-medium text-gray-800">{detailTask.date}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="font-semibold text-sm text-gray-900">Chi tiết phân công</h3>
                  <div className="flex gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <div><p className="text-xs text-gray-400">Cán bộ xử lý</p><p className="font-medium text-gray-800">{detailTask.assignee}</p></div>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <div><p className="text-xs text-gray-400">Hạn xử lý</p><p className="font-medium text-gray-800">{detailTask.due}/2024</p></div>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <Gauge className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-400">Tiến độ thực hiện</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="h-2 bg-gray-200 rounded-full flex-1 overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${detailTask.progress}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-blue-600">{detailTask.progress}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="font-semibold text-sm text-gray-900 mb-4">Mốc xử lý</h3>
                  <div className="space-y-4 text-xs">
                    <div className="flex gap-3"><div className="w-2.5 h-2.5 mt-1 bg-green-500 rounded-full shrink-0" /><div><p className="font-medium text-gray-800">Đã tiếp nhận công văn</p><p className="text-gray-400 mt-0.5">Văn thư phòng ban</p></div></div>
                    <div className="flex gap-3"><div className="w-2.5 h-2.5 mt-1 bg-blue-500 rounded-full shrink-0" /><div><p className="font-medium text-gray-800">Đã phân công cán bộ</p><p className="text-gray-400 mt-0.5">{detailTask.assignee}</p></div></div>
                    <div className="flex gap-3"><div className={`w-2.5 h-2.5 mt-1 rounded-full shrink-0 ${detailTask.status === "completed" ? "bg-green-500" : "bg-amber-500"}`} /><div><p className="font-medium text-gray-800">{detailTask.status === "completed" ? "Đã hoàn thành" : "Đang thực hiện"}</p><p className="text-gray-400 mt-0.5">Tiến độ {detailTask.progress}%</p></div></div>
                  </div>
                </div>
              </aside>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
