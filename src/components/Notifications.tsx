import {
  Bell,
  Phone,
  Clock,
  AlertCircle,
  CheckCircle,
  MessageSquare,
  Send,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';

export function Notifications() {
  const { notifications, patients, markNotificationSent, addToast, selectedBranch } = useApp();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const branchNotifications = notifications.filter((n) => {
    const patient = patients.find((p) => p.id === n.patientId);
    return patient?.branch === selectedBranch || n.patientId === '';
  });

  const getPatient = (patientId: string) => patients.find((p) => p.id === patientId);

  const handleSendReminder = (notificationId: string, patientId: string, patientName: string, branch: string) => {
    markNotificationSent(notificationId);
    addToast(`Reminder sent via WhatsApp to ${patientName}`, 'success');
  };

  const generateMessage = (patient: { fullName: string; branch: string; appointmentDate: string; appointmentTime: string }) => {
    const date = new Date(patient.appointmentDate || new Date()).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return `Dear ${patient.fullName}, your appointment at City Clinic ${patient.branch} is confirmed for ${date} at ${patient.appointmentTime}. Call 22280088 for queries.`;
  };

  const patient = selectedPatientId ? getPatient(selectedPatientId) : null;

  const typeColors = {
    'follow-up': 'bg-purple-100 text-purple-600 border-purple-200',
    reminder: 'bg-blue-100 text-blue-600 border-blue-200',
    overdue: 'bg-red-100 text-red-600 border-red-200',
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Notifications & Follow-ups</h2>
        <p className="text-gray-500">Manage reminders and patient follow-ups - {selectedBranch}</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Notification List */}
        <div className="col-span-2">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary-500" />
              Pending Actions
            </h3>

            <div className="space-y-3">
              {branchNotifications.map((notification) => {
                const patientData = getPatient(notification.patientId);
                return (
                  <div
                    key={notification.id}
                    className={`p-4 rounded-lg border ${
                      notification.type === 'overdue'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-panel-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          notification.type === 'overdue'
                            ? 'bg-red-100 text-red-600'
                            : notification.type === 'follow-up'
                            ? 'bg-purple-100 text-purple-600'
                            : 'bg-blue-100 text-blue-600'
                        }`}
                      >
                        {notification.type === 'overdue' ? (
                          <AlertCircle className="w-5 h-5" />
                        ) : notification.type === 'follow-up' ? (
                          <RefreshCw className="w-5 h-5" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-800">
                            {notification.patientName}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              notification.isSent
                                ? 'bg-emerald-100 text-emerald-700'
                                : notification.type === 'overdue'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {notification.isSent ? 'Sent' : notification.type === 'overdue' ? 'Urgent' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                        <p className="text-xs text-gray-500">
                          Scheduled: {new Date(notification.scheduledDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {!notification.isSent && patientData && (
                          <>
                            <button
                              onClick={() =>
                                handleSendReminder(
                                  notification.id,
                                  notification.patientId,
                                  notification.patientName,
                                  patientData.branch
                                )
                              }
                              className="btn btn-primary text-sm"
                            >
                              <Send className="w-4 h-4" />
                              Send SMS
                            </button>
                            <button
                              onClick={() => setSelectedPatientId(notification.patientId)}
                              className="btn bg-green-500 hover:bg-green-600 text-white text-sm"
                            >
                              <MessageSquare className="w-4 h-4" />
                              WhatsApp
                            </button>
                          </>
                        )}
                        {notification.isSent && (
                          <div className="flex items-center gap-1 text-emerald-600 text-sm">
                            <CheckCircle className="w-4 h-4" />
                            Sent
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {branchNotifications.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No pending notifications</p>
                </div>
              )}
            </div>
          </div>

          {/* Overdue Check-ins */}
          <div className="card mt-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Overdue Check-ins
            </h3>
            <div className="space-y-3">
              {patients
                .filter(
                  (p) =>
                    p.branch === selectedBranch &&
                    p.status === 'No Show'
                )
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <Phone className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{p.fullName}</p>
                        <p className="text-sm text-gray-500">
                          {p.department} - {p.appointmentTime}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        addToast(`Calling ${p.fullName} at ${p.phone}`, 'info');
                      }}
                      className="btn bg-red-500 hover:bg-red-600 text-white text-sm"
                    >
                      <Phone className="w-4 h-4" />
                      Call
                    </button>
                  </div>
                ))}
              {patients.filter((p) => p.branch === selectedBranch && p.status === 'No Show')
                .length === 0 && (
                <div className="text-center py-6 text-gray-400">
                  <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No overdue check-ins</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Message Preview */}
        <div className="card h-fit sticky top-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-500" />
            Message Preview
          </h3>

          {patient ? (
            <div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Patient
                </label>
                <select
                  className="select"
                  value={selectedPatientId || ''}
                  onChange={(e) => setSelectedPatientId(e.target.value || null)}
                >
                  <option value="">Select a patient</option>
                  {patients
                    .filter((p) => p.branch === selectedBranch)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName}
                      </option>
                    ))}
                </select>
              </div>

              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-green-700">
                    WhatsApp Message
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {generateMessage({
                    fullName: patient.fullName,
                    branch: patient.branch,
                    appointmentDate: patient.appointmentDate,
                    appointmentTime: patient.appointmentTime,
                  })}
                </p>
              </div>

              <button
                onClick={() => {
                  const message = encodeURIComponent(
                    generateMessage({
                      fullName: patient.fullName,
                      branch: patient.branch,
                      appointmentDate: patient.appointmentDate,
                      appointmentTime: patient.appointmentTime,
                    })
                  );
                  window.open(`https://wa.me/${patient.phone.replace(/\D/g, '')}?text=${message}`, '_blank');
                  addToast(`Opening WhatsApp for ${patient.fullName}`, 'success');
                }}
                className="btn w-full mt-4 bg-green-500 hover:bg-green-600 text-white"
              >
                <Send className="w-4 h-4" />
                Send via WhatsApp
              </button>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Select a patient to preview message</p>
              <select
                className="select mt-4"
                value={selectedPatientId || ''}
                onChange={(e) => setSelectedPatientId(e.target.value || null)}
              >
                <option value="">Select a patient</option>
                {patients
                  .filter((p) => p.branch === selectedBranch)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
