import { Phone, Calendar, CheckCircle, Stethoscope, CreditCard, PartyPopper, RefreshCw, User, Clock } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { DealStatus, Patient } from '../types';
import { doctors } from '../data/mockData';

const dealStages: { status: DealStatus; label: string; icon: React.ReactNode; color: string }[] = [
  { status: 'Inquiry Received', label: 'Inquiry', icon: <Phone className="w-4 h-4" />, color: 'bg-gray-500' },
  { status: 'Appointment Booked', label: 'Booked', icon: <Calendar className="w-4 h-4" />, color: 'bg-blue-500' },
  { status: 'Checked In', label: 'Checked In', icon: <CheckCircle className="w-4 h-4" />, color: 'bg-amber-500' },
  { status: 'With Doctor', label: 'With Doctor', icon: <Stethoscope className="w-4 h-4" />, color: 'bg-purple-500' },
  { status: 'Billing/Payment', label: 'Billing', icon: <CreditCard className="w-4 h-4" />, color: 'bg-orange-500' },
  { status: 'Closed', label: 'Closed', icon: <PartyPopper className="w-4 h-4" />, color: 'bg-emerald-500' },
  { status: 'Follow-up Scheduled', label: 'Follow-up', icon: <RefreshCw className="w-4 h-4" />, color: 'bg-pink-500' },
];

export function DealPipeline() {
  const { patients, updatePatientStatus, updateDealStatus, addToast, selectedBranch } = useApp();
  const [draggedPatient, setDraggedPatient] = useState<Patient | null>(null);

  const getPatientsByStage = (status: DealStatus) =>
    patients.filter((p) => p.dealStatus === status && p.branch === selectedBranch);

  const handleDragStart = (patient: Patient) => {
    setDraggedPatient(patient);
  };

  const handleDrop = (targetStatus: DealStatus) => {
    if (draggedPatient) {
      updateDealStatus(draggedPatient.id, targetStatus);
      if (targetStatus === 'Checked In') {
        updatePatientStatus(draggedPatient.id, 'Waiting');
      } else if (targetStatus === 'With Doctor') {
        updatePatientStatus(draggedPatient.id, 'In Progress');
      } else if (targetStatus === 'Closed') {
        updatePatientStatus(draggedPatient.id, 'Done');
      }
      addToast(`${draggedPatient.fullName} moved to ${targetStatus}`, 'success');
      setDraggedPatient(null);
    }
  };

  const getDoctorName = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    return doctor?.name.split(' ')[0] || 'Unknown';
  };

  const getTimeElapsed = (createdAt: string) => {
    const diff = Date.now() - new Date(createdAt).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  return (
    <div className="p-6 h-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Deal Pipeline</h2>
        <p className="text-gray-500">Drag and drop patients through the pipeline - {selectedBranch}</p>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        {dealStages.map((stage) => {
          const stagePatients = getPatientsByStage(stage.status);
          return (
            <div
              key={stage.status}
              className="kanban-column flex-shrink-0 w-72"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(stage.status)}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${stage.color} text-white`}>
                    {stage.icon}
                  </div>
                  <span className="font-semibold text-gray-800">{stage.label}</span>
                </div>
                <span className="bg-gray-200 text-gray-600 text-xs font-semibold px-2 py-0.5 rounded-full">
                  {stagePatients.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-2 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
                {stagePatients.map((patient) => (
                  <div
                    key={patient.id}
                    draggable
                    onDragStart={() => handleDragStart(patient)}
                    className="kanban-card cursor-move"
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-primary-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{patient.fullName}</p>
                        <p className="text-xs text-gray-500">{patient.department}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getTimeElapsed(patient.createdAt)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          patient.insurance === 'Self Pay'
                            ? 'bg-gray-100 text-gray-600'
                            : 'bg-accent-100 text-accent-700'
                        }`}
                      >
                        {patient.insurance === 'Self Pay' ? 'Self Pay' : 'Insurance'}
                      </span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-gray-500">Dr. {getDoctorName(patient.doctorId)}</span>
                      <span className="text-xs font-medium text-primary-500">{patient.appointmentTime}</span>
                    </div>
                  </div>
                ))}
                {stagePatients.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg">
                    Drop patients here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
