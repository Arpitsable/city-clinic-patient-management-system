export type Branch = 'Mirqab' | 'Fahaheel' | 'Royal City' | 'Mahboula' | 'Khaitan';

export type Department =
  | 'Internal Medicine'
  | 'Pediatrics'
  | 'OB-GYN'
  | 'Radiology'
  | 'General Medicine'
  | 'Dental'
  | 'Laboratory'
  | 'ENT'
  | 'Orthopedics'
  | 'Ophthalmology'
  | 'Family Medicine'
  | 'Cardiology'
  | 'Audiology'
  | 'Nutrition'
  | 'Dermatology'
  | 'Diabetology';

export type InsuranceProvider =
  | 'Ahleia'
  | 'Cigna'
  | 'MetLife'
  | 'MSH'
  | 'NAS'
  | 'National Life'
  | 'NextCare'
  | 'NOW Health'
  | 'Protection'
  | 'SAICO'
  | 'WapMed'
  | 'Warba'
  | 'GlobeMed'
  | 'Self Pay';

export type PaymentMethod = 'Cash' | 'KNET' | 'Credit Card' | 'Insurance';

export type AppointmentStatus = 'Waiting' | 'In Progress' | 'Done' | 'No Show';

export type DealStatus =
  | 'Inquiry Received'
  | 'Appointment Booked'
  | 'Checked In'
  | 'With Doctor'
  | 'Billing/Payment'
  | 'Closed'
  | 'Follow-up Scheduled';

export interface Doctor {
  id: string;
  name: string;
  department: Department;
  estimatedWaitTime: number; // in minutes
}

export interface Patient {
  id: string;
  fullName: string;
  civilId?: string;
  passportNo?: string;
  phone: string;
  nationality: string;
  dob: string;
  gender: 'Male' | 'Female';
  insurance: InsuranceProvider;
  dealStatus: DealStatus;
  branch: Branch;
  department: Department;
  doctorId: string;
  appointmentTime: string;
  appointmentDate: string;
  status: AppointmentStatus;
  isWalkIn: boolean;
  createdAt: string;
  notes?: string;
  followUpDate?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  time: string;
  department: Department;
  doctorName: string;
  status: AppointmentStatus;
  branch: Branch;
}

export interface BillingRecord {
  id: string;
  patientId: string;
  patientName: string;
  services: BillingService[];
  totalAmount: number;
  insuranceCoverage: number;
  patientResponsibility: number;
  paymentMethod: PaymentMethod;
  isPaid: boolean;
  createdAt: string;
}

export interface BillingService {
  name: string;
  fee: number;
}

export interface DailyStats {
  totalPatients: number;
  checkedIn: number;
  pending: number;
  revenueCollected: number;
  insuranceVsSelfPay: { insurance: number; selfPay: number };
  noShows: number;
  busiestDepartment: Department;
}

export interface Notification {
  id: string;
  patientId: string;
  patientName: string;
  type: 'follow-up' | 'reminder' | 'overdue';
  message: string;
  scheduledDate: string;
  isSent: boolean;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
