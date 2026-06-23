export type PatientStatus = "active" | "archived" | "treatment";

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  tajNumber: string;
  email: string;
  phoneNumber: string;
  lastVisit: string;
  status: PatientStatus;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: "scheduled" | "completed" | "cancelled";
}

export interface DashboardStats {
  totalPatients: number;
  activePatients: number;
  todayAppointmentsCount: number;
  scheduledToday: number;
  pendingAppointments: number;
  occupancyPercent: number;
}
