import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1976D2",
      dark: "#1565C0",
      light: "#90CDF4",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#3182CE",
      dark: "#2B6CB0",
      light: "#EBF8FF",
    },
    background: {
      default: "#F4F7F9",
      paper: "#ffffff",
    },
    success: {
      main: "#10b981",
      dark: "#047857",
    },
    warning: {
      main: "#DD6B20",
    },
    error: {
      main: "#ef4444",
    },
    info: {
      main: "#3182CE",
    },
    text: {
      primary: "#1A202E",
      secondary: "#707E94",
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: "2.25rem", fontWeight: 700, letterSpacing: "-0.02em" },
    h2: { fontSize: "1.875rem", fontWeight: 700, letterSpacing: "-0.019em" },
    h3: { fontSize: "1.5rem", fontWeight: 600, letterSpacing: "-0.015em" },
    h4: { fontSize: "1.25rem", fontWeight: 600, letterSpacing: "-0.012em" },
    h5: { fontSize: "1.125rem", fontWeight: 600, letterSpacing: "-0.01em" },
    h6: { fontSize: "1rem", fontWeight: 600 },
    subtitle1: { fontSize: "1rem", color: "#707E94" },
    body1: { fontSize: "0.875rem", lineHeight: 1.6 },
    body2: { fontSize: "0.8125rem", color: "#707E94" },
    button: { textTransform: "none", fontWeight: 500 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
         root: {
          borderRadius: 6,
          boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
          fontWeight: 600,
          padding: "6px 16px",
          transition: "all 0.15s ease-in-out",
          "&:hover": {
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.08)",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: "1px solid #E2E8F0",
          boxShadow: "0 1px 3px 0 rgba(0,0,0,0.05), 0 1px 2px -1px rgba(0,0,0,0.05)",
        },
      },
    },
  },
});

interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 1000 * 30,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
};
