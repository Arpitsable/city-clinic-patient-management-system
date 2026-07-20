import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import { AppointmentDesk } from './components/AppointmentDesk';
import { PatientRegistration } from './components/PatientRegistration';
import { DealPipeline } from './components/DealPipeline';
import { DepartmentAssignment } from './components/DepartmentAssignment';
import { Billing } from './components/Billing';
import { DailyStats } from './components/DailyStats';
import { Notifications } from './components/Notifications';

type Tab =
  | 'appointments'
  | 'registration'
  | 'pipeline'
  | 'departments'
  | 'billing'
  | 'stats'
  | 'notifications';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('appointments');

  const renderContent = () => {
    switch (activeTab) {
      case 'appointments':
        return <AppointmentDesk />;
      case 'registration':
        return <PatientRegistration />;
      case 'pipeline':
        return <DealPipeline />;
      case 'departments':
        return <DepartmentAssignment />;
      case 'billing':
        return <Billing />;
      case 'stats':
        return <DailyStats />;
      case 'notifications':
        return <Notifications />;
      default:
        return <AppointmentDesk />;
    }
  };

  return (
    <div className="flex h-screen bg-panel-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
      <ToastContainer />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
