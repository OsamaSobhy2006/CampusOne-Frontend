import { Routes, Route, Navigate } from 'react-router';

import Welcome from './components/Welcome/Welcome';
import Login from './components/Login/Login';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import Dashboard from './components/Dashboard/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import RoleRoute from './components/RoleRoute';

import Home from './pages/Home/Home';
import Announcements from './pages/Announcements/Announcements';
import Events from './pages/Events/Events';
import Clubs from './pages/Clubs/Clubs';
import StudyGroups from './pages/StudyGroups/StudyGroups';

import Library from './pages/Library/Library';
import BookDetails from './pages/Library/BookDetails';
import BorrowedBooks from './pages/Library/BorrowedBooks';

import Sales from './pages/Sales/Sales';
import LostFound from './pages/LostFound/LostFound';

import UniversityServices from './pages/UniversityServices/UniversityServices';
import UniversityServiceDetails from './pages/UniversityServices/UniversityServiceDetails';
import AdminServiceRequests from './pages/UniversityServices/AdminServiceRequests';
import MyServiceRequests from './pages/UniversityServices/MyServiceRequests';

import CampusMap from './pages/CampusMap/CampusMap';
import Emergency from './pages/Emergency/Emergency';
import Chat from './pages/Chat/Chat';
import AIAssistant from './pages/AIAssistant/AIAssistant';
import Settings from './pages/Settings/Settings';
import EmergencyDashboard from './pages/Emergency/EmergencyDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicRoute />}>
        <Route path="/" element={<Welcome />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forget-password" element={<ForgotPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Dashboard />}>

          {/* University Services - Student Only */}
          <Route element={<RoleRoute allowedRoles={['Student']} />}>
            <Route
              path="/university-services"
              element={<UniversityServices />}
            />

            <Route
              path="/university-services/:id"
              element={<UniversityServiceDetails />}
            />

            <Route
              path="/university-services/my-requests"
              element={<MyServiceRequests />}
            />
          </Route>

          {/* University Services - Admin Only */}
          <Route element={<RoleRoute allowedRoles={['Admin']} />}>
            <Route
              path="/university-services/requests"
              element={<AdminServiceRequests />}
            />
          </Route>

          {/* Main Pages */}
          <Route path="/home" element={<Home />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/events" element={<Events />} />

          {/* Library */}
          <Route path="/library" element={<Library />} />
          <Route path="/library/catalog" element={<Library />} />
          <Route path="/library/e-resources" element={<Library />} />
          <Route path="/library/borrowed" element={<BorrowedBooks />} />
          <Route path="/library/study-resources" element={<Library />} />
          <Route path="/library/book/:id" element={<BookDetails />} />

          {/* Campus and General Pages */}
          <Route path="/campus-map" element={<CampusMap />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />

          {/* Settings */}
          <Route
            path="/settings"
            element={<Navigate to="/settings/profile" replace />}
          />
          <Route path="/settings/:section" element={<Settings />} />

          {/* Student and Admin Routes */}
          <Route element={<RoleRoute allowedRoles={['Student', 'Admin']} />}>
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/sales" element={<Sales />} />
          </Route>

          {/* Student, Professor and Admin Routes */}
          <Route
            element={
              <RoleRoute allowedRoles={['Student', 'Professor', 'Admin']} />
            }
          >
            <Route path="/study-groups" element={<StudyGroups />} />
          </Route>

          {/* Student, Professor, Staff and Admin Routes */}
          <Route
            element={
              <RoleRoute
                allowedRoles={['Student', 'Professor', 'Staff', 'Admin']}
              />
            }
          >
            <Route path="/lost-found" element={<LostFound />} />
          </Route>

          {/* Admin and Staff Routes */}
          <Route element={<RoleRoute allowedRoles={['Admin', 'Staff']} />}>
            <Route
              path="/emergency/dashboard"
              element={<EmergencyDashboard />}
            />
          </Route>

          {/* Admin Dashboard */}
          <Route element={<RoleRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;