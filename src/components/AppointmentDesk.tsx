import { Search, Clock, User, Phone, Building2, MoreVertical, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Patient, AppointmentStatus } from '../types';
import { doctors } from '../data/mockData';

export function AppointmentDesk() {
  const { patients, selectedBranch, searchQuery, setSearchQuery, updatePatientStatus, addToast } = useApp();
  const [filterStatus, setFilterStatus] = useState<AppointmentStatus | 'All'>('All');

  const todaysPatients = patients.filter(
    (p) =>
      p.appointmentDate === new Date().toISOString().split('T')[0] &&
      (selectedBranch === 'All Branches' || p.branch === selectedBranch)
  );

  const filteredPatients = todaysPatients.filter((p) => {
    const matchesSearch =
      p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery) ||
      p.civilId?.includes(searchQuery);

    const matchesStatus = filterStatus === 'All' || p.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const statusColors: Record<AppointmentStatus, string> = {
    Waiting: 'badge-waiting',
    'In Progress': 'badge-in-progress',
    Done: 'badge-done',
    'No Show': 'badge-no-show',
  };

  const handleStatusChange = (patientId: string, newStatus: AppointmentStatus) => {
    updatePatientStatus(patientId, newStatus);
    const patient = patients.find((p) => p.id === patientId);
    addToast(`${patient?.fullName} marked as ${newStatus}`, 'success');
  };

  const getDoctorName = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    return doctor?.name || 'Unknown';
  };

  const stats = {
    total: todaysPatients.length,
    waiting: todaysPatients.filter((p) => p.status === 'Waiting').length,
    inProgress: todaysPatients.filter((p) => p.status === 'In Progress').length,
    done: todaysPatients.filter((p) => p.status === 'Done').length,
    noShow: todaysPatients.filter((p) => p.status === 'No Show').length,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Appointment Desk</h2>
        <p className="text-gray-500">Manage today's appointments at {selectedBranch}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="card text-center">
          <p className="text-3xl font-bold text-primary-500">{stats.total}</p>
          <p className="text-xs text-gray-500 mt-1">Total Today</p>
        </div>
        <div className="card text-center bg-amber-50 border-amber-200">
          <p className="text-3xl font-bold text-amber-600">{stats.waiting}</p>
          <p className="text-xs text-gray-500 mt-1">Waiting</p>
        </div>
        <div className="card text-center bg-blue-50 border-blue-200">
          <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
          <p className="text-xs text-gray-500 mt-1">In Progress</p>
        </div>
        <div className="card text-center bg-emerald-50 border-emerald-200">
          <p className="text-3xl font-bold text-emerald-600">{stats.done}</p>
          <p className="text-xs text-gray-500 mt-1">Completed</p>
        </div>
        <div className="card text-center bg-red-50 border-red-200">
          <p className="text-3xl font-bold text-red-600">{stats.noShow}</p>
          <p className="text-xs text-gray-500 mt-1">No Shows</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, phone, or Civil ID..."
                className="input pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            {(['All', 'Waiting', 'In Progress', 'Done', 'No Show'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === status
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Appointment Queue */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-panel-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Insurance
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-primary-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{patient.fullName}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {patient.phone}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{patient.appointmentTime}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm">{patient.department}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm">{getDoctorName(patient.doctorId)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        patient.insurance === 'Self Pay'
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-accent-100 text-accent-700'
                      }`}
                    >
                      {patient.insurance}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${statusColors[patient.status]}`}>
                      {patient.status === 'In Progress' ? 'In Progress' : patient.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {patient.status === 'Waiting' && (
                        <button
                          onClick={() => handleStatusChange(patient.id, 'In Progress')}
                          className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600"
                          title="Start Visit"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {patient.status === 'In Progress' && (
                        <button
                          onClick={() => handleStatusChange(patient.id, 'Done')}
                          className="p-2 hover:bg-emerald-100 rounded-lg transition-colors text-emerald-600"
                          title="Complete Visit"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {patient.status === 'Waiting' && (
                        <button
                          onClick={() => handleStatusChange(patient.id, 'No Show')}
                          className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600"
                          title="Mark No Show"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Building2 className="w-12 h-12 text-gray-300" />
                      <p>No appointments found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
