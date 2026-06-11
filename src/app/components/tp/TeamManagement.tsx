import { useState } from "react";
import { motion } from "motion/react";
import { Users, Plus, CheckCircle, Clock, AlertTriangle, Calendar, Edit2, Save } from "lucide-react";

interface Task {
  id: string;
  docNo: string;
  title: string;
  assignee: string;
  due: string;
  status: "processing" | "completed" | "overdue" | "pending";
  progress: number;
}

const STAFF = ["Nguyễn T. Cường", "Lê V. Chiến", "Trần T. Mai"];

const INIT_TASKS: Task[] = [
  { id: "1", docNo: "ĐT-2024/152", title: "Hướng dẫn triển khai PM QLVB", assignee: "Lê V. Chiến", due: "12/06", status: "processing", progress: 60 },
  { id: "2", docNo: "ĐT-2024/149", title: "Đề nghị phê duyệt đầu tư CNTT", assignee: "Nguyễn T. Cường", due: "14/06", status: "processing", progress: 30 },
  { id: "3", docNo: "ĐT-2024/148", title: "Kế hoạch đào tạo chuyển đổi số", assignee: "Lê V. Chiến", due: "10/06", status: "overdue", progress: 80 },
  { id: "4", docNo: "ĐT-2024/146", title: "Quy định bảo mật thông tin nội bộ", assignee: "Nguyễn T. Cường", due: "14/06", status: "processing", progress: 50 },
  { id: "5", docNo: "ĐT-2024/143", title: "Báo cáo kết quả triển khai Q2/2024", assignee: "Lê V. Chiến", due: "11/06", status: "processing", progress: 90 },
  { id: "6", docNo: "ĐT-2024/138", title: "Công văn phối hợp liên cơ quan", assignee: "Trần T. Mai", due: "08/06", status: "completed", progress: 100 },
  { id: "7", docNo: "ĐT-2024/135", title: "Đề xuất nâng cấp hạ tầng CNTT", assignee: "Nguyễn T. Cường", due: "07/06", status: "completed", progress: 100 },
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
                  {editing === task.id ? (
                    <button onClick={() => saveEdit(task.id)} className="text-xs bg-blue-600 text-white px-2 py-1.5 rounded-lg hover:bg-blue-700 flex items-center gap-1">
                      <Save className="w-3 h-3" /> Lưu
                    </button>
                  ) : (
                    <button onClick={() => startEdit(task)} className="text-xs border border-gray-200 text-gray-600 px-2 py-1.5 rounded-lg hover:bg-gray-50 flex items-center gap-1">
                      <Edit2 className="w-3 h-3" /> Sửa
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
