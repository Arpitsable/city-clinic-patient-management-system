import { CreditCard, DollarSign, FileText, Plus, Trash2, CheckCircle, Receipt, Printer } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Patient, PaymentMethod, BillingService } from '../types';
import { sampleServices, doctors } from '../data/mockData';

export function Billing() {
  const { patients, billingRecords, addBillingRecord, updateBillingRecord, addToast, selectedBranch } = useApp();
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [services, setServices] = useState<BillingService[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [insuranceCoverage, setInsuranceCoverage] = useState(0);

  const branchPatients = patients.filter(
    (p) => p.branch === selectedBranch && (p.status === 'Done' || p.dealStatus === 'Billing/Payment')
  );

  const unpaidRecords = billingRecords.filter((r) => !r.isPaid);

  const totalAmount = services.reduce((sum, s) => sum + s.fee, 0);
  const patientResponsibility = totalAmount - insuranceCoverage;

  const addService = (service: { name: string; fee: number }) => {
    setServices([...services, { ...service, id: `svc-${Date.now()}` }]);
  };

  const removeService = (index: number) => {
    setServices(services.filter((_, i) => i !== index));
  };

  const handleCreateBill = () => {
    if (!selectedPatient) {
      addToast('Please select a patient', 'error');
      return;
    }
    if (services.length === 0) {
      addToast('Please add at least one service', 'error');
      return;
    }

    const record = {
      id: `bill-${Date.now()}`,
      patientId: selectedPatient.id,
      patientName: selectedPatient.fullName,
      services,
      totalAmount,
      insuranceCoverage,
      patientResponsibility,
      paymentMethod,
      isPaid: false,
      createdAt: new Date().toISOString(),
    };

    addBillingRecord(record);
    addToast(`Bill created for ${selectedPatient.fullName}`, 'success');
    setSelectedPatient(null);
    setServices([]);
    setInsuranceCoverage(0);
  };

  const handleCollectPayment = (recordId: string) => {
    updateBillingRecord(recordId, { isPaid: true });
    addToast('Payment collected successfully!', 'success');
  };

  const getDoctorName = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    return doctor?.name || 'Unknown';
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Billing</h2>
        <p className="text-gray-500">Create bills and collect payments - {selectedBranch}</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* New Bill Form */}
        <div className="col-span-2 card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-500" />
            Create New Bill
          </h3>

          {/* Patient Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Patient
            </label>
            <select
              className="select"
              value={selectedPatient?.id || ''}
              onChange={(e) => {
                const patient = branchPatients.find((p) => p.id === e.target.value);
                setSelectedPatient(patient || null);
                if (patient && patient.insurance !== 'Self Pay') {
                  setInsuranceCoverage(Math.round(totalAmount * 0.8));
                }
              }}
            >
              <option value="">Select a patient</option>
              {branchPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} - {p.department} ({getDoctorName(p.doctorId)})
                </option>
              ))}
            </select>
          </div>

          {selectedPatient && (
            <>
              {/* Patient Info Card */}
              <div className="bg-panel-50 rounded-lg p-4 mb-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{selectedPatient.fullName}</p>
                  <p className="text-sm text-gray-500">
                    {selectedPatient.department} | {selectedPatient.insurance}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`badge ${
                      selectedPatient.insurance === 'Self Pay'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-accent-100 text-accent-700'
                    }`}
                  >
                    {selectedPatient.insurance === 'Self Pay' ? 'Self Pay' : 'Insurance'}
                  </span>
                </div>
              </div>

              {/* Services */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Services
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {sampleServices.map((service) => (
                    <button
                      key={service.name}
                      onClick={() => addService(service)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-primary-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Plus className="w-3 h-3 inline mr-1" />
                      {service.name} ({service.fee} KD)
                    </button>
                  ))}
                </div>

                {services.length > 0 && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                            Service
                          </th>
                          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">
                            Fee
                          </th>
                          <th className="px-3 py-2 w-10"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {services.map((service, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 text-sm">{service.name}</td>
                            <td className="px-3 py-2 text-sm text-right font-medium">
                              {service.fee} KD
                            </td>
                            <td className="px-3 py-2">
                              <button
                                onClick={() => removeService(index)}
                                className="p-1 hover:bg-red-100 rounded text-red-500"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Insurance Coverage */}
              {selectedPatient.insurance !== 'Self Pay' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Insurance Coverage (KD)
                  </label>
                  <input
                    type="number"
                    className="input w-40"
                    value={insuranceCoverage}
                    onChange={(e) => setInsuranceCoverage(Number(e.target.value))}
                    min={0}
                    max={totalAmount}
                  />
                </div>
              )}

              {/* Payment Method */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <div className="flex gap-2">
                  {(['Cash', 'KNET', 'Credit Card', 'Insurance'] as const).map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        paymentMethod === method
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="bg-primary-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{totalAmount} KD</span>
                </div>
                {insuranceCoverage > 0 && (
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Insurance Coverage</span>
                    <span className="font-medium text-emerald-600">-{insuranceCoverage} KD</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-primary-200">
                  <span className="font-semibold text-gray-800">Patient Responsibility</span>
                  <span className="text-xl font-bold text-primary-600">
                    {patientResponsibility} KD
                  </span>
                </div>
              </div>

              {/* Create Bill Button */}
              <button
                onClick={handleCreateBill}
                className="btn w-full bg-primary-500 hover:bg-primary-600 text-white py-3 font-semibold border-b-4 border-accent-500"
              >
                <FileText className="w-4 h-4" />
                Create Bill
              </button>
            </>
          )}
        </div>

        {/* Pending Payments */}
        <div className="card h-fit sticky top-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-accent-500" />
            Pending Payments
          </h3>

          <div className="space-y-3">
            {unpaidRecords.map((record) => (
              <div
                key={record.id}
                className="p-3 bg-panel-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-800 text-sm">{record.patientName}</p>
                  <span className="text-lg font-bold text-primary-500">
                    {record.patientResponsibility} KD
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  {record.services.map((s) => s.name).join(', ')}
                </p>
                <button
                  onClick={() => handleCollectPayment(record.id)}
                  className="btn w-full bg-accent-500 hover:bg-accent-600 text-white text-sm py-2 border-b-2 border-accent-600"
                >
                  <CheckCircle className="w-4 h-4" />
                  Collect Payment
                </button>
              </div>
            ))}

            {unpaidRecords.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No pending payments</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
