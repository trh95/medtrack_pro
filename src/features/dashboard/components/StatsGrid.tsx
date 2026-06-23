import React from "react";
import { Paper, Box, Typography, Skeleton } from "@mui/material";
import { Users, Calendar, Clock, Activity } from "lucide-react";
import { useDashboardStats } from "../../patients/hooks/usePatients";
import { motion } from "motion/react";

export const StatsGrid: React.FC = () => {
  const { data: stats, isLoading, isError } = useDashboardStats();

  if (isError) {
    return (
      <Paper sx={{ p: 3, bgcolor: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 2 }}>
        <Typography color="error.dark" variant="body1" sx={{ fontWeight: 600 }}>
          Failed to load real-time statistical clinical data.
        </Typography>
        <Typography color="error.dark" variant="body2" sx={{ mt: 0.5 }}>
          Verify the connection to the internal MedTrack backend service.
        </Typography>
      </Paper>
    );
  }

  const statCards = [
    {
      title: "Total Registered Patients",
      value: stats?.totalPatients ?? 0,
      subtitle: "Full digital clinical database",
      icon: Users,
      color: "#1976D2",
      bgLight: "#EBF8FF",
    },
    {
      title: "Active Care Plans",
      value: stats?.activePatients ?? 0,
      subtitle: "Patients undergoing active therapy",
      icon: Activity,
      color: "#10b981",
      bgLight: "#EBFDF5",
    },
    {
      title: "Pending Appointments",
      value: stats?.pendingAppointments ?? 0,
      subtitle: "Awaiting next doctor visits",
      icon: Clock,
      color: "#DD6B20",
      bgLight: "#FFF5F5",
    },
    {
      title: "Clinic Daily Occupancy",
      value: `${stats?.occupancyPercent ?? 0}%`,
      subtitle: "Allocated schedule slots for today",
      icon: Calendar,
      color: "#3182CE",
      bgLight: "#EBF8FF",
    },
  ];

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 1fr" }, gap: 3 }}>
      {statCards.map((card, i) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: i * 0.1,
            duration: 0.45,
            ease: "easeOut",
          }}
        >
          <Paper
            sx={{
              p: 2.5,
              height: "140px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "#E2E8F0",
              borderRadius: 3,
              position: "relative",
              overflow: "hidden",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 6px 20px -4px rgba(0,0,0,0.06)",
              },
              id: `stat-card-${i}`,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: "-20px",
                right: "-20px",
                width: "100px",
                height: "100px",
                borderRadius: "50%",
                bgcolor: card.bgLight,
                opacity: 0.6,
                zIndex: 0,
              }}
            />

            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", zIndex: 1 }}>
              <Box>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ fontWeight: 500 }}>
                  {card.title}
                </Typography>
                {isLoading ? (
                  <Skeleton width={80} height={40} sx={{ mt: 0.5 }} />
                ) : (
                  <Typography variant="h4" color="text.primary" sx={{ my: 0.5, fontWeight: 700 }}>
                    {card.value}
                  </Typography>
                )}
              </Box>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: card.bgLight,
                  color: card.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <card.icon size={22} strokeWidth={2.2} />
              </Box>
            </Box>

            <Box sx={{ zIndex: 1, display: "flex", alignItems: "center", mt: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 450 }}>
                {card.subtitle}
              </Typography>
            </Box>
          </Paper>
        </motion.div>
      ))}
    </Box>
  );
};
