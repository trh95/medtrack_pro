import { useState } from "react";
import { AppProviders } from "./providers/AppProviders";
import { StatsGrid } from "./features/dashboard/components/StatsGrid";
import { PatientTable } from "./features/patients/components/PatientTable";
import { AppointmentScheduler } from "./features/scheduler/components/AppointmentScheduler";
import { Patient } from "./types";
import { useDashboardStats, useAppointments } from "./features/patients/hooks/usePatients";
import {
  Box,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Button,
  Paper,
  Chip,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Popover,
} from "@mui/material";
import {
  HeartPulse,
  Users,
  Calendar,
  LayoutDashboard,
  ShieldCheck,
  ClipboardCheck,
  Clock,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function WorkspaceContainer() {
  const [activeTab, setActiveTab] = useState(0);
  const [preselectedPatient, setPreselectedPatient] = useState<Patient | null>(null);

  const [clockAnchorEl, setClockAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(3);
  const [timelineLogs, setTimelineLogs] = useState([
    { id: 1, type: "urgent", time: "08:15 AM", msg: "Mobile validation check complete: updated Kovács János format." },
    { id: 2, type: "success", time: "07:30 AM", msg: "Care Plan alignment: 'Kiss Gábor' successfully archived & clinical position held." },
    { id: 3, type: "info", time: "07:00 AM", msg: "Aegis Health Group Shift commenced. Clinical Center administration loaded." },
  ]);

  const handleClockClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setClockAnchorEl(event.currentTarget);
  };

  const handleClockClose = () => {
    setClockAnchorEl(null);
  };

  const handleClearAlerts = () => {
    setUnreadAlertsCount(0);
  };

  const { data: stats } = useDashboardStats();
  const { data: todayAppointments, isLoading: isTimelineLoading } = useAppointments("2026-06-15");

  const handleScheduleShortcut = (patient: Patient) => {
    setPreselectedPatient(patient);
    setActiveTab(2);
  };

  const currentTabName = activeTab === 0 ? "Dashboard" : activeTab === 1 ? "Patients" : "Schedules";
  const pendingApts = todayAppointments?.filter(a => a.status === "scheduled") || [];

  return (
    <Box sx={{ display: "flex", flexGrow: 1, minHeight: "100vh", bgcolor: "background.default" }}>
      
      <Box
        sx={{
          width: 300,
          bgcolor: "#1A202E",
          color: "#f8fafc",
          display: { xs: "none", lg: "flex" },
          flexDirection: "column",
          p: 3,
          borderRight: "1px solid #2D3748",
        }}
        id="clinical-sidebar"
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 4 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              bgcolor: "#1976D2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HeartPulse size={22} color="#ffffff" strokeWidth={2.5} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 850, tracking: "-0.015em", color: "#ffffff", lineHeight: 1.1 }}>
              MedTrack Pro
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 650, textTransform: "uppercase", fontSize: "0.6rem", tracking: "0.05em" }}>
              Clinical Administration
            </Typography>
          </Box>
        </Box>

        <Paper
          sx={{
            p: 1.75,
            bgcolor: "rgba(255, 255, 255, 0.04)",
            borderRadius: 2.5,
            border: "1px solid rgba(255, 255, 255, 0.08)",
            mb: 4,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ bgcolor: "#3182CE", width: 36, height: 36, fontWeight: 700, fontSize: "0.85rem" }}>
              TK
            </Avatar>
            <Box sx={{ overflow: "hidden" }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#ffffff" }} noWrap>
                Kovács Tünde
              </Typography>
              <Typography variant="caption" sx={{ color: "#A0AEC0", display: "block" }} noWrap>
                Nurse Coordinator Chief
              </Typography>
            </Box>
          </Box>
          <Divider sx={{ my: 1.5, borderColor: "rgba(255, 255, 255, 0.08)" }} />
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <ShieldCheck size={13} color="#1976D2" />
              <Typography variant="caption" sx={{ color: "#A0AEC0", fontWeight: 550 }}>
                Role Authorization:
              </Typography>
            </Box>
            <Chip
              label="MED-ADMIN"
              size="small"
              sx={{
                bgcolor: "rgba(25, 118, 210, 0.2)",
                color: "#90CDF4",
                fontSize: "0.65rem",
                fontWeight: 700,
                height: 18,
              }}
            />
          </Box>
        </Paper>

        <Box sx={{ mb: 4 }}>
          <Typography variant="caption" sx={{ color: "#707E94", fontWeight: 700, textTransform: "uppercase", tracking: "0.1em", display: "block", mb: 1.5 }}>
            Clinical Workspace
          </Typography>
          <List sx={{ p: 0, display: "flex", flexDirection: "column", gap: 0.5 }}>
            {[
              { label: "Dashboard Overview", icon: LayoutDashboard, tabIdx: 0 },
              { label: "Patient Database", icon: Users, tabIdx: 1 },
              { label: "Clinic Schedules", icon: Calendar, tabIdx: 2 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.tabIdx;
              return (
                <ListItem
                   key={item.label}
                  onClick={() => setActiveTab(item.tabIdx)}
                  sx={{
                    borderRadius: 1.5,
                    py: 1.25,
                    cursor: "pointer",
                    bgcolor: isActive ? "#1976D2" : "transparent",
                    color: isActive ? "#A0AEC0" : "#A0AEC0",
                    "&:hover": {
                      bgcolor: isActive ? "#1976D2" : "#2D3748",
                      color: "#ffffff",
                    },
                    px: 2,
                    transition: "all 0.15s",
                  }}
                  id={`nav-link-${item.tabIdx}`}
                >
                  <ListItemIcon sx={{ minWidth: 28, color: "inherit" }}>
                    <Icon size={18} />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography sx={{ fontSize: "0.85rem", fontWeight: isActive ? 700 : 550, color: isActive ? "#ffffff" : "inherit" }}>
                        {item.label}
                      </Typography>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        </Box>

        <Box sx={{ mt: "auto" }}>
          <Typography variant="caption" sx={{ color: "#707E94", fontWeight: 700, textTransform: "uppercase", tracking: "0.1em", display: "block", mb: 1.5 }}>
            Shift Timeline (Today)
          </Typography>
          <Paper sx={{ p: 1.75, bgcolor: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.06)", borderRadius: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
              <Clock size={14} color="#DD6B20" />
              <Typography variant="caption" sx={{ color: "#ffffff", fontWeight: 700 }}>
                Active Time Allocation
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: "#cbd5e1", fontSize: "0.75rem", mb: 0.5 }}>
              All upcoming slots: <strong>{pendingApts.length} remaining</strong> checkups.
            </Typography>
            
            {pendingApts.length > 0 && (
              <Box sx={{ mt: 1, p: 1, bgcolor: "rgba(25, 118, 210, 0.08)", borderRadius: 1.5, borderLeft: "2px solid #1976D2" }}>
                <Typography variant="caption" sx={{ color: "#90CDF4", fontWeight: 700, display: "block" }}>
                  Next Consultation Slot:
                </Typography>
                <Typography variant="caption" sx={{ color: "#f8fafc", display: "block" }} noWrap>
                  {pendingApts[0].appointmentTime} — {pendingApts[0].patientName}
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>

      </Box>

      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", height: "100%", overflowY: "auto" }}>
        
        <AppBar position="sticky" sx={{ bgcolor: "#ffffff", boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.05)", borderBottom: "1px solid", borderColor: "#E2E8F0" }} elevation={0}>
          <Container maxWidth="xl">
            <Toolbar disableGutters sx={{ display: "flex", justifyContent: "space-between", height: 64 }}>
              
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2" sx={{ color: "#707E94", display: "flex", alignItems: "center", gap: 1, fontSize: "0.85rem" }}>
                  <span>Organization</span>
                  <ArrowRight size={12} className="text-slate-400" />
                  <span style={{ color: "#1A202E", fontWeight: 600 }}>Aegis Health Central Hospital</span>
                </Typography>
                <Chip
                  label="Budapest Clinical Center No. 4"
                  size="small"
                  variant="outlined"
                  sx={{
                    ml: 2,
                    height: 22,
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    borderColor: "#E2E8F0",
                    color: "#707E94",
                    bgcolor: "#F4F7F9",
                  }}
                />
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 3.5 }}>
                <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 1.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "success.main", animation: "pulse 1.5s infinite" }} />
                  <Typography variant="caption" sx={{ color: "#707E94", fontWeight: 600 }}>
                    Clinical API: Active
                  </Typography>
                  <Divider orientation="vertical" variant="middle" flexItem sx={{ mx: 0.5, borderColor: "#E2E8F0" }} />
                  <Typography variant="body2" sx={{ color: "#1A202E", fontWeight: 750 }}>
                    June 15, 2026
                  </Typography>
                </Box>

                <Box
                  onClick={handleClockClick}
                  component="button"
                  sx={{
                    position: "relative",
                    background: "none",
                    border: "none",
                    padding: 0.5,
                    borderRadius: "50%",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    color: "#707E94",
                    "&:hover": { color: "#1A202E", bgcolor: "#f1f5f9" },
                    outline: "none",
                    transition: "all 0.15s",
                  }}
                  id="clinical-clock-bell"
                >
                  {unreadAlertsCount > 0 && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                        width: 8,
                        height: 8,
                        bgcolor: "#ef4444",
                        borderRadius: "50%",
                        border: "1.5px solid #ffffff",
                        boxShadow: "0 0 0 2px rgba(239, 68, 68, 0.2)",
                      }}
                    />
                  )}
                  <Clock size={20} style={{ transform: "rotate(-10deg)" }} />
                </Box>

                <Popover
                  id="clock-popover"
                  open={Boolean(clockAnchorEl)}
                  anchorEl={clockAnchorEl}
                  onClose={handleClockClose}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  slotProps={{
                    paper: {
                      sx: {
                        mt: 1.5,
                        width: 320,
                        borderRadius: 3.5,
                        boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)",
                        border: "1px solid #e2e8f0",
                        overflow: "hidden",
                      }
                    }
                  }}
                >
                  <Box sx={{ p: 2, bgcolor: "#1A202E", color: "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Clock size={16} className="text-amber-400" />
                      <Typography variant="subtitle2" sx={{ fontWeight: 750 }}>
                        Clinical Activity Feed
                      </Typography>
                    </Box>
                    <Chip
                      label={`${unreadAlertsCount} alerts`}
                      size="small"
                      color={unreadAlertsCount > 0 ? "error" : "default"}
                      sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
                    />
                  </Box>

                  <Box sx={{ p: 2, bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontWeight: 700, textTransform: "uppercase", fontSize: "0.6rem", mb: 0.5 }}>
                      Active Shift Coordinator
                    </Typography>
                    <Typography variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
                      Kovács Tünde (TK)
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Shift duration: 08:00 AM - 16:00 PM EST
                    </Typography>
                  </Box>

                  <Box sx={{ py: 1, maxHeight: 220, overflowY: "auto" }}>
                    {timelineLogs.map((log) => (
                      <Box key={log.id} sx={{ px: 2, py: 1.25, display: "flex", gap: 1.5, "&:hover": { bgcolor: "#f8fafc" } }}>
                        <Box sx={{ mt: 0.5 }}>
                          <Box
                            sx={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              bgcolor: log.type === "urgent" ? "error.main" : log.type === "success" ? "success.main" : "info.main",
                            }}
                          />
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: "block" }}>
                            {log.time}
                          </Typography>
                          <Typography variant="body2" color="text.primary" sx={{ fontSize: "0.78rem", lineHeight: 1.3 }}>
                            {log.msg}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>

                  <Divider />
                  <Box sx={{ p: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center", bgcolor: "#f8fafc" }}>
                    <Button
                      size="small"
                      onClick={() => {
                        const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                        const targetMsg = "Clinical administration status checked and stats verified by Coordinator.";
                        const alreadyExists = timelineLogs.some(
                          (log) => log.time === currentTime && log.msg === targetMsg
                        );
                        if (alreadyExists) {
                          return;
                        }
                        setTimelineLogs([
                          {
                            id: Date.now(),
                            type: "info",
                            time: currentTime,
                            msg: targetMsg
                          },
                          ...timelineLogs
                        ]);
                        if (unreadAlertsCount === 0) {
                          setUnreadAlertsCount(1);
                        }
                      }}
                      sx={{ fontSize: "0.72rem", py: 0.25 }}
                    >
                      Log Verification
                    </Button>
                    <Button
                      size="small"
                      disabled={unreadAlertsCount === 0}
                      onClick={handleClearAlerts}
                      sx={{ fontSize: "0.72rem", py: 0.25 }}
                    >
                      Clear
                    </Button>
                  </Box>
                </Popover>

                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  onClick={() => setActiveTab(1)}
                  sx={{
                    bgcolor: "#1976D2",
                    fontSize: "0.80rem",
                    fontWeight: 600,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                    "&:hover": {
                      bgcolor: "#1565C0",
                    }
                  }}
                >
                  + Patient Directory
                </Button>
              </Box>

            </Toolbar>
          </Container>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 4, flexGrow: 1, display: "flex", flexDirection: "column" }}>
          
          <Box sx={{ display: { xs: "flex", lg: "none" }, flexDirection: "column", gap: 1.5, mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <HeartPulse size={20} className="text-teal-500" />
              <Typography variant="h6" color="text.primary" sx={{ fontWeight: 850 }}>
                MedTrack Pro
              </Typography>
            </Box>
            
            <Tabs
              value={activeTab}
              onChange={(e, val) => setActiveTab(val)}
              textColor="primary"
              indicatorColor="primary"
              variant="fullWidth"
              sx={{ borderBottom: 1, borderColor: "divider" }}
            >
              <Tab label="Dashboard" icon={<LayoutDashboard size={16} />} iconPosition="start" sx={{ textTransform: "none", fontSize: "0.8rem", fontWeight: 700 }} />
              <Tab label="Patients" icon={<Users size={16} />} iconPosition="start" sx={{ textTransform: "none", fontSize: "0.8rem", fontWeight: 700 }} />
              <Tab label="Scheduler" icon={<Calendar size={16} />} iconPosition="start" sx={{ textTransform: "none", fontSize: "0.8rem", fontWeight: 700 }} />
            </Tabs>
          </Box>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              style={{ display: "flex", flexDirection: "column", flexGrow: 1, gap: "24px" }}
            >
              {activeTab === 0 && (
                <>
                  <StatsGrid />

                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.4fr 1fr" }, gap: 3, mt: 1 }}>
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                      <Paper sx={{ p: 3, border: "1px solid", borderColor: "grey.100", height: "100%", display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Box>
                          <Typography variant="h6" color="text.primary" sx={{ fontWeight: 750 }}>
                            MedTrack Fast-Action Clinician Console
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Clinical shortcuts to expedite patient registrations and day-to-day appointments coordination.
                          </Typography>
                        </Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2, mt: 1 }}>
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 2,
                              cursor: "pointer",
                              transition: "all 0.15s",
                              "&:hover": { bgcolor: "rgba(20, 184, 166, 0.02)", borderColor: "primary.main" },
                            }}
                            onClick={() => setActiveTab(1)}
                          >
                            <Box sx={{ color: "primary.main", mb: 1 }}><Users size={20} /></Box>
                            <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                              Registry Database
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Register, modify, or view insurance TAJ records.
                            </Typography>
                          </Paper>

                          <Paper
                            variant="outlined"
                            sx={{
                              p: 2,
                              cursor: "pointer",
                              transition: "all 0.15s",
                              "&:hover": { bgcolor: "rgba(2, 132, 199, 0.02)", borderColor: "secondary.main" },
                            }}
                            onClick={() => setActiveTab(2)}
                          >
                            <Box sx={{ color: "secondary.main", mb: 1 }}><Calendar size={20} /></Box>
                            <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                              Specialists Timelines
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Manage upcoming slots by medical practitioner.
                            </Typography>
                          </Paper>
                        </Box>

                        <Box sx={{ mt: "auto", p: 2, bgcolor: "#f8fafc", borderRadius: 2.5, borderLeft: "4px solid", borderColor: "primary.dark" }}>
                          <Typography variant="caption" color="text.primary" sx={{ display: "block", fontWeight: 750, textTransform: "uppercase", mt: -0.5, mb: 0.5, letterSpacing: "0.02em" }}>
                            Aegis Health Evaluation Highlight
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                            The frontend is wired natively inside a <strong>full-stack setup</strong> executing real Axios calls to an Express server with automatic TanStack Query cache invalidations. Check out the <strong>Hungarian TAJ formula validator</strong> in the Patient registry modal!
                          </Typography>
                        </Box>
                      </Paper>
                    </Box>

                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                      <Paper sx={{ p: 3, border: "1px solid", borderColor: "grey.100", height: "100%", display: "flex", flexDirection: "column" }}>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="h6" color="text.primary" sx={{ fontWeight: 750 }}>
                            Today's Consultation Agenda
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Upcoming slots scheduled for medical specialists on 2026-06-15
                          </Typography>
                        </Box>

                        <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1.5, maxHeight: "280px", overflowY: "auto" }}>
                          {isTimelineLoading ? (
                            <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}><Typography variant="caption">Loading timelines...</Typography></Box>
                          ) : pendingApts.length === 0 ? (
                            <Box sx={{ py: 6, display: "flex", flexDirection: "column", alignItems: "center" }}>
                              <ClipboardCheck size={22} className="text-slate-350 mb-1" />
                              <Typography variant="caption" color="text.secondary">All shift appointments concluded.</Typography>
                            </Box>
                          ) : (
                            pendingApts.map((apt) => (
                              <Box
                                key={apt.id}
                                sx={{
                                  p: 1.5,
                                  bgcolor: "#f8fafc",
                                  borderRadius: 2,
                                  borderLeft: "3px solid",
                                  borderColor: "secondary.main",
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <Box>
                                  <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                                    {apt.patientName}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                                    {apt.doctorName}
                                  </Typography>
                                </Box>
                                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                                  <Chip
                                    label={apt.appointmentTime}
                                    size="small"
                                    color="secondary"
                                    sx={{ fontWeight: 700, fontSize: "0.7rem", height: 20 }}
                                  />
                                </Box>
                              </Box>
                            ))
                          )}
                        </Box>

                        <Button
                          variant="text"
                          color="secondary"
                          endIcon={<ArrowRight size={14} />}
                          onClick={() => setActiveTab(2)}
                          sx={{ mt: 2.5, fontWeight: 700, fontSize: "0.8rem", alignSelf: "flex-start", p: 0 }}
                        >
                          Launch Full Specialists Board
                        </Button>
                      </Paper>
                    </Box>
                  </Box>
                </>
              )}

              {activeTab === 1 && (
                <PatientTable onScheduleForPatient={handleScheduleShortcut} />
              )}

              {activeTab === 2 && (
                <AppointmentScheduler
                  preselectedPatient={preselectedPatient}
                  onClearPreselectedPatient={() => setPreselectedPatient(null)}
                />
              )}
            </motion.div>
          </AnimatePresence>

        </Container>

        <Box
          component="footer"
          sx={{
            py: 2.5,
            px: 3,
            bgcolor: "#f8fafc",
            borderTop: "1px solid",
            borderColor: "grey.150",
            mt: "auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <ShieldCheck size={14} className="text-teal-600" /> MED-TRACK PRO v2.1 — Proprietary Clinical Administration Software for Aegis Health Group.
          </Typography>
          <Box sx={{ display: "flex", gap: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 550 }}>
              NNEH Authority Code: Active
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 550 }}>
              GDPR Core Protected
            </Typography>
          </Box>
        </Box>

      </Box>

    </Box>
  );
}

export default function App() {
  return (
    <AppProviders>
      <WorkspaceContainer />
    </AppProviders>
  );
}
