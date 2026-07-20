import {
  Stethoscope,
  Baby,
  Heart,
  Scan,
  Activity,
  Smile,
  FlaskConical,
  Ear,
  Bone,
  Eye,
  Users,
  HeartPulse,
  Headphones,
  Apple,
  Sparkles,
  Droplet,
  Clock,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Department } from '../types';
import { departments, doctors } from '../data/mockData';

const departmentIcons: Record<Department, React.ReactNode> = {
  'Internal Medicine': <Stethoscope className="w-6 h-6" />,
  Pediatrics: <Baby className="w-6 h-6" />,
  'OB-GYN': <Heart className="w-6 h-6" />,
  Radiology: <Scan className="w-6 h-6" />,
  'General Medicine': <Activity className="w-6 h-6" />,
  Dental: <Smile className="w-6 h-6" />,
  Laboratory: <FlaskConical className="w-6 h-6" />,
  ENT: <Ear className="w-6 h-6" />,
  Orthopedics: <Bone className="w-6 h-6" />,
  Ophthalmology: <Eye className="w-6 h-6" />,
  'Family Medicine': <Users className="w-6 h-6" />,
  Cardiology: <HeartPulse className="w-6 h-6" />,
  Audiology: <Headphones className="w-6 h-6" />,
  Nutrition: <Apple className="w-6 h-6" />,
  Dermatology: <Sparkles className="w-6 h-6" />,
  Diabetology: <Droplet className="w-6 h-6" />,
};

export function DepartmentAssignment() {
  const { patients, selectedBranch } = useApp();
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);

  const getDepartmentStats = (dept: Department) => {
    const deptPatients = patients.filter(
      (p) => p.department === dept && p.branch === selectedBranch
    );
    return {
      total: deptPatients.length,
      waiting: deptPatients.filter((p) => p.status === 'Waiting').length,
      inProgress: deptPatients.filter((p) => p.status === 'In Progress').length,
    };
  };

  const getDepartmentDoctors = (dept: Department) =>
    doctors.filter((d) => d.department === dept);

  const selectedDeptDoctors = selectedDepartment ? getDepartmentDoctors(selectedDepartment) : [];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Departments</h2>
        <p className="text-gray-500">View departments and assign doctors - {selectedBranch}</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Department List */}
        <div className="col-span-2">
          <div className="grid grid-cols-4 gap-3">
            {departments.map((dept) => {
              const stats = getDepartmentStats(dept.name);
              const isSelected = selectedDepartment === dept.name;
              return (
                <button
                  key={dept.name}
                  onClick={() => setSelectedDepartment(isSelected ? null : dept.name)}
                  className={`card card-hover text-left p-4 transition-all ${
                    isSelected
                      ? 'ring-2 ring-primary-500 bg-primary-50 border-primary-200'
                      : ''
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                      isSelected ? 'bg-primary-500 text-white' : 'bg-primary-100 text-primary-600'
                    }`}
                  >
                    {departmentIcons[dept.name]}
                  </div>
                  <h3 className="font-semibold text-sm text-gray-800 line-clamp-2">
                    {dept.name}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
                      {stats.total} patients
                    </span>
                    {stats.waiting > 0 && (
                      <span className="px-2 py-0.5 bg-amber-100 rounded-full text-amber-700">
                        {stats.waiting} waiting
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Doctor Assignment Panel */}
        <div className="card h-fit sticky top-6">
          <h3 className="font-semibold text-gray-800 mb-4">
            {selectedDepartment ? `${selectedDepartment} Doctors` : 'Select a Department'}
          </h3>

          {selectedDepartment ? (
            <div className="space-y-3">
              {selectedDeptDoctors.map((doctor) => {
                const doctorPatients = patients.filter(
                  (p) => p.doctorId === doctor.id && p.branch === selectedBranch
                );
                const waiting = doctorPatients.filter((p) => p.status === 'Waiting').length;

                return (
                  <div
                    key={doctor.id}
                    className="p-3 bg-panel-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <UserCheck className="w-5 h-5 text-primary-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{doctor.name}</p>
                        <p className="text-xs text-gray-500">{doctor.department}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>~{doctor.estimatedWaitTime} min wait</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-600 text-xs">
                          {doctorPatients.length} total
                        </span>
                        {waiting > 0 && (
                          <span className="px-2 py-0.5 bg-amber-100 rounded text-amber-700 text-xs">
                            {waiting} waiting
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {selectedDeptDoctors.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No doctors available for this department
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Click a department to view doctors</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
