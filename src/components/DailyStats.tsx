import {
  Users,
  UserCheck,
  Clock,
  DollarSign,
  Shield,
  UserX,
  TrendingUp,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function DailyStats() {
  const { getTodaysStats, patients, selectedBranch } = useApp();

  const stats = getTodaysStats();
  const branchPatients = patients.filter((p) => p.branch === selectedBranch);

  const statCards = [
    {
      label: 'Total Patients Today',
      value: stats.totalPatients,
      icon: <Users className="w-6 h-6" />,
      color: 'bg-primary-500',
      textColor: 'text-primary-500',
      bgLight: 'bg-primary-50',
    },
    {
      label: 'Checked In',
      value: stats.checkedIn,
      icon: <UserCheck className="w-6 h-6" />,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-500',
      bgLight: 'bg-emerald-50',
    },
    {
      label: 'Pending Check-In',
      value: stats.pending,
      icon: <Clock className="w-6 h-6" />,
      color: 'bg-amber-500',
      textColor: 'text-amber-500',
      bgLight: 'bg-amber-50',
    },
    {
      label: 'Revenue Collected',
      value: `${stats.revenueCollected} KD`,
      icon: <DollarSign className="w-6 h-6" />,
      color: 'bg-accent-500',
      textColor: 'text-accent-500',
      bgLight: 'bg-accent-50',
    },
    {
      label: 'No Shows',
      value: stats.noShows,
      icon: <UserX className="w-6 h-6" />,
      color: 'bg-red-500',
      textColor: 'text-red-500',
      bgLight: 'bg-red-50',
    },
    {
      label: 'Busiest Department',
      value: stats.busiestDepartment,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-purple-500',
      textColor: 'text-purple-500',
      bgLight: 'bg-purple-50',
      isText: true,
    },
  ];

  // Calculate department distribution
  const deptCounts: Record<string, number> = {};
  branchPatients.forEach((p) => {
    deptCounts[p.department] = (deptCounts[p.department] || 0) + 1;
  });
  const sortedDepts = Object.entries(deptCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Calculate status distribution
  const statusCounts = {
    Waiting: branchPatients.filter((p) => p.status === 'Waiting').length,
    'In Progress': branchPatients.filter((p) => p.status === 'In Progress').length,
    Done: branchPatients.filter((p) => p.status === 'Done').length,
    'No Show': branchPatients.filter((p) => p.status === 'No Show').length,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Daily Statistics</h2>
        <p className="text-gray-500">Overview of today's performance at {selectedBranch}</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bgLight}`}>
                <div className={stat.textColor}>{stat.icon}</div>
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.textColor} ${stat.isText ? 'text-lg' : ''}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Insurance vs Self-Pay */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary-500" />
            Insurance vs Self-Pay
          </h3>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Insurance</span>
                <span className="font-semibold text-primary-500">
                  {stats.insuranceVsSelfPay.insurance} patients
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      stats.totalPatients > 0
                        ? (stats.insuranceVsSelfPay.insurance / stats.totalPatients) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Self Pay</span>
                <span className="font-semibold text-accent-500">
                  {stats.insuranceVsSelfPay.selfPay} patients
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      stats.totalPatients > 0
                        ? (stats.insuranceVsSelfPay.selfPay / stats.totalPatients) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary-500 rounded-full" />
              <span className="text-sm text-gray-600">
                {stats.totalPatients > 0
                  ? Math.round((stats.insuranceVsSelfPay.insurance / stats.totalPatients) * 100)
                  : 0}
                % Insurance
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-accent-500 rounded-full" />
              <span className="text-sm text-gray-600">
                {stats.totalPatients > 0
                  ? Math.round((stats.insuranceVsSelfPay.selfPay / stats.totalPatients) * 100)
                  : 0}
                % Self Pay
              </span>
            </div>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-primary-500" />
            Status Distribution
          </h3>
          <div className="space-y-3">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className="flex items-center gap-3">
                <div
                  className={`w-24 text-xs font-medium px-2 py-1 rounded text-center ${
                    status === 'Waiting'
                      ? 'bg-amber-100 text-amber-700'
                      : status === 'In Progress'
                      ? 'bg-blue-100 text-blue-700'
                      : status === 'Done'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {status}
                </div>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      status === 'Waiting'
                        ? 'bg-amber-500'
                        : status === 'In Progress'
                        ? 'bg-blue-500'
                        : status === 'Done'
                        ? 'bg-emerald-500'
                        : 'bg-red-500'
                    }`}
                    style={{
                      width: `${stats.totalPatients > 0 ? (count / stats.totalPatients) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right text-sm font-medium text-gray-600">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Departments */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-500" />
            Top Departments Today
          </h3>
          <div className="space-y-3">
            {sortedDepts.map(([dept, count], index) => (
              <div key={dept} className="flex items-center gap-3">
                <span className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded-full text-xs font-semibold text-gray-600">
                  {index + 1}
                </span>
                <span className="flex-1 text-sm text-gray-700">{dept}</span>
                <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                  {count} patients
                </span>
              </div>
            ))}
            {sortedDepts.length === 0 && (
              <p className="text-center text-gray-400 py-4">No patients today</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Today's Summary
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <p className="text-3xl font-bold">{stats.totalPatients}</p>
              <p className="text-xs text-primary-100">Total Visits</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <p className="text-3xl font-bold">{stats.checkedIn}</p>
              <p className="text-xs text-primary-100">Completed</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <p className="text-3xl font-bold">{stats.revenueCollected}</p>
              <p className="text-xs text-primary-100">KD Revenue</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <p className="text-3xl font-bold">
                {stats.totalPatients > 0
                  ? Math.round((stats.checkedIn / stats.totalPatients) * 100)
                  : 0}
                %
              </p>
              <p className="text-xs text-primary-100">Completion Rate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
