import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, FileText, FileInput, FileOutput, Users, Settings,
  Shield, PenTool, CheckSquare, Award, ClipboardList, LogOut, Bell,
  Search, ChevronDown, Menu, X, Building2, BookOpen, BarChart2,
  AlertTriangle, Stamp
} from "lucide-react";

const navGroups = [
  {
    label: "Tổng quan",
    items: [
      { to: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard" },
    ]
  },
  {
    label: "Quản lý văn bản",
    items: [
      { to: "/documents/incoming", icon: <FileInput className="w-4 h-4" />, label: "Văn bản đến" },
      { to: "/documents/outgoing", icon: <FileOutput className="w-4 h-4" />, label: "Văn bản đi" },
      { to: "/documents/archive", icon: <BookOpen className="w-4 h-4" />, label: "Lưu trữ" },
      { to: "/workflow", icon: <ClipboardList className="w-4 h-4" />, label: "Quy trình phê duyệt" },
    ]
  },
  {
    label: "Chữ ký số",
    items: [
      { to: "/signature/profiles", icon: <PenTool className="w-4 h-4" />, label: "Hồ sơ chữ ký" },
      { to: "/signature/library", icon: <Stamp className="w-4 h-4" />, label: "Thư viện chữ ký" },
      { to: "/signature/placement", icon: <FileText className="w-4 h-4" />, label: "Đặt chữ ký" },
      { to: "/signature/validation", icon: <CheckSquare className="w-4 h-4" />, label: "Xác thực chữ ký" },
      { to: "/signature/certificates", icon: <Award className="w-4 h-4" />, label: "Chứng thư số" },
      { to: "/signature/preview", icon: <Shield className="w-4 h-4" />, label: "Xem PDF đã ký" },
    ]
  },
  {
    label: "Quản trị",
    items: [
      { to: "/admin/users", icon: <Users className="w-4 h-4" />, label: "Quản lý người dùng" },
      { to: "/admin/departments", icon: <Building2 className="w-4 h-4" />, label: "Phòng ban" },
      { to: "/admin/audit", icon: <AlertTriangle className="w-4 h-4" />, label: "Nhật ký hệ thống" },
      { to: "/admin/reports", icon: <BarChart2 className="w-4 h-4" />, label: "Báo cáo" },
      { to: "/admin/settings", icon: <Settings className="w-4 h-4" />, label: "Cấu hình" },
    ]
  }
];

const userRole = "Lãnh đạo đơn vị";
const userName = "Nguyễn Văn A";

export default function Layout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const notifications = [
    { id: 1, text: "Văn bản CV-2024/001 cần phê duyệt", time: "5 phút trước", unread: true },
    { id: 2, text: "Chứng thư số sắp hết hạn (30 ngày)", time: "1 giờ trước", unread: true },
    { id: 3, text: "Quy trình #45 đã hoàn thành", time: "2 giờ trước", unread: false },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            className="w-60 bg-gray-900 text-white flex flex-col h-full z-30 overflow-hidden flex-shrink-0"
            initial={{ x: -240, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -240, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Logo */}
            <div className="px-4 py-4 border-b border-gray-700 flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold">eOffice Pro</div>
                <div className="text-gray-400 text-xs">v2.4.1</div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-4 text-sm">
              {navGroups.map((group) => (
                <div key={group.label}>
                  <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-2 mb-1.5">{group.label}</div>
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-lg mb-0.5 transition-colors text-sm ${
                          isActive
                            ? "bg-blue-600 text-white"
                            : "text-gray-300 hover:bg-gray-700 hover:text-white"
                        }`
                      }
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              ))}
            </nav>

            {/* User info */}
            <div className="px-3 py-3 border-t border-gray-700">
              <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-gray-700 cursor-pointer">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {userName.split(" ").pop()?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{userName}</div>
                  <div className="text-gray-400 text-xs truncate">{userRole}</div>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 z-20">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 max-w-md">
            <Search className="w-4 h-4 text-gray-400" />
            <input placeholder="Tìm kiếm văn bản, quy trình..." className="bg-transparent text-sm outline-none flex-1 placeholder-gray-400" />
          </div>

          <div className="flex-1" />

          {/* Notifications */}
          <div className="relative">
            <button onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
              className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-10 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
                >
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-semibold text-sm">Thông báo</span>
                    <span className="text-xs text-blue-600 cursor-pointer">Đánh dấu đã đọc</span>
                  </div>
                  {notifications.map(n => (
                    <div key={n.id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer ${n.unread ? "bg-blue-50/30" : ""}`}>
                      <div className="flex items-start gap-2">
                        {n.unread && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
                        <div className={!n.unread ? "ml-3" : ""}>
                          <p className="text-sm text-gray-700">{n.text}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="px-4 py-2 text-center text-sm text-blue-600 cursor-pointer hover:bg-gray-50">
                    Xem tất cả
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User menu */}
          <div className="relative">
            <button onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100">
              <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {userName.split(" ").pop()?.charAt(0)}
              </div>
              <span className="text-sm font-medium text-gray-700">{userName.split(" ").pop()}</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            <AnimatePresence>
              {userOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-10 w-52 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
                >
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="font-semibold text-sm text-gray-800">{userName}</div>
                    <div className="text-xs text-gray-500">{userRole}</div>
                  </div>
                  <div className="py-1">
                    <button className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <Settings className="w-4 h-4" /> Cài đặt tài khoản
                    </button>
                    <button
                      onClick={() => navigate("/")}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                      <LogOut className="w-4 h-4" /> Đăng xuất
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
