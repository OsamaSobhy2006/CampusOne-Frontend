import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { LanguageProvider } from './context/LanguageContext';

import Welcome from './components/Welcome/Welcome';
import Login from './components/Login/Login';
import ForgotPassword from './components/ForgetPassword/ForgetPassword';
import Dashboard from './components/Dashboard/DashboardLayout';
import Home from './pages/Home/Home';
import Announcements from './pages/Announcements/Announcements';
import Events from './pages/Events/Events';
import Clubs from './pages/Clubs/Clubs';
import StudyGroups from './pages/StudyGroups/StudyGroups';
import Library from './pages/Library/Library';
import Sales from './pages/Sales/Sales';
import LostFound from './pages/LostFound/LostFound';
import UniversityServices from './pages/UniversityServices/UniversityServices';
import CampusMap from './pages/CampusMap/CampusMap';
import Emergency from './pages/Emergency/Emergency';
import Chat from './pages/Chat/Chat';
import AIAssistant from './pages/AIAssistant/AIAssistant';
import Settings from './pages/Settings/Settings';

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forget-password" element={<ForgotPassword />} />

          <Route element={<Dashboard />}>
            <Route path="/home" element={<Home />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/events" element={<Events />} />
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/study-groups" element={<StudyGroups />} />
            <Route path="/library" element={<Library />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/lost-found" element={<LostFound />} />
            <Route path="/university-services" element={<UniversityServices />} />
            <Route path="/campus-map" element={<CampusMap />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/settings" element={<Navigate to="/settings/profile" replace />} />
            <Route path="/settings/:section" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;