import React, { useState, useEffect, useMemo } from "react";
import {
  Paper,
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Alert,
} from "@mui/material";
import { Plus, Check, X, Clock, User } from "lucide-react";
import {
  useAppointments,
  useCreateAppointment,
  useUpdateAppointment,
  usePatients,
} from "../../patients/hooks/usePatients";
import { Patient, Appointment } from "../../../types";

interface AppointmentSchedulerProps {
  preselectedPatient: Patient | null;
  onClearPreselectedPatient: () => void;
}

const DOCTORS = [
  { id: "doc-1", name: "Dr. Kiss Endre", role: "Cardiology Specialist" },
  { id: "doc-2", name: "Dr. Molnár Zsófia", role: "Neurology Specialist" },
  { id: "doc-3", name: "Dr. Horváth Tamás", role: "General Practice Chief" },
];

function formatTajDisplay(taj: string): string {
  const clean = taj.replace(/\s|-/g, "");
  if (clean.length === 9) {
    return `${clean.substring(0, 3)} ${clean.substring(3, 6)} ${clean.substring(6, 9)}`;
  }
  return taj;
}

export const AppointmentScheduler: React.FC<AppointmentSchedulerProps> = ({
  preselectedPatient,
  onClearPreselectedPatient,
}) => {
  const [selectedDate, setSelectedDate] = useState("2026-06-15");
  const { data: appointments, isLoading } = useAppointments(selectedDate);
  const { data: allPatients } = usePatients("");

  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [formFields, setFormFields] = useState({
    patientId: "",
    doctorId: "doc-1",
    appointmentDate: "2026-06-15",
    appointmentTime: "09:00",
    reason: "",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (preselectedPatient) {
      setFormFields({
        patientId: preselectedPatient.id,
        doctorId: "doc-1",
        appointmentDate: "2026-06-15",
        appointmentTime: "10:00",
        reason: "Follow-up consultation",
      });
      setBookingOpen(true);
    }
  }, [preselectedPatient]);

  const handleOpenBooking = () => {
    setFormFields({
      patientId: "",
      doctorId: "doc-1",
      appointmentDate: selectedDate,
      appointmentTime: "09:00",
      reason: "",
    });
    setFormError("");
    setBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setBookingOpen(false);
    onClearPreselectedPatient();
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formFields.patientId) {
      setFormError("You must select a registered patient.");
      return;
    }
    if (!formFields.reason.trim()) {
      setFormError("Please enter a short medical diagnosis context.");
      return;
    }

    createAppointment.mutate(
      {
        patientId: formFields.patientId,
        doctorId: formFields.doctorId,
        appointmentDate: formFields.appointmentDate,
        appointmentTime: formFields.appointmentTime,
        reason: formFields.reason.trim(),
      },
      {
        onSuccess: () => {
          setBookingOpen(false);
          onClearPreselectedPatient();
        },
        onError: (err: any) => {
          setFormError(err.message || "Operation failed.");
        },
      }
    );
  };

  const handleStatusChange = (id: string, nextStatus: "completed" | "cancelled") => {
    updateAppointment.mutate({
      id,
      payload: { status: nextStatus },
    });
  };

  const doctorSchedules = useMemo(() => {
    const list = appointments || [];
    const grouped: Record<string, Appointment[]> = {
      "doc-1": [],
      "doc-2": [],
      "doc-3": [],
    };
    list.forEach((apt) => {
      if (grouped[apt.doctorId]) {
        grouped[apt.doctorId].push(apt);
      }
    });
    return grouped;
  }, [appointments]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" color="text.primary" sx={{ fontWeight: 750, tracking: "-0.01em" }}>
            Doctor Appointment Scheduler
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Coordinate clinic schedules, follow-up slots, and patient visit statuses by medical practitioner.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="secondary"
          startIcon={<Plus size={18} />}
          onClick={handleOpenBooking}
          sx={{ boxShadow: "0 4px 6px -1px rgba(2, 132, 199, 0.15)" }}
          size="medium"
          id="btn-schedule-appt"
        >
          Book Consultation Slot
        </Button>
      </Box>

      <Paper sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid", borderColor: "grey.100", flexWrap: "wrap", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <TextField
            label="Schedule Calendar Date"
            type="date"
            size="small"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            id="input-schedule-date"
            sx={{ width: 220 }}
          />
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setSelectedDate("2026-06-15")}
              sx={{ fontWeight: 600 }}
            >
              Today (Jun 15)
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setSelectedDate("2026-06-16")}
              sx={{ fontWeight: 600 }}
            >
              Tomorrow (Jun 16)
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "primary.main" }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 550 }}>Scheduled</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "success.main" }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 550 }}>Completed</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "grey.400" }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 550 }}>Cancelled</Typography>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 3 }}>
        {DOCTORS.map((doc) => {
          const docApts = doctorSchedules[doc.id] || [];

          return (
            <Paper
              key={doc.id}
              sx={{
                p: 2,
                minHeight: "450px",
                display: "flex",
                flexDirection: "column",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "grey.100",
                borderRadius: 3,
              }}
            >
              <Box sx={{ mb: 2, pb: 1.5, borderBottom: "1px solid", borderColor: "grey.100" }}>
                <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 750 }} noWrap>
                  {doc.name}
                </Typography>
                <Typography variant="caption" color="primary.dark" sx={{ fontWeight: 600, display: "block" }}>
                  {doc.role}
                </Typography>
              </Box>

              <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1.5 }}>
                {isLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                    <Typography variant="caption" color="text.secondary">Loading slots...</Typography>
                  </Box>
                ) : docApts.length === 0 ? (
                  <Box sx={{ py: 6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", bgcolor: "#f8fafc", borderRadius: 2, border: "1px dashed #cbd5e1", flexGrow: 1, px: 2 }}>
                    <Clock size={24} className="text-slate-300 mb-1" />
                    <Typography variant="caption" color="text.secondary" align="center">
                      No patient consultations scheduled for this date.
                    </Typography>
                  </Box>
                ) : (
                  docApts.map((apt) => {
                    let borderLeftColor = "#1976D2";
                    if (apt.status === "completed") borderLeftColor = "#10b981";
                    if (apt.status === "cancelled") borderLeftColor = "#94a3b8";

                    return (
                      <Card
                        key={apt.id}
                        variant="outlined"
                        sx={{
                          borderLeft: `4px solid ${borderLeftColor}`,
                          boxShadow: "none",
                          bgcolor: apt.status === "cancelled" ? "rgba(241, 245, 249, 0.5)" : "inherit",
                        }}
                      >
                        <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                              <Clock size={13} className="text-primary-dark" />
                              <Typography variant="caption" color="text.primary" sx={{ fontWeight: 700 }}>
                                {apt.appointmentTime}
                              </Typography>
                            </Box>
                            <Chip
                              label={apt.status.toUpperCase()}
                              size="small"
                              color={
                                apt.status === "completed"
                                  ? "success"
                                  : apt.status === "cancelled"
                                  ? "default"
                                  : "primary"
                              }
                              sx={{
                                fontSize: "0.65rem",
                                height: 18,
                                fontWeight: 700,
                              }}
                            />
                          </Box>

                          <Typography variant="body2" color="text.primary" sx={{ display: "flex", alignItems: "center", gap: 0.5, fontWeight: 650 }}>
                            <User size={12} className="text-slate-400" /> {apt.patientName}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              mt: 0.5,
                              fontStyle: "italic",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                            }}
                          >
                            Reason: {apt.reason}
                          </Typography>

                          {apt.status === "scheduled" && (
                            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5, mt: 1.5, pt: 1, borderTop: "1px dashed #f1f5f9" }}>
                              <Tooltip title="Cancel Appointment Slot">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleStatusChange(apt.id, "cancelled")}
                                  sx={{ p: 0.5 }}
                                >
                                  <X size={15} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Mark Consultation Completed">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() => handleStatusChange(apt.id, "completed")}
                                  sx={{ p: 0.5 }}
                                >
                                  <Check size={15} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </Box>
            </Paper>
          );
        })}
      </Box>

      <Dialog open={bookingOpen} onClose={handleCloseBooking} maxWidth="sm" fullWidth>
        <form onSubmit={handleBookSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>Book Clinical Consultation Slot</DialogTitle>
          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}

            <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2.5 }}>
              <TextField
                select
                label="Referenced Registry Patient"
                fullWidth
                size="small"
                value={formFields.patientId}
                onChange={(e) => setFormFields({ ...formFields, patientId: e.target.value })}
                required
                disabled={preselectedPatient !== null}
              >
                {allPatients && allPatients.length > 0 ? (
                  allPatients.map((pat) => (
                    <MenuItem key={pat.id} value={pat.id}>
                      {pat.lastName} {pat.firstName} (TAJ: {formatTajDisplay(pat.tajNumber)})
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="" disabled>
                    No registry patients recorded. Register patients first!
                  </MenuItem>
                )}
              </TextField>

              <TextField
                select
                label="Medical Specialist Practitioner"
                fullWidth
                size="small"
                value={formFields.doctorId}
                onChange={(e) => setFormFields({ ...formFields, doctorId: e.target.value })}
                required
              >
                {DOCTORS.map((doc) => (
                  <MenuItem key={doc.id} value={doc.id}>
                    {doc.name} — {doc.role}
                  </MenuItem>
                ))}
              </TextField>

              <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", sm: "row" } }}>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    label="Date of Visit"
                    type="date"
                    fullWidth
                    size="small"
                    value={formFields.appointmentDate}
                    onChange={(e) => setFormFields({ ...formFields, appointmentDate: e.target.value })}
                    slotProps={{ inputLabel: { shrink: true } }}
                    required
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    label="Scheduled Time"
                    type="time"
                    fullWidth
                    size="small"
                    value={formFields.appointmentTime}
                    onChange={(e) => setFormFields({ ...formFields, appointmentTime: e.target.value })}
                    slotProps={{ inputLabel: { shrink: true } }}
                    required
                  />
                </Box>
              </Box>

              <TextField
                label="Diagnosis / Consultation Context"
                fullWidth
                size="small"
                multiline
                rows={3}
                placeholder="Diagnostic guidelines, reason for booking, or primary complaints..."
                value={formFields.reason}
                onChange={(e) => setFormFields({ ...formFields, reason: e.target.value })}
                required
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={handleCloseBooking} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="secondary" disabled={createAppointment.isPending}>
              Book Reserved Slot
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};
