import { Routes, Route, Navigate } from 'react-router';

import Welcome from './components/Welcome/Welcome';
import Login from './components/Login/Login';
import ForgotPassword from './components/ForgetPassword/ForgetPassword';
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
      <Route element={<PublicRoute />}>
        <Route path="/" element={<Welcome />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forget-password" element={<ForgotPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Dashboard />}>
          <Route path="/home" element={<Home />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/events" element={<Events />} />

          <Route path="/library" element={<Library />} />
          <Route path="/library/catalog" element={<Library />} />
          <Route path="/library/e-resources" element={<Library />} />
          <Route path="/library/borrowed" element={<BorrowedBooks />} />
          <Route path="/library/study-resources" element={<Library />} />
          <Route path="/library/book/:id" element={<BookDetails />} />

          <Route path="/university-services" element={<UniversityServices />} />
          <Route path="/campus-map" element={<CampusMap />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />

          <Route
            path="/settings"
            element={<Navigate to="/settings/profile" replace />}
          />
          <Route path="/settings/:section" element={<Settings />} />

          <Route element={<RoleRoute allowedRoles={['Student', 'Admin']} />}>
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/sales" element={<Sales />} />
          </Route>

          <Route
            element={
              <RoleRoute allowedRoles={['Student', 'Professor', 'Admin']} />
            }
          >
            <Route path="/study-groups" element={<StudyGroups />} />
          </Route>

          <Route
            element={
              <RoleRoute
                allowedRoles={['Student', 'Professor', 'Staff', 'Admin']}
              />
            }
          >
            <Route path="/lost-found" element={<LostFound />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['Admin', 'Staff']} />}>
            <Route
              path="/emergency/dashboard"
              element={<EmergencyDashboard />}
            />
          </Route>

          <Route element={<RoleRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;