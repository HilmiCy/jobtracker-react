import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import ApplicationList from './pages/ApplicationList';
import ApplicationCreate from './pages/ApplicationCreate';
import ApplicationEdit from './pages/ApplicationEdit';
import ApplicationDetail from './pages/ApplicationDetail';
import InterviewList from './pages/InterviewList';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/applications" element={<ApplicationList />} />
          <Route path="/applications/create" element={<ApplicationCreate />} />
          <Route path="/applications/edit/:id" element={<ApplicationEdit />} />
          <Route path="/applications/:id" element={<ApplicationDetail />} />
          <Route path="/interviews" element={<InterviewList />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
