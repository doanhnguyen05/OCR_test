import { useState, useEffect, useMemo } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, FileInput, FileOutput, Bot, PenTool,
  Bell, Search, Settings, BarChart2, Users, Shield, Award, ClipboardList,
  LogOut, ChevronDown, Menu, User, AlertTriangle, Building2,
  CheckSquare, UserCheck, FileSearch, Moon, Sun,
  Camera, X, Send, Sparkles, MessageSquare, GitBranch, Library
} from "lucide-react";
import { useRole, UserRole, ROLE_HOME, ROLE_LABELS } from "../../context/RoleContext";
import { useDocuments } from "../../context/DocumentContext";
import { isSameDepartment } from "../../utils/departmentIdentity";
import { canUserSignDocument } from "../../utils/signingAuthorization";
import { loadPermissionMatrix, RBAC_UPDATED_EVENT, type Permission } from "../../utils/rbac";

type NavItem = { to: string; icon: React.ReactNode; label: string; badge?: number; permission?: Permission };
type NavGroup = { label: string; items: NavItem[] };

const NAV_CONFIG: Record<UserRole, NavGroup[]> = {
  admin: [
    { label: "Tổng quan", items: [{ to: "/admin/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard & Báo cáo" }] },
    { label: "Văn bản & tra cứu", items: [
      { to: "/admin/documents", icon: <FileSearch className="w-4 h-4" />, label: "Quản lý công văn", permission: "documents.lookup" },
      { to: "/admin/signing-tracker", icon: <GitBranch className="w-4 h-4" />, label: "Theo dõi trình ký", permission: "signing.track" },
      { to: "/admin/published", icon: <Library className="w-4 h-4" />, label: "Văn bản đã phát hành", permission: "published.view" },
    ]},
    { label: "Quản trị hệ thống", items: [
      { to: "/admin/users", icon: <Users className="w-4 h-4" />, label: "Quản lý người dùng", permission: "users.manage" },
      { to: "/admin/roles", icon: <Shield className="w-4 h-4" />, label: "Phân quyền (RBAC)", permission: "roles.manage" },
      { to: "/admin/departments", icon: <Building2 className="w-4 h-4" />, label: "Phòng ban", permission: "departments.manage" },
    ]},
    { label: "Quản lý hệ thống", items: [
      { to: "/admin/ocr", icon: <Bot className="w-4 h-4" />, label: "Quản lý OCR", permission: "system.configure" },
      { to: "/admin/certificates", icon: <Award className="w-4 h-4" />, label: "Chứng thư số", permission: "system.configure" },
      { to: "/admin/audit", icon: <AlertTriangle className="w-4 h-4" />, label: "Nhật ký hệ thống", permission: "audit.view" },
      { to: "/admin/settings", icon: <Settings className="w-4 h-4" />, label: "Cấu hình hệ thống", permission: "system.configure" },
    ]},
  ],
  vtdv: [
    { label: "Tổng quan", items: [{ to: "/vtdv/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard" }] },
    { label: "Quản lý công văn", items: [
      { to: "/vtdv/receive", icon: <FileInput className="w-4 h-4" />, label: "Tiếp nhận & OCR AI", badge: 3, permission: "registry.level1" },
      { to: "/vtdv/documents", icon: <ClipboardList className="w-4 h-4" />, label: "Quản lý & Sổ cấp 1", permission: "documents.lookup" },
    ]},
    { label: "Tiện ích", items: [
      { to: "/vtdv/signing-tracker", icon: <GitBranch className="w-4 h-4" />, label: "Theo dõi trình ký", permission: "signing.track" },
      { to: "/vtdv/published", icon: <Library className="w-4 h-4" />, label: "Văn bản đã phát hành", permission: "published.view" },
      { to: "/vtdv/departments", icon: <Building2 className="w-4 h-4" />, label: "Danh bạ phòng ban", permission: "documents.lookup" },
      { to: "/vtdv/reports", icon: <BarChart2 className="w-4 h-4" />, label: "Báo cáo", permission: "documents.lookup" },
    ]},
  ],
  vtpb: [
    { label: "Tổng quan", items: [{ to: "/vtpb/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard" }] },
    { label: "Xử lý công văn", items: [
      { to: "/vtpb/documents", icon: <FileInput className="w-4 h-4" />, label: "Quản lý & Sổ cấp 2", badge: 5, permission: "registry.level2" },
    ]},
    { label: "Tra cứu", items: [
      { to: "/vtpb/signing-tracker", icon: <GitBranch className="w-4 h-4" />, label: "Theo dõi trình ký", permission: "signing.track" },
      { to: "/vtpb/published", icon: <Library className="w-4 h-4" />, label: "Văn bản đã phát hành", permission: "published.view" },
    ]},
  ],
  tp: [
    { label: "Tổng quan", items: [{ to: "/tp/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard" }] },
    { label: "Phê duyệt", items: [
      { to: "/tp/approve-incoming", icon: <FileInput className="w-4 h-4" />, label: "Duyệt công văn đến", badge: 4, permission: "documents.assign" },
      { to: "/tp/approve-outgoing", icon: <FileOutput className="w-4 h-4" />, label: "Duyệt công văn đi", badge: 2, permission: "department.approve" },
      { to: "/tp/sign", icon: <PenTool className="w-4 h-4" />, label: "Ký số được ủy quyền", badge: 2, permission: "signature.delegated" },
    ]},
    { label: "Quản lý nhóm", items: [
      { to: "/tp/team", icon: <UserCheck className="w-4 h-4" />, label: "Phân công & Tiến độ", permission: "documents.assign" },
    ]},
    { label: "Công cụ AI", items: [
      { to: "/tp/ai-summary", icon: <Bot className="w-4 h-4" />, label: "AI Tóm tắt văn bản", permission: "department.approve" },
    ]},
    { label: "Tiện ích", items: [
      { to: "/tp/documents", icon: <FileSearch className="w-4 h-4" />, label: "Văn bản phòng ban", permission: "documents.lookup" },
      { to: "/tp/signing-tracker", icon: <GitBranch className="w-4 h-4" />, label: "Theo dõi trình ký", permission: "signing.track" },
      { to: "/tp/published", icon: <Library className="w-4 h-4" />, label: "Văn bản đã phát hành", permission: "published.view" },
    ]},
  ],
  ld: [
    { label: "Tổng quan", items: [{ to: "/ld/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard & Báo cáo" }] },
    { label: "Xử lý & Phê duyệt", items: [
      { to: "/ld/approve", icon: <CheckSquare className="w-4 h-4" />, label: "Phê duyệt công văn", badge: 6, permission: "organization.approve" },
      { to: "/ld/sign", icon: <PenTool className="w-4 h-4" />, label: "Ký số văn bản", badge: 3, permission: "signature.authority" },
    ]},
    { label: "Công cụ AI", items: [
      { to: "/ld/ai-summary", icon: <Bot className="w-4 h-4" />, label: "AI Tóm tắt văn bản", permission: "organization.approve" },
    ]},
    { label: "Tiện ích", items: [
      { to: "/ld/documents", icon: <FileSearch className="w-4 h-4" />, label: "Văn bản toàn đơn vị", permission: "documents.lookup" },
      { to: "/ld/signing-tracker", icon: <GitBranch className="w-4 h-4" />, label: "Theo dõi trình ký", permission: "signing.track" },
      { to: "/ld/published", icon: <Library className="w-4 h-4" />, label: "Văn bản đã phát hành", permission: "published.view" },
      { to: "/ld/departments", icon: <Building2 className="w-4 h-4" />, label: "Danh bạ phòng ban", permission: "documents.lookup" },
    ]},
  ],
  cv: [
    { label: "Tổng quan", items: [{ to: "/cv/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard" }] },
    { label: "Nhiệm vụ", items: [
      { to: "/cv/tasks", icon: <ClipboardList className="w-4 h-4" />, label: "Nhiệm vụ được giao", badge: 2, permission: "documents.process" },
    ]},
    { label: "Soạn thảo văn bản", items: [
      { to: "/cv/draft", icon: <FileOutput className="w-4 h-4" />, label: "Soạn & Trình duyệt", permission: "documents.draft" },
    ]},
    { label: "Tiện ích", items: [
      { to: "/cv/documents", icon: <FileSearch className="w-4 h-4" />, label: "Văn bản liên quan", permission: "documents.lookup" },
      { to: "/cv/signing-tracker", icon: <GitBranch className="w-4 h-4" />, label: "Theo dõi trình ký", permission: "signing.track" },
      { to: "/cv/published", icon: <Library className="w-4 h-4" />, label: "Văn bản đã phát hành", permission: "published.view" },
    ]},
  ],
};

const AI_SUGGESTIONS = [
  "Tóm tắt công văn đến hôm nay",
  "Danh sách việc cần xử lý gấp",
  "Thống kê OCR tuần này",
  "Nhắc nhở hạn xử lý sắp tới",
];

function AIPanel({ onClose, role }: { onClose: () => void; role: UserRole }) {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "ai", text: "Xin chào! Tôi là trợ lý AI của eOffice Pro. Tôi có thể giúp bạn tóm tắt văn bản, tra cứu thông tin và nhắc nhở công việc. Bạn cần hỗ trợ gì?" }
  ]);

  const send = (text: string) => {
    const q = text || input;
    if (!q.trim()) return;
    setMessages(prev => [...prev, { from: "user", text: q }, { from: "ai", text: `Đang xử lý yêu cầu: "${q}". Vui lòng vào trang AI Tóm tắt để sử dụng đầy đủ tính năng.` }]);
    setInput("");
  };

  return (
    <motion.div initial={{ opacity: 0, x: 320 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 320 }}
      className="fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 z-50 flex flex-col shadow-2xl">
      <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-600 to-indigo-600">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">AI Assistant</div>
            <div className="text-xs text-purple-200">eOffice Pro AI</div>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 text-white"><X className="w-4 h-4" /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
            {m.from === "ai" && (
              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-purple-600" />
              </div>
            )}
            <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs ${m.from === "user" ? "bg-purple-600 text-white rounded-br-sm" : "bg-gray-100 text-gray-700 rounded-bl-sm"}`}>
              {m.text}
            </div>
          </div>
        ))}

        {messages.length === 1 && (
          <div className="space-y-2 mt-3">
            <p className="text-xs text-gray-400 font-medium">Gợi ý nhanh:</p>
            {AI_SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)}
                className="w-full text-left text-xs bg-purple-50 text-purple-700 px-3 py-2 rounded-xl hover:bg-purple-100 transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {(role === "ld" || role === "tp") && (
        <div className="px-4 py-2 border-t border-gray-100">
          <button onClick={() => { navigate(role === "ld" ? "/ld/ai-summary" : "/tp/ai-summary"); onClose(); }}
            className="w-full text-xs bg-purple-600 text-white py-2 rounded-xl hover:bg-purple-700 flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> Mở AI Tóm tắt đầy đủ
          </button>
        </div>
      )}

      <div className="p-4 border-t border-gray-100">
        <div className="flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send("")}
            placeholder="Hỏi AI..."
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          <button onClick={() => send("")}
            className="p-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700">
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function PermissionDenied() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <Shield className="mx-auto h-10 w-10 text-gray-300" />
        <h1 className="mt-4 text-lg font-bold text-gray-900">Chức năng chưa được cấp quyền</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          Quản trị viên cần bật quyền tương ứng trong ma trận RBAC thì chức năng mới xuất hiện trên menu và có thể truy cập.
        </p>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useRole();
  const { inbound, outbound } = useDocuments();
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window === "undefined" ? true : window.innerWidth >= 768
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("eoffice-dark-mode") === "true");
  const [aiOpen, setAiOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [rbacRevision, setRbacRevision] = useState(0);
  const permissionMatrix = useMemo(loadPermissionMatrix, [rbacRevision]);

  useEffect(() => {
    if (!user) navigate("/");
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;
    const firstSegment = location.pathname.split("/").filter(Boolean)[0] as UserRole | undefined;
    const roleSegments: UserRole[] = ["admin", "vtdv", "vtpb", "tp", "ld", "cv"];
    if (firstSegment && roleSegments.includes(firstSegment) && firstSegment !== user.role) {
      navigate(ROLE_HOME[user.role], { replace: true });
    }
  }, [location.pathname, navigate, user]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("eoffice-dark-mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const refreshRbac = () => setRbacRevision((revision) => revision + 1);
    window.addEventListener(RBAC_UPDATED_EVENT, refreshRbac);
    window.addEventListener("storage", refreshRbac);
    return () => {
      window.removeEventListener(RBAC_UPDATED_EVENT, refreshRbac);
      window.removeEventListener("storage", refreshRbac);
    };
  }, []);

  if (!user) return null;

  const role = user.role;
  const rl = ROLE_LABELS[role];
  const pendingSignCount = outbound.filter(document => canUserSignDocument(document, user)).length;
  const dynamicBadges: Record<string, number> = {
    "/vtdv/receive": inbound.filter(document =>
      ["MOI_TIEP_NHAN", "CHO_NHAP_CHI_TIET", "CHO_OCR", "DA_OCR"].includes(document.current_status),
    ).length,
    "/vtpb/documents": inbound.filter(document =>
      isSameDepartment(document.assignedDept, user.dept) && document.current_status === "DA_CHUYEN_XU_LY",
    ).length,
    "/tp/approve-incoming": inbound.filter(document =>
      isSameDepartment(document.assignedDept, user.dept) &&
      ["CHO_PHAN_CONG", "CHO_DUYET_KET_QUA"].includes(document.current_status),
    ).length,
    "/tp/approve-outgoing": outbound.filter(document =>
      isSameDepartment(document.draftingDept, user.dept) && document.current_status === "CHO_DUYET_PHONG",
    ).length,
    "/ld/approve":
      inbound.filter(document => document.current_status === "CHO_DUYET_LD").length +
      outbound.filter(document => document.current_status === "CHO_DUYET_DON_VI").length,
  };
  const rolePermissions = permissionMatrix[role];
  const configuredItems = NAV_CONFIG[role].flatMap((group) => group.items);
  const requiredPermission = configuredItems
    .filter((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
    .sort((left, right) => right.to.length - left.to.length)[0]?.permission;
  const routeAllowed = !requiredPermission || rolePermissions[requiredPermission];
  const navGroups = NAV_CONFIG[role]
    .map(group => ({
      ...group,
      items: group.items
        .filter((item) => !item.permission || rolePermissions[item.permission])
        .map(item => {
          if (item.to === "/ld/sign" || item.to === "/tp/sign") {
            return { ...item, badge: pendingSignCount || undefined };
          }
          if (Object.prototype.hasOwnProperty.call(dynamicBadges, item.to)) {
            return { ...item, badge: dynamicBadges[item.to] || undefined };
          }
          return item;
        }),
    }))
    .filter((group) => group.items.length > 0);

  const notifications = [
    { id: 1, text: "Công văn CV-2024/058 chờ phê duyệt", time: "5 phút trước", unread: true },
    { id: 2, text: "OCR hoàn thành: 3 văn bản mới", time: "1 giờ trước", unread: true },
    { id: 3, text: "Chứng thư số sắp hết hạn (30 ngày)", time: "2 giờ trước", unread: false },
  ];

  const submitGlobalSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams({ queue: "all", focus: "search" });
    if (globalSearch.trim()) params.set("q", globalSearch.trim());
    navigate(`/${role}/documents?${params.toString()}`);
  };

  const sidebarBg = darkMode ? "bg-gray-950" : "bg-gray-900";
  const headerBg = darkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200";
  const mainBg = darkMode ? "bg-gray-800" : "bg-gray-50";
  const textColor = darkMode ? "text-gray-100" : "text-gray-700";
  const inputBg = darkMode ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400" : "bg-gray-50 border-gray-200 text-gray-700 placeholder-gray-400";
  const iconBtnCls = darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-500 hover:bg-gray-100";

  return (
    <div className={`flex h-screen overflow-hidden ${darkMode ? "dark" : ""}`} style={{ backgroundColor: darkMode ? "#0f172a" : "#F8FAFC" }}>
      {/* SIDEBAR */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.button
              key="sidebar-overlay"
              type="button"
              aria-label="Đóng menu"
              className="fixed inset-0 z-20 bg-gray-950/55 backdrop-blur-[1px] md:hidden"
              onClick={() => setSidebarOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              key="sidebar"
              className={`fixed inset-y-0 left-0 md:relative md:inset-auto w-60 ${sidebarBg} text-white flex flex-col h-full z-30 flex-shrink-0`}
              initial={{ x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -240, opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
            <div className="px-4 py-4 border-b border-gray-700/60 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileInput className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">eOffice Pro</div>
                <div className="text-gray-400 text-xs">v2.5.0</div>
              </div>
            </div>

            <div className="px-4 py-2.5 border-b border-gray-700/40">
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${rl.bg} ${rl.color}`}>{rl.label}</span>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ staggerChildren: 0.05 }}>
                {navGroups.map(group => (
                  <div key={group.label} className="mb-4">
                    <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest px-2.5 mb-1.5">{group.label}</div>
                    {group.items.map(item => (
                      <motion.div key={item.to}
                        initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                        whileHover={{ x: 3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
                        <NavLink to={item.to}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-3 py-2 rounded-xl mb-0.5 transition-all text-sm relative ${
                              isActive ? "bg-blue-600 text-white shadow-md" : "text-gray-300 hover:bg-gray-700/60 hover:text-white"
                            }`
                          }>
                          {item.icon}
                          <span className="flex-1">{item.label}</span>
                          {item.badge && (
                            <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      </motion.div>
                    ))}
                  </div>
                ))}
              </motion.div>
            </nav>

            {/* User bottom */}
            <div className="px-3 py-3 border-t border-gray-700/60">
              <button onClick={() => navigate("/profile")}
                className="w-full flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-gray-700/60 transition-colors group">
                <div className="relative">
                  {user.avatar ? (
                    <img src={user.avatar} alt={`Ảnh đại diện ${user.name}`} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {user.name.split(" ").pop()?.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-sm font-medium text-white truncate">{user.name}</div>
                  <div className="text-gray-400 text-xs truncate">{user.position}</div>
                </div>
              </button>
            </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* MAIN */}
      <div className={`flex-1 flex flex-col overflow-hidden min-w-0`}>
        {/* TOP BAR */}
        <header className={`${headerBg} border-b px-4 py-3 flex items-center gap-3 z-20 flex-shrink-0`}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className={`p-1.5 rounded-lg ${iconBtnCls}`}>
            <Menu className="w-5 h-5" />
          </button>

          <form
            onSubmit={submitGlobalSearch}
            className={`hidden lg:flex items-center gap-2 border rounded-xl pl-3 pr-1 py-1 w-80 ${inputBg}`}
            role="search"
          >
            <Search className="w-4 h-4 text-gray-400" />
            <input
              value={globalSearch}
              onChange={event => setGlobalSearch(event.target.value)}
              placeholder="Tìm số, trích yếu, người xử lý..."
              aria-label="Tìm kiếm công văn toàn hệ thống"
              className={`bg-transparent text-sm outline-none flex-1 min-w-0 py-1 ${darkMode ? "placeholder-gray-400 text-gray-100" : "placeholder-gray-400 text-gray-700"}`}
            />
            <button
              type="submit"
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${darkMode ? "bg-blue-600 text-white hover:bg-blue-500" : "bg-blue-600 text-white hover:bg-blue-700"}`}
            >
              Tìm
            </button>
          </form>

          <div className="flex-1" />

          <span className={`hidden md:inline-flex text-xs font-semibold px-2.5 py-1 rounded-full ${rl.bg} ${rl.color}`}>{rl.label}</span>

          {/* Photo upload */}
          <div className="relative hidden sm:block">
            <button onClick={() => navigate("/profile?focus=avatar")}
              className={`p-2 rounded-lg ${iconBtnCls} transition-colors`}
              title="Tải ảnh đại diện">
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Dark mode */}
          <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-lg ${iconBtnCls} transition-colors`}
            title={darkMode ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}>
            {darkMode ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* AI Assistant */}
          <button onClick={() => { setAiOpen(!aiOpen); setNotifOpen(false); setUserOpen(false); }}
            className={`p-2 rounded-lg transition-colors ${aiOpen ? "bg-purple-100 text-purple-600" : `${iconBtnCls} hover:text-purple-600`}`}
            title="AI Assistant">
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); setAiOpen(false); }}
              className={`relative p-2 rounded-lg ${iconBtnCls}`} title="Thông báo">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 top-11 w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-semibold text-sm">Thông báo</span>
                    <span className="text-xs text-blue-600 cursor-pointer hover:underline">Đánh dấu đã đọc</span>
                  </div>
                  {notifications.map(n => (
                    <div key={n.id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer flex items-start gap-2.5 ${n.unread ? "bg-blue-50/30" : ""}`}>
                      {n.unread && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
                      <div className={!n.unread ? "ml-4" : ""}>
                        <p className="text-sm text-gray-700">{n.text}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => { setNotifOpen(false); navigate("/notifications"); }}
                    className="w-full px-4 py-2.5 text-center text-sm text-blue-600 hover:bg-gray-50">
                    Xem tất cả thông báo
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User menu */}
          <div className="relative">
            <button onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); setAiOpen(false); }}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-colors ${iconBtnCls}`}>
              {user.avatar ? (
                <img src={user.avatar} alt={`Ảnh đại diện ${user.name}`} className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {user.name.split(" ").pop()?.charAt(0)}
                </div>
              )}
              <span className={`text-sm font-medium hidden md:inline ${textColor}`}>{user.name.split(" ").slice(-2).join(" ")}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            <AnimatePresence>
              {userOpen && (
                <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                  className="absolute right-0 top-11 w-52 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="font-semibold text-sm text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.dept}</div>
                  </div>
                  <div className="py-1">
                    <button onClick={() => { setUserOpen(false); navigate("/profile"); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <User className="w-4 h-4" /> Trang cá nhân
                    </button>
                    <button onClick={() => { setUserOpen(false); navigate("/profile?focus=avatar"); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <Camera className="w-4 h-4" /> Đổi ảnh đại diện
                    </button>
                    <button onClick={() => { setUserOpen(false); navigate(role === "admin" ? "/admin/settings" : "/settings"); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <Settings className="w-4 h-4" /> Cài đặt
                    </button>
                    <hr className="my-1 border-gray-100" />
                    <button onClick={() => { logout(); navigate("/"); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                      <LogOut className="w-4 h-4" /> Đăng xuất
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className={`flex-1 overflow-y-auto ${mainBg}`}>
          <motion.div key={location.pathname}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}>
            {routeAllowed ? <Outlet /> : <PermissionDenied />}
          </motion.div>
        </main>
      </div>

      {/* AI Panel */}
      <AnimatePresence>
        {aiOpen && <AIPanel onClose={() => setAiOpen(false)} role={role} />}
      </AnimatePresence>
    </div>
  );
}
