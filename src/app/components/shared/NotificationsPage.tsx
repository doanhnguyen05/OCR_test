import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  Bot,
  CheckCheck,
  Clock3,
  FileCheck2,
  FileText,
  ShieldAlert,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useRole } from "../../context/RoleContext";

type NotificationType = "document" | "ai" | "deadline" | "security" | "system";

interface NotificationItem {
  id: number;
  title: string;
  description: string;
  time: string;
  type: NotificationType;
  unread: boolean;
  target?: string;
  roles?: string[];
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: "Công văn CV-2024/058 đang chờ phê duyệt",
    description: "Văn bản đề nghị phê duyệt đầu tư hạ tầng CNTT đã được Trưởng phòng chuyển đến.",
    time: "5 phút trước",
    type: "document",
    unread: true,
    target: "/ld/documents/outgoing/ob3",
    roles: ["ld"],
  },
  {
    id: 2,
    title: "Có công văn đến mới cần tiếp nhận",
    description: "Thông báo lịch họp tháng 6/2024 vừa được cập nhật vào sổ đến.",
    time: "18 phút trước",
    type: "document",
    unread: true,
    target: "/vtdv/documents/incoming/ib2",
    roles: ["vtdv"],
  },
  {
    id: 3,
    title: "OCR hoàn thành 3 văn bản",
    description: "Hệ thống đã trích xuất metadata. Vui lòng soát lại trước khi ghi sổ.",
    time: "1 giờ trước",
    type: "ai",
    unread: true,
    target: "/vtdv/documents?direction=incoming&queue=actionable",
    roles: ["vtdv", "admin"],
  },
  {
    id: 4,
    title: "Nhiệm vụ sắp đến hạn xử lý",
    description: "Công văn ĐT-2024/152 còn 01 ngày trước hạn hoàn thành.",
    time: "2 giờ trước",
    type: "deadline",
    unread: true,
    target: "/tp/documents/incoming/ib1",
    roles: ["tp", "vtpb", "cv"],
  },
  {
    id: 5,
    title: "Chứng thư số sắp hết hạn",
    description: "Chứng thư của Lê V. Chiến sẽ hết hạn trong 30 ngày. Cần thực hiện gia hạn.",
    time: "Hôm nay, 08:15",
    type: "security",
    unread: false,
    target: "/admin/certificates",
    roles: ["admin"],
  },
  {
    id: 6,
    title: "Công văn đã được chuyển đến phòng",
    description: "Kết quả khảo sát chuyển đổi số Q2 đã được lãnh đạo giao Phòng CNTT xử lý.",
    time: "Hôm qua, 16:40",
    type: "document",
    unread: false,
    target: "/vtpb/documents/incoming/ib3",
    roles: ["vtpb", "tp"],
  },
  {
    id: 7,
    title: "Bảo trì hệ thống định kỳ",
    description: "Hệ thống dự kiến bảo trì từ 22:00 đến 23:00 thứ Bảy tuần này.",
    time: "2 ngày trước",
    type: "system",
    unread: false,
  },
];

const typeConfig: Record<NotificationType, { label: string; color: string; icon: typeof Bell }> = {
  document: { label: "Công văn", color: "bg-blue-100 text-blue-600", icon: FileText },
  ai: { label: "AI & OCR", color: "bg-purple-100 text-purple-600", icon: Bot },
  deadline: { label: "Tiến độ", color: "bg-orange-100 text-orange-600", icon: Clock3 },
  security: { label: "Chứng thư", color: "bg-red-100 text-red-600", icon: ShieldAlert },
  system: { label: "Hệ thống", color: "bg-gray-100 text-gray-600", icon: AlertTriangle },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { user } = useRole();
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const eligible = useMemo(
    () => notifications.filter((item) => !item.roles || (user && item.roles.includes(user.role))),
    [notifications, user],
  );
  const visible = filter === "all" ? eligible : eligible.filter((item) => item.unread);
  const unreadCount = eligible.filter((item) => item.unread).length;

  const openNotification = (item: NotificationItem) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === item.id ? { ...notification, unread: false } : notification,
      ),
    );
    if (item.target) navigate(item.target);
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <motion.div initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Tất cả thông báo</h1>
            <p className="text-sm text-gray-500 mt-1">
              Cập nhật công văn, tiến độ, OCR và cảnh báo hệ thống dành cho {user?.position.toLowerCase()}.
            </p>
          </div>
          <button
            onClick={() => setNotifications((current) => current.map((item) => ({ ...item, unread: false })))}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
          >
            <CheckCheck className="w-4 h-4" /> Đánh dấu tất cả đã đọc
          </button>
        </div>
      </motion.div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}
          >
            Tất cả ({eligible.length})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${filter === "unread" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}
          >
            Chưa đọc ({unreadCount})
          </button>
        </div>

        {visible.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl mx-auto flex items-center justify-center">
              <FileCheck2 className="w-7 h-7" />
            </div>
            <p className="text-sm font-semibold text-gray-700 mt-4">Không có thông báo chưa đọc</p>
            <p className="text-xs text-gray-400 mt-1">Bạn đã cập nhật đầy đủ các thông tin mới.</p>
          </div>
        ) : (
          <div>
            {visible.map((item, index) => {
              const config = typeConfig[item.type];
              const Icon = config.icon;
              return (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.035 }}
                  onClick={() => openNotification(item)}
                  className={`w-full px-4 sm:px-5 py-4 border-b border-gray-100 last:border-b-0 flex items-start gap-3 text-left hover:bg-gray-50 transition-colors ${
                    item.unread ? "bg-blue-50/40" : ""
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${config.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-sm ${item.unread ? "font-bold text-gray-900" : "font-medium text-gray-800"}`}>{item.title}</p>
                      {item.unread && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed mt-1">{item.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px]">
                      <span className="text-gray-400">{item.time}</span>
                      <span className={`px-2 py-0.5 rounded-full ${config.color}`}>{config.label}</span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
