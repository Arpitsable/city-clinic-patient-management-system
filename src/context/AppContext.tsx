import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Patient, Toast, Notification, BillingRecord, Branch, DealStatus, AppointmentStatus, BillingService } from '../types';
import { initialPatients, initialNotifications, initialBillingRecords } from '../data/mockData';

interface AppState {
  patients: Patient[];
  notifications: Notification[];
  billingRecords: BillingRecord[];
  toasts: Toast[];
  selectedBranch: Branch;
  searchQuery: string;
}

interface AppContextType extends AppState {
  addPatient: (patient: Patient) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  updatePatientStatus: (id: string, status: AppointmentStatus) => void;
  updateDealStatus: (id: string, status: DealStatus) => void;
  setSelectedBranch: (branch: Branch) => void;
  setSearchQuery: (query: string) => void;
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
  markNotificationSent: (id: string) => void;
  addBillingRecord: (record: BillingRecord) => void;
  updateBillingRecord: (id: string, updates: Partial<BillingRecord>) => void;
  getPatientById: (id: string) => Patient | undefined;
  getPatientsByDealStatus: (status: DealStatus) => Patient[];
  getTodaysStats: () => {
    totalPatients: number;
    checkedIn: number;
    pending: number;
    revenueCollected: number;
    insuranceVsSelfPay: { insurance: number; selfPay: number };
    noShows: number;
    busiestDepartment: string;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [billingRecords, setBillingRecords] = useState<BillingRecord[]>(initialBillingRecords);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch>('Mirqab');
  const [searchQuery, setSearchQuery] = useState('');

  const addPatient = useCallback((patient: Patient) => {
    setPatients((prev) => [...prev, patient]);
  }, []);

  const updatePatient = useCallback((id: string, updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const updatePatientStatus = useCallback((id: string, status: AppointmentStatus) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  }, []);

  const updateDealStatus = useCallback((id: string, dealStatus: DealStatus) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, dealStatus } : p))
    );
  }, []);

  const addToast = useCallback((message: string, type: Toast['type']) => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const markNotificationSent = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isSent: true } : n))
    );
  }, []);

  const addBillingRecord = useCallback((record: BillingRecord) => {
    setBillingRecords((prev) => [...prev, record]);
  }, []);

  const updateBillingRecord = useCallback((id: string, updates: Partial<BillingRecord>) => {
    setBillingRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  }, []);

  const getPatientById = useCallback(
    (id: string) => patients.find((p) => p.id === id),
    [patients]
  );

  const getPatientsByDealStatus = useCallback(
    (status: DealStatus) => patients.filter((p) => p.dealStatus === status),
    [patients]
  );

  const getTodaysStats = useCallback(() => {
    const todaysPatients = patients.filter(
      (p) => p.appointmentDate === new Date().toISOString().split('T')[0]
    );

    const checkedIn = todaysPatients.filter(
      (p) => p.status === 'In Progress' || p.status === 'Done'
    ).length;

    const pending = todaysPatients.filter((p) => p.status === 'Waiting').length;

    const paidRecords = billingRecords.filter((r) => r.isPaid);
    const revenueCollected = paidRecords.reduce((sum, r) => sum + r.patientResponsibility, 0);

    const insurancePatients = todaysPatients.filter((p) => p.insurance !== 'Self Pay').length;
    const selfPayPatients = todaysPatients.filter((p) => p.insurance === 'Self Pay').length;

    const noShows = todaysPatients.filter((p) => p.status === 'No Show').length;

    const departmentCounts: Record<string, number> = {};
    todaysPatients.forEach((p) => {
      departmentCounts[p.department] = (departmentCounts[p.department] || 0) + 1;
    });

    const busiestDepartment =
      Object.entries(departmentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    return {
      totalPatients: todaysPatients.length,
      checkedIn,
      pending,
      revenueCollected,
      insuranceVsSelfPay: { insurance: insurancePatients, selfPay: selfPayPatients },
      noShows,
      busiestDepartment,
    };
  }, [patients, billingRecords]);

  return (
    <AppContext.Provider
      value={{
        patients,
        notifications,
        billingRecords,
        toasts,
        selectedBranch,
        searchQuery,
        addPatient,
        updatePatient,
        updatePatientStatus,
        updateDealStatus,
        setSelectedBranch,
        setSearchQuery,
        addToast,
        removeToast,
        markNotificationSent,
        addBillingRecord,
        updateBillingRecord,
        getPatientById,
        getPatientsByDealStatus,
        getTodaysStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
