import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { ServicesProvider } from './context/ServicesContext';
import AppLayout from './layouts/AppLayout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Assistant from './pages/Assistant';
import Shelters from './pages/Shelters';
import RequestBlanket from './pages/RequestBlanket';
import Track from './pages/Track';
import Donate from './pages/Donate';
import Volunteer from './pages/Volunteer';
import Alerts from './pages/Alerts';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <ServicesProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/assistant" element={<Assistant />} />
                <Route path="/shelters" element={<Shelters />} />
                <Route path="/request" element={<RequestBlanket />} />
                <Route path="/track" element={<Track />} />
                <Route path="/track/:id" element={<Track />} />
                <Route path="/donate" element={<Donate />} />
                <Route path="/volunteer" element={<Volunteer />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </ServicesProvider>
        </ToastProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}
