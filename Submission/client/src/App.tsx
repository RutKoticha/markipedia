import { Route, Routes } from "react-router-dom";
import "./App.css";
import {
  RegisterForm,
  LoginForm,
  AuthCallback,
} from "./features/auth/components";
import { Dashboard, Profile, EditProfile } from "./features/user/components";
import Index from "./features/home/components/Index";
import ArticleView from "./features/article/components/ViewArticle";
import { NewArticle } from "./features/article/components";
import SearchPage from "./features/article/components/SearchPage";
import {
  AdminArticles,
  AdminOverview,
  AdminUsers,
} from "./features/admin/components";
import { AdminLayout, AppLayout, AuthLayout } from "./shared/components/layout";
import { ProtectedRoute } from "./shared/components/ProtectedRoute";
import ErrorPage from "./shared/components/error/ErrorPage";
import EditArticle from "./features/article/components/EditArticle";

function App() {
  return (
    <Routes>
      <Route Component={AuthLayout}>
        <Route path="/register" Component={RegisterForm} />
        <Route path="/login" Component={LoginForm} />
      </Route>

      <Route Component={AppLayout}>
        <Route index Component={Index} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/edit"
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        <Route path="/users/:userId" Component={Profile} />
        <Route path="/search" Component={SearchPage} />
        <Route path="/articles/:slug" Component={ArticleView} />
        <Route
          path="/articles/new"
          element={
            <ProtectedRoute>
              <NewArticle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/articles/:slug/edit"
          element={
            <ProtectedRoute>
              <EditArticle />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/admin" Component={AdminLayout}>
        <Route
          index
          element={
            <ProtectedRoute requireAdmin>
              <AdminOverview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requireAdmin>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/articles"
          element={
            <ProtectedRoute requireAdmin>
              <AdminArticles />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/auth/callback" element={<AuthCallback />} />

      <Route path="/error/:statusCode" Component={ErrorPage} />
      <Route path="*" element={<ErrorPage code={404} />} />
    </Routes>
  );
}

export default App;
