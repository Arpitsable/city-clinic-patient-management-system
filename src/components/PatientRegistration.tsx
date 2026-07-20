import { Search, UserPlus, User, Phone, CreditCard, Calendar, MapPin, FileText } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Patient, InsuranceProvider, Department, DealStatus, Branch } from '../types';
import { branches, insuranceProviders, departments, doctors, nationalities } from '../data/mockData';

export function PatientRegistration() {
  const {
    patients,
    selectedBranch,
    addPatient,
    updatePatient,
    addToast,
    setSelectedBranch,
  } = useApp();

  const [mode, setMode] = useState<'search' | 'new'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [foundPatient, setFoundPatient] = useState<Patient | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    civilId: '',
    passportNo: '',
    phone: '',
    nationality: 'Kuwaiti',
    dob: '',
    gender: 'Male' as 'Male' | 'Female',
    insurance: 'Self Pay' as InsuranceProvider,
    department: '' as Department | '',
    doctorId: '',
    appointmentTime: '',
    notes: '',
  });

  const handleSearch = () => {
    const patient = patients.find(
      (p) =>
        p.phone.includes(searchQuery) ||
        p.civilId?.includes(searchQuery) ||
        p.passportNo?.includes(searchQuery)
    );
    if (patient) {
      setFoundPatient(patient);
      addToast('Patient found!', 'success');
    } else {
      addToast('Patient not found. Please register as new patient.', 'warning');
      setMode('new');
    }
  };

  const handleCheckIn = () => {
    if (foundPatient) {
      updatePatient(foundPatient.id, {
        status: 'Waiting',
        dealStatus: 'Checked In',
        branch: selectedBranch,
      });
      addToast(`${foundPatient.fullName} checked in successfully!`, 'success');
      setFoundPatient(null);
      setSearchQuery('');
    }
  };

  const handleNewPatient = () => {
    if (!formData.fullName || !formData.phone || !formData.department || !formData.doctorId || !formData.appointmentTime) {
      addToast('Please fill in all required fields', 'error');
      return;
    }

    const newPatient: Patient = {
      id: `p-${Date.now()}`,
      fullName: formData.fullName,
      civilId: formData.civilId || undefined,
      passportNo: formData.passportNo || undefined,
      phone: formData.phone,
      nationality: formData.nationality,
      dob: formData.dob || '1990-01-01',
      gender: formData.gender,
      insurance: formData.insurance,
      dealStatus: 'Checked In',
      branch: selectedBranch,
      department: formData.department as Department,
      doctorId: formData.doctorId,
      appointmentTime: formData.appointmentTime,
      appointmentDate: new Date().toISOString().split('T')[0],
      status: 'Waiting',
      isWalkIn: true,
      createdAt: new Date().toISOString(),
      notes: formData.notes || undefined,
    };

    addPatient(newPatient);
    addToast(`${newPatient.fullName} registered successfully!`, 'success');
    setFormData({
      fullName: '',
      civilId: '',
      passportNo: '',
      phone: '',
      nationality: 'Kuwaiti',
      dob: '',
      gender: 'Male',
      insurance: 'Self Pay',
      department: '',
      doctorId: '',
      appointmentTime: '',
      notes: '',
    });
    setMode('search');
  };

  const filteredDoctors = formData.department
    ? doctors.filter((d) => d.department === formData.department)
    : [];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Patient Registration & Check-In</h2>
        <p className="text-gray-500">Register new patients or check-in returning patients</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setMode('search')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
            mode === 'search'
              ? 'bg-primary-500 text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Search className="w-5 h-5" />
          Returning Patient
        </button>
        <button
          onClick={() => setMode('new')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
            mode === 'new'
              ? 'bg-accent-500 text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          <UserPlus className="w-5 h-5" />
          New Patient
        </button>
      </div>

      {/* Search Mode */}
      {mode === 'search' && (
        <div className="card max-w-2xl mx-auto">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search by Phone, Civil ID, or Passport No.
              </label>
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="e.g., +965 9912 3456 or Civil ID"
                    className="input pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <button onClick={handleSearch} className="btn btn-primary">
                  Search
                </button>
              </div>
            </div>

            {foundPatient && (
              <div className="bg-panel-50 rounded-xl p-6 border border-accent-200">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-accent-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">{foundPatient.fullName}</h3>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <p className="flex items-center gap-2 text-gray-600">
                        <Phone className="w-4 h-4" />
                        {foundPatient.phone}
                      </p>
                      <p className="flex items-center gap-2 text-gray-600">
                        <CreditCard className="w-4 h-4" />
                        {foundPatient.insurance}
                      </p>
                      <p className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        {foundPatient.appointmentTime} - {foundPatient.department}
                      </p>
                      <p className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        {foundPatient.branch}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button onClick={handleCheckIn} className="btn btn-primary flex-1">
                    <UserPlus className="w-4 h-4" />
                    Check In at {selectedBranch}
                  </button>
                  <button
                    onClick={() => {
                      setFoundPatient(null);
                      setSearchQuery('');
                    }}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Patient Form */}
      {mode === 'new' && (
        <div className="card max-w-4xl mx-auto">
          <div className="grid grid-cols-2 gap-6">
            {/* Personal Information */}
            <div className="col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-primary-500" />
                Personal Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Patient's full name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Civil ID (Kuwaiti)
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="12-digit Civil ID"
                    value={formData.civilId}
                    onChange={(e) => setFormData({ ...formData, civilId: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Passport No. (Expat)
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Passport number"
                    value={formData.passportNo}
                    onChange={(e) => setFormData({ ...formData, passportNo: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="+965 9XXX XXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nationality
                  </label>
                  <select
                    className="select"
                    value={formData.nationality}
                    onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                  >
                    {nationalities.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        checked={formData.gender === 'Male'}
                        onChange={() => setFormData({ ...formData, gender: 'Male' })}
                        className="w-4 h-4 text-primary-500"
                      />
                      <span>Male</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        checked={formData.gender === 'Female'}
                        onChange={() => setFormData({ ...formData, gender: 'Female' })}
                        className="w-4 h-4 text-primary-500"
                      />
                      <span>Female</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Insurance Selection */}
            <div className="col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-accent-500" />
                Insurance & Payment
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {insuranceProviders.map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => setFormData({ ...formData, insurance: provider })}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                      formData.insurance === provider
                        ? 'bg-primary-500 text-white border-primary-500'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300'
                    }`}
                  >
                    {provider}
                  </button>
                ))}
              </div>
            </div>

            {/* Appointment Details */}
            <div className="col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-500" />
                Appointment Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Branch
                  </label>
                  <select
                    className="select"
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value as Branch)}
                  >
                    {branches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="select"
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value as Department, doctorId: '' })
                    }
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Doctor <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="select"
                    value={formData.doctorId}
                    onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                    disabled={!formData.department}
                  >
                    <option value="">Select doctor</option>
                    {filteredDoctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} (~{d.estimatedWaitTime} min wait)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Appointment Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    className="input"
                    value={formData.appointmentTime}
                    onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    className="input"
                    rows={2}
                    placeholder="Any special notes or symptoms..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="col-span-2">
              <button
                onClick={handleNewPatient}
                className="btn w-full bg-primary-500 hover:bg-primary-600 text-white py-3 text-lg font-semibold border-b-4 border-accent-500"
              >
                <UserPlus className="w-5 h-5" />
                Register & Check In Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
