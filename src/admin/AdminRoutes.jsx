import StudioPage from './pages/StudioPage';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminLayout from './components/AdminLayout';
import AccountSecurityPage from './pages/AccountSecurityPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminOverviewPage from './pages/AdminOverviewPage';
import {
  BlogsAdminPage,
  MediaAdminPage,
  ProjectsAdminPage,
  SeoAdminPage,
  ServicesAdminPage,
  SettingsAdminPage,
  TeamAdminPage,
} from './pages/CmsModulesPage';
import SecurityAuditPage from './pages/SecurityAuditPage';
import SetupPasswordPage from './pages/SetupPasswordPage';
import UsersPermissionsPage from './pages/UsersPermissionsPage';

function RequireAdminAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F4F0] text-xs uppercase tracking-[0.2em] text-[#595959]">
        Verifying Session...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function RequireModulePermission({ anyOf, children }) {
  const { canAny, isSuperAdmin } = useAuth();
  if (isSuperAdmin || canAny(anyOf)) {
    return children;
  }
  return (
    <div className="border border-[#B91C1C] bg-[#FEF2F2] p-6 text-sm text-[#B91C1C]">
      <h1 className="font-editorial text-2xl text-[#080808]">403 &mdash; Access Denied</h1>
      <p className="mt-2">
        Your account does not hold the required permissions to view this module. Contact the Super
        Admin if you require access.
      </p>
    </div>
  );
}

export default function AdminRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route path="setup-password" element={<SetupPasswordPage />} />
        <Route
          path="*"
          element={
            <RequireAdminAuth>
              <AdminLayout />
            </RequireAdminAuth>
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="pages" element={<RequireModulePermission anyOf={['settings.edit']}><StudioPage key="pages" group="pages" /></RequireModulePermission>} />
          <Route path="packages" element={<RequireModulePermission anyOf={['settings.edit']}><StudioPage key="packages" group="packages" /></RequireModulePermission>} />
          <Route path="proof" element={<RequireModulePermission anyOf={['settings.edit']}><StudioPage key="proof" group="proof" /></RequireModulePermission>} />
          <Route path="crm" element={<RequireModulePermission anyOf={['studio.crm']}><StudioPage key="crm" group="crm" /></RequireModulePermission>} />
          <Route path="analytics" element={<RequireModulePermission anyOf={['studio.analytics']}><StudioPage key="analytics" group="analytics" /></RequireModulePermission>} />
          <Route
            path="users"
            element={
              <RequireModulePermission anyOf={['users.view']}>
                <UsersPermissionsPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="blogs"
            element={
              <RequireModulePermission anyOf={['blog.view']}>
                <BlogsAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="projects"
            element={
              <RequireModulePermission anyOf={['projects.view']}>
                <ProjectsAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="team"
            element={
              <RequireModulePermission anyOf={['team.view']}>
                <TeamAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="services"
            element={
              <RequireModulePermission anyOf={['services.view']}>
                <ServicesAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="media"
            element={
              <RequireModulePermission anyOf={['media.view']}>
                <MediaAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="seo"
            element={
              <RequireModulePermission anyOf={['seo.view']}>
                <SeoAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="settings"
            element={
              <RequireModulePermission anyOf={['settings.view']}>
                <SettingsAdminPage />
              </RequireModulePermission>
            }
          />
          <Route
            path="security"
            element={
              <RequireModulePermission anyOf={['security.view_logs', 'security.manage_sessions']}>
                <SecurityAuditPage />
              </RequireModulePermission>
            }
          />
          <Route path="account" element={<AccountSecurityPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
