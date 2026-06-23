import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../../api/apiClient";
import { Patient, Appointment, DashboardStats } from "../../../types";

export const clinicalKeys = {
  allPatients: ["patients"] as const,
  patientList: (search: string) => [...clinicalKeys.allPatients, { search }] as const,
  allAppointments: ["appointments"] as const,
  appointmentsList: (date?: string) => [...clinicalKeys.allAppointments, { date }] as const,
  stats: ["stats"] as const,
};

export const usePatients = (searchTerm: string) => {
  return useQuery({
    queryKey: clinicalKeys.patientList(searchTerm),
    queryFn: async ({ signal }) => {
      const { data } = await apiClient.get<Patient[]>("/patients", {
        params: { search: searchTerm },
        signal,
      });
      return data;
    },
  });
};

export const useCreatePatient = () => {
  const queryClient = useQueryClient();
  return useMutation<Patient, { message: string; detail?: string; status: number }, Omit<Patient, "id" | "lastVisit">>({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post<Patient>("/patients", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allPatients });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.stats });
    },
  });
};

export const useUpdatePatient = () => {
  const queryClient = useQueryClient();
  return useMutation<Patient, { message: string; detail?: string }, { id: string; payload: Partial<Patient> }>({
    mutationFn: async ({ id, payload }) => {
      const { data } = await apiClient.put<Patient>(`/patients/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allPatients });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allAppointments });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.stats });
    },
  });
};

export const useDeletePatient = () => {
  const queryClient = useQueryClient();
  return useMutation<void, { message: string }, string>({
    mutationFn: async (id) => {
      await apiClient.delete(`/patients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allPatients });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allAppointments });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.stats });
    },
  });
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: clinicalKeys.stats,
    queryFn: async () => {
      const { data } = await apiClient.get<DashboardStats>("/stats");
      return data;
    },
    refetchInterval: 1000 * 45,
  });
};

export const useAppointments = (date?: string) => {
  return useQuery({
    queryKey: clinicalKeys.appointmentsList(date),
    queryFn: async ({ signal }) => {
      const { data } = await apiClient.get<Appointment[]>("/appointments", {
        params: { date },
        signal,
      });
      return data;
    },
  });
};

export const useCreateAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation<Appointment, { message: string }, Omit<Appointment, "id" | "patientName" | "status" | "doctorName">>({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post<Appointment>("/appointments", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allAppointments });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allPatients });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.stats });
    },
  });
};

export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation<Appointment, { message: string }, { id: string; payload: Partial<Appointment> }>({
    mutationFn: async ({ id, payload }) => {
      const { data } = await apiClient.put<Appointment>(`/appointments/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clinicalKeys.allAppointments });
      queryClient.invalidateQueries({ queryKey: clinicalKeys.stats });
    },
  });
};

export default usePatients;
