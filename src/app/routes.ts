import { createBrowserRouter, redirect } from "react-router";
import LoginPage from "./components/auth/LoginPage";
import AppLayout from "./components/layout/AppLayout";

// Admin
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminUserManagement from "./components/admin/UserManagement";
import RoleManagement from "./components/admin/RoleManagement";
import OCRManagement from "./components/admin/OCRManagement";
import DepartmentManagement from "./components/admin/DepartmentManagement";
import CertificateManagement from "./components/admin/CertificateManagement";
import AuditLog from "./components/admin/AuditLog";
import SystemSettings from "./components/admin/SystemSettings";

// Văn thư đơn vị
import VTDVDashboard from "./components/vtdv/VTDVDashboard";
import ReceiveDocument from "./components/vtdv/ReceiveDocument";
import VTDVReports from "./components/vtdv/VTDVReports";

// Văn thư phòng ban
import VTPBDashboard from "./components/vtpb/VTPBDashboard";

// Trưởng phòng
import TPDashboard from "./components/tp/TPDashboard";
import ApproveIncoming from "./components/tp/ApproveIncoming";
import ApproveOutgoing from "./components/tp/ApproveOutgoing";
import TeamManagement from "./components/tp/TeamManagement";

// Lãnh đạo
import LDDashboard from "./components/ld/LDDashboard";
import ApproveDocuments from "./components/ld/ApproveDocuments";
import DigitalSign from "./components/ld/DigitalSign";
import AISummary from "./components/ld/AISummary";

// Chuyên viên
import CVDashboard from "./components/cv/CVDashboard";
import CVMyTasks from "./components/cv/CVMyTasks";
import CVDraftDoc from "./components/cv/CVDraftDoc";

// Shared
import SearchSystem from "./components/shared/SearchSystem";
import Profile from "./components/shared/Profile";
import UserSettings from "./components/shared/UserSettings";
import NotificationsPage from "./components/shared/NotificationsPage";
import SigningTracker from "./components/shared/SigningTracker";
import PublishedDocuments from "./components/shared/PublishedDocuments";
import PublishedDocumentDetail from "./components/shared/PublishedDocumentDetail";
import DepartmentDirectory from "./components/shared/DepartmentDirectory";
import DepartmentDetail from "./components/shared/DepartmentDetail";
import DocumentDetailPage from "./components/documents/DocumentDetailPage";

export const router = createBrowserRouter([
  { path: "/", Component: LoginPage },
  {
    path: "/",
    Component: AppLayout,
    children: [
      // Admin
      { path: "admin/dashboard", Component: AdminDashboard },
      { path: "admin/users", Component: AdminUserManagement },
      { path: "admin/roles", Component: RoleManagement },
      { path: "admin/departments", Component: DepartmentManagement },
      { path: "admin/departments/:id", Component: DepartmentDetail },
      { path: "admin/documents", Component: SearchSystem },
      { path: "admin/ocr", Component: OCRManagement },
      { path: "admin/certificates", Component: CertificateManagement },
      { path: "admin/audit", Component: AuditLog },
      { path: "admin/settings", Component: SystemSettings },

      // Văn thư đơn vị (OCRCenter merged into ReceiveDocument)
      { path: "vtdv/dashboard", Component: VTDVDashboard },
      { path: "vtdv/receive", Component: ReceiveDocument },
      { path: "vtdv/documents", Component: SearchSystem },
      { path: "vtdv/incoming", loader: () => redirect("/vtdv/documents?direction=incoming&queue=actionable") },
      { path: "vtdv/outgoing", loader: () => redirect("/vtdv/documents?direction=outgoing&queue=actionable") },
      { path: "vtdv/search", loader: () => redirect("/vtdv/documents?queue=all") },
      { path: "vtdv/reports", Component: VTDVReports },
      { path: "vtdv/departments", Component: DepartmentDirectory },
      { path: "vtdv/departments/:id", Component: DepartmentDetail },

      // Văn thư phòng ban
      { path: "vtpb/dashboard", Component: VTPBDashboard },
      { path: "vtpb/documents", Component: SearchSystem },
      { path: "vtpb/incoming", loader: () => redirect("/vtpb/documents?direction=incoming&queue=actionable") },
      { path: "vtpb/search", loader: () => redirect("/vtpb/documents?queue=all") },

      // Trưởng phòng
      { path: "tp/dashboard", Component: TPDashboard },
      { path: "tp/approve-incoming", Component: ApproveIncoming },
      { path: "tp/approve-outgoing", Component: ApproveOutgoing },
      { path: "tp/team", Component: TeamManagement },
      { path: "tp/sign", Component: DigitalSign },
      { path: "tp/documents", Component: SearchSystem },
      { path: "tp/search", loader: () => redirect("/tp/documents?queue=all") },
      { path: "tp/ai-summary", Component: AISummary },

      // Lãnh đạo (Reports merged into Dashboard)
      { path: "ld/dashboard", Component: LDDashboard },
      { path: "ld/approve", Component: ApproveDocuments },
      { path: "ld/sign", Component: DigitalSign },
      { path: "ld/ai-summary", Component: AISummary },
      { path: "ld/documents", Component: SearchSystem },
      { path: "ld/search", loader: () => redirect("/ld/documents?queue=all") },
      { path: "ld/departments", Component: DepartmentDirectory },
      { path: "ld/departments/:id", Component: DepartmentDetail },

      // Chuyên viên
      { path: "cv/dashboard", Component: CVDashboard },
      { path: "cv/tasks", Component: CVMyTasks },
      { path: "cv/draft", Component: CVDraftDoc },
      { path: "cv/documents", Component: SearchSystem },
      { path: "cv/search", loader: () => redirect("/cv/documents?queue=all") },

      // Shared
      { path: "search", Component: SearchSystem },
      { path: "profile", Component: Profile },
      { path: "settings", Component: UserSettings },
      { path: "notifications", Component: NotificationsPage },
      { path: ":role/signing-tracker", Component: SigningTracker },
      { path: ":role/published", Component: PublishedDocuments },
      { path: ":role/published/:id", Component: PublishedDocumentDetail },
      { path: ":role/documents/:direction/:id", Component: DocumentDetailPage },
    ],
  },
]);
