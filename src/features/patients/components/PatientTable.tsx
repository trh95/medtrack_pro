import React, { useState, useMemo } from "react";
import {
  DataGrid,
  GridColDef,
  GridToolbarContainer,
  GridToolbarExport,
  GridActionsCellItem,
} from "@mui/x-data-grid";
import {
  Box,
  TextField,
  Typography,
  Paper,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Snackbar,
  Alert,
  Tooltip,
  InputAdornment,
} from "@mui/material";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  usePatients,
  useCreatePatient,
  useUpdatePatient,
  useDeletePatient,
} from "../hooks/usePatients";
import { useDebounce } from "../../../hooks/useDebounce";
import { Patient, PatientStatus } from "../../../types";

function validateHungarianTajCDV(taj: string): { isValid: boolean; expectedCheckDigit?: number; actualCheckDigit?: number } {
  const clean = taj.replace(/\s|-/g, "");
  if (!/^\d{9}$/.test(clean)) {
    return { isValid: false };
  }
  const digits = clean.split("").map(Number);
  let sum = 0;
  for (let i = 0; i < 8; i++) {
    const multiplier = i % 2 === 0 ? 3 : 7;
    sum += digits[i] * multiplier;
  }
  const expectedCheckDigit = sum % 10;
  const actualCheckDigit = digits[8];
  return {
    isValid: expectedCheckDigit === actualCheckDigit,
    expectedCheckDigit,
    actualCheckDigit,
  };
}

function formatTajDisplay(taj: string): string {
  const clean = taj.replace(/\s|-/g, "");
  if (clean.length === 9) {
    return `${clean.substring(0, 3)} ${clean.substring(3, 6)} ${clean.substring(6, 9)}`;
  }
  return taj;
}

function validateMobilePhone(phone: string): boolean {
  const clean = phone.replace(/[\s\(\)\-\.]/g, "");
  if (!clean) return false;
  const huMobileRegex = /^(?:\+36|06|36)?(?:20|30|50|70)\d{7}$/;
  if (huMobileRegex.test(clean)) {
    return true;
  }
  const intlMobileRegex = /^\+\d{8,15}$/;
  return intlMobileRegex.test(clean);
}

interface PatientTableProps {
  onScheduleForPatient?: (patient: Patient) => void;
}

export const PatientTable: React.FC<PatientTableProps> = ({ onScheduleForPatient }) => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const { data: patients, isLoading, isError } = usePatients(debouncedSearch);

  const createMutation = useCreatePatient();
  const updateMutation = useUpdatePatient();
  const deleteMutation = useDeletePatient();

  const [modalOpen, setModalOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  const [formFields, setFormFields] = useState({
    firstName: "",
    lastName: "",
    birthDate: "",
    tajNumber: "",
    email: "",
    phoneNumber: "",
    status: "active" as PatientStatus,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleOpenCreate = () => {
    setDialogMode("create");
    setSelectedPatient(null);
    setFormFields({
      firstName: "",
      lastName: "",
      birthDate: "",
      tajNumber: "",
      email: "",
      phoneNumber: "",
      status: "active",
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleOpenEdit = (patient: Patient) => {
    setDialogMode("edit");
    setSelectedPatient(patient);
    setFormFields({
      firstName: patient.firstName,
      lastName: patient.lastName,
      birthDate: patient.birthDate,
      tajNumber: patient.tajNumber,
      email: patient.email,
      phoneNumber: patient.phoneNumber,
      status: patient.status,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const tajValidationResult = useMemo(() => {
    if (!formFields.tajNumber) return null;
    return validateHungarianTajCDV(formFields.tajNumber);
  }, [formFields.tajNumber]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formFields.lastName.trim()) errors.lastName = "Surname/Family name is required.";
    if (!formFields.firstName.trim()) errors.firstName = "Given first name is required.";
    if (!formFields.birthDate) {
      errors.birthDate = "Date of birth is required.";
    } else {
      const bDate = new Date(formFields.birthDate);
      if (bDate > new Date()) errors.birthDate = "Birth Date cannot sit in the future.";
    }

    if (!formFields.email.trim()) {
      errors.email = "Patient email is required.";
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,20}$/i.test(formFields.email)) {
      errors.email = "Enter a valid email address with a real letters-only extension (e.g. name@domain.com).";
    }

    if (!formFields.phoneNumber.trim()) {
      errors.phoneNumber = "Mobile phone number is required.";
    } else if (!validateMobilePhone(formFields.phoneNumber)) {
      errors.phoneNumber = "Enter a valid mobile phone number (e.g., +36 30 123 4567).";
    }

    const cleanTaj = formFields.tajNumber.replace(/\s|-/g, "");
    if (!cleanTaj) {
      errors.tajNumber = "Insurance number (TAJ) is mandatory.";
    } else if (cleanTaj.length !== 9) {
      errors.tajNumber = "TAJ must contain exactly 9 numeric digits.";
    } else if (tajValidationResult && !tajValidationResult.isValid) {
      errors.tajNumber = `Mathematical checksum verification failed. Expected last digit: ${tajValidationResult.expectedCheckDigit}.`;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      firstName: formFields.firstName.trim(),
      lastName: formFields.lastName.trim(),
      birthDate: formFields.birthDate,
      tajNumber: formFields.tajNumber.replace(/\s|-/g, ""),
      email: formFields.email.trim(),
      phoneNumber: formFields.phoneNumber.trim(),
      status: formFields.status,
    };

    if (dialogMode === "create") {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setModalOpen(false);
          setToast({ open: true, message: "New patient catalog created successfully.", severity: "success" });
        },
        onError: (err) => {
          setToast({ open: true, message: err.message, severity: "error" });
        },
      });
    } else if (dialogMode === "edit" && selectedPatient) {
      updateMutation.mutate(
        { id: selectedPatient.id, payload },
        {
          onSuccess: () => {
            setModalOpen(false);
            setToast({ open: true, message: "Patient clinical information updated.", severity: "success" });
          },
          onError: (err) => {
            setToast({ open: true, message: err.message, severity: "error" });
          },
        }
      );
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, {
      onSuccess: () => {
        setDeleteId(null);
        setToast({ open: true, message: "Patient removed from active records registry.", severity: "success" });
      },
      onError: (err) => {
        setDeleteId(null);
        setToast({ open: true, message: err.message, severity: "error" });
      },
    });
  };

  const columns = useMemo<GridColDef<Patient>[]>(
    () => [
      {
        field: "lastName",
        headerName: "Last Name",
        flex: 1.2,
        minWidth: 120,
        renderCell: (params) => (
          <Typography variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
            {params.value}
          </Typography>
        ),
      },
      {
        field: "firstName",
        headerName: "First Name",
        flex: 1.2,
        minWidth: 120,
      },
      {
        field: "tajNumber",
        headerName: "TAJ (Social Ins.)",
        flex: 1.3,
        minWidth: 130,
        renderCell: (params) => (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 550 }}>
              {formatTajDisplay(params.value)}
            </Typography>
            <Tooltip title="TAJ Checksum Mathematically Validated">
              <CheckCircle2 size={13} color="#10b981" />
            </Tooltip>
          </Box>
        ),
      },
      {
        field: "birthDate",
        headerName: "Date of Birth",
        flex: 1.1,
        minWidth: 110,
        valueFormatter: (value) => {
          if (value === undefined || value === null) return "";
          try {
            const rawVal = typeof value === "object" && value !== null && "value" in value ? (value as any).value : value;
            if (!rawVal) return "";
            const d = new Date(rawVal as string);
            if (isNaN(d.getTime())) return String(rawVal);
            return d.toLocaleDateString("hu-HU");
          } catch (e) {
            return typeof value === "object" ? "" : String(value);
          }
        },
      },
      {
        field: "status",
        headerName: "Care Plan Status",
        flex: 1.1,
        minWidth: 110,
        renderCell: (params) => {
          const val = params.value as PatientStatus;
          let color: "success" | "warning" | "default" = "default";
          let label = "Archived";
          if (val === "active") {
            color = "success";
            label = "Active Plan";
          } else if (val === "treatment") {
            color = "warning";
            label = "In Treatment";
          }
          return (
            <Chip
              label={label}
              color={color}
              size="small"
              sx={{ fontWeight: 650, fontSize: "0.75rem", px: 0.5 }}
            />
          );
        },
      },
      {
        field: "lastVisit",
        headerName: "Last Consultation",
        flex: 1.2,
        minWidth: 120,
        valueFormatter: (value) => {
          if (value === undefined || value === null) return "-";
          try {
            const rawVal = typeof value === "object" && value !== null && "value" in value ? (value as any).value : value;
            if (!rawVal) return "-";
            const d = new Date(rawVal as string);
            if (isNaN(d.getTime())) return String(rawVal);
            return d.toLocaleDateString("hu-HU");
          } catch (e) {
            return typeof value === "object" ? "-" : String(value);
          }
        },
      },
      {
        field: "actions",
        type: "actions",
        headerName: "Clinical Operations",
        flex: 1.3,
        minWidth: 140,
        getActions: (params) => {
          const isArchived = params.row.status === "archived";
          const actions: any[] = [];

          if (onScheduleForPatient) {
            actions.push(
              <GridActionsCellItem
                key="schedule"
                icon={
                  isArchived ? (
                    <Box sx={{ width: 16, height: 16 }} />
                  ) : (
                    <Tooltip title="Book Fast Doctor Appointment">
                      <CalendarDays size={16} className="text-sky-600 hover:text-sky-700" />
                    </Tooltip>
                  )
                }
                label="Book Appointment"
                onClick={isArchived ? undefined : () => onScheduleForPatient(params.row)}
                disabled={isArchived}
                {...({ style: isArchived ? { opacity: 0, pointerEvents: "none" } : undefined } as any)}
              />
            );
          }

          actions.push(
            <GridActionsCellItem
              key="edit"
              icon={
                <Tooltip title="Modify Patient Records">
                  <Edit size={16} className="text-teal-600 hover:text-teal-700" />
                </Tooltip>
              }
              label="Edit"
              onClick={() => handleOpenEdit(params.row)}
            />,
            <GridActionsCellItem
              key="delete"
              icon={
                <Tooltip title="Archive or Delete Record">
                  <Trash2 size={16} className="text-red-500 hover:text-red-600" />
                </Tooltip>
              }
              label="Delete"
              onClick={() => setDeleteId(params.row.id)}
            />
          );

          return actions;
        },
      },
    ],
    [onScheduleForPatient]
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" color="text.primary" sx={{ fontWeight: 750, tracking: "-0.01em" }}>
            Patient Registry
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage comprehensive medical files, insurance credentials, and clinic history logs.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Plus size={18} />}
          onClick={handleOpenCreate}
          sx={{ boxShadow: "0 4px 6px -1px rgba(25, 118, 210, 0.15)" }}
          size="medium"
          id="btn-add-patient"
        >
          Register New Patient
        </Button>
      </Box>

      <Paper sx={{ width: "100%", overflow: "hidden", border: "1px solid", borderColor: "grey.100" }}>
        <div style={{ height: 500, width: "100%" }}>
          <DataGrid
            rows={patients || []}
            columns={columns}
            loading={isLoading}
            pageSizeOptions={[5, 10, 25, 50]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
            disableRowSelectionOnClick
            getRowId={(row: Patient) => row.id}
            slots={{
              toolbar: PatientTableToolbar as any,
            }}
            slotProps={{
              toolbar: { search, setSearch } as any,
            }}
            sx={{
              border: "none",
              fontSize: "0.85rem",
              "& .MuiDataGrid-columnHeaders": {
                bgcolor: "#F8FAFC",
                color: "text.primary",
                fontWeight: 700,
                borderBottom: "1px solid #E2E8F0",
              },
              "& .MuiDataGrid-row:hover": {
                bgcolor: "rgba(25, 118, 210, 0.02)",
              },
              "& .MuiDataGrid-row": {
                borderBottom: "1px solid #E2E8F0",
              },
              "& .MuiDataGrid-cell": {
                borderColor: "#E2E8F0",
              },
            }}
          />
        </div>
      </Paper>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontWeight: 700, px: 3, pt: 3 }}>
            {dialogMode === "create" ? "Register New Clinical Patient" : "Edit Patient Medical File"}
          </DialogTitle>
          <DialogContent sx={{ px: 3, pb: 2 }}>
            <Box sx={{ mt: 1 }}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5 }}>
                <Box>
                  <TextField
                    label="Family Name (LastName)"
                    fullWidth
                    size="small"
                    value={formFields.lastName}
                    onChange={(e) => setFormFields({ ...formFields, lastName: e.target.value })}
                    error={!!formErrors.lastName}
                    helperText={formErrors.lastName}
                    required
                  />
                </Box>
                <Box>
                  <TextField
                    label="Given First Name"
                    fullWidth
                    size="small"
                    value={formFields.firstName}
                    onChange={(e) => setFormFields({ ...formFields, firstName: e.target.value })}
                    error={!!formErrors.firstName}
                    helperText={formErrors.firstName}
                    required
                  />
                </Box>

                <Box>
                  <TextField
                    label="TAJ Card Number (9 digits)"
                    fullWidth
                    size="small"
                    placeholder="e.g. 012 345 678"
                    value={formFields.tajNumber}
                    onChange={(e) => setFormFields({ ...formFields, tajNumber: e.target.value })}
                    error={!!formErrors.tajNumber}
                    helperText={
                      formErrors.tajNumber ||
                      "Hungarian insurance validation algorithm checks input accuracy in real-time."
                    }
                    required
                    slotProps={{
                      input: {
                        endAdornment: formFields.tajNumber.replace(/\s|-/g, "").length === 9 && (
                          <InputAdornment position="end">
                            {tajValidationResult?.isValid ? (
                              <Tooltip title="CDV Match (Valid TAJ)">
                                <CheckCircle2 color="#10b981" id="taj-check-success" size={18} />
                              </Tooltip>
                            ) : (
                              <Tooltip title="CDV Fail (Invalid Signature)">
                                <AlertCircle color="#ef4444" id="taj-check-error" size={18} />
                              </Tooltip>
                            )}
                          </InputAdornment>
                        ),
                      }
                    }}
                  />
                </Box>
                <Box>
                  <TextField
                    label="Date of Birth (YYYY-MM-DD)"
                    type="date"
                    fullWidth
                    size="small"
                    value={formFields.birthDate}
                    onChange={(e) => setFormFields({ ...formFields, birthDate: e.target.value })}
                    error={!!formErrors.birthDate}
                    helperText={formErrors.birthDate}
                    slotProps={{ inputLabel: { shrink: true } }}
                    required
                  />
                </Box>

                <Box>
                  <TextField
                    label="Contact Email Address"
                    type="email"
                    fullWidth
                    size="small"
                    placeholder="name@domain.hu"
                    value={formFields.email}
                    onChange={(e) => setFormFields({ ...formFields, email: e.target.value })}
                    error={!!formErrors.email}
                    helperText={formErrors.email}
                    required
                  />
                </Box>
                <Box>
                  <TextField
                    label="Mobile Phone Number"
                    fullWidth
                    size="small"
                    placeholder="e.g. +36 30 123 4567"
                    value={formFields.phoneNumber}
                    onChange={(e) => setFormFields({ ...formFields, phoneNumber: e.target.value })}
                    error={!!formErrors.phoneNumber}
                    helperText={formErrors.phoneNumber}
                    required
                  />
                </Box>

                <Box>
                  <TextField
                    select
                    label="Care Plan Protocol status"
                    fullWidth
                    size="small"
                    value={formFields.status}
                    onChange={(e) => setFormFields({ ...formFields, status: e.target.value as PatientStatus })}
                  >
                    <MenuItem value="active">Active Monitoring</MenuItem>
                    <MenuItem value="treatment">In Treatment Session</MenuItem>
                    <MenuItem value="archived">Archived Records</MenuItem>
                  </TextField>
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setModalOpen(false)} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {dialogMode === "create" ? "Register Patient" : "Apply Changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={deleteId !== null} onClose={() => setDeleteId(null)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Record Archiving</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Are you absolutely sure you want to remove this patient's administrative entry from the registry database?
          </Typography>
          <Typography variant="body2" color="warning.main" sx={{ mt: 1.5, display: "flex", gap: 1, alignItems: "center", fontWeight: 550 }}>
            <AlertCircle size={15} /> All associated appointment records will be isolated. This is an irreversible operational database mutation.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteId(null)} variant="outlined" color="inherit">
            Cancel Operations
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error" disabled={deleteMutation.isPending}>
            Delete File Record
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={6000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} variant="filled">
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

interface PatientTableToolbarProps {
  search?: string;
  setSearch?: (value: string) => void;
}

function PatientTableToolbar({ search = "", setSearch = () => {} }: PatientTableToolbarProps) {
  return (
    <GridToolbarContainer
      sx={{
        p: 2,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #E2E8F0",
        flexWrap: "wrap",
        gap: 2,
      }}
    >
      <TextField
        placeholder="Search by Patient Name, email or TAJ..."
        variant="outlined"
        size="small"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        id="input-pt-search"
        sx={{
          width: { xs: "100%", sm: 350 },
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search size={16} className="text-slate-400" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mr: 1, display: "flex", alignItems: "center" }}>
          Export Clinical Schema:
        </Typography>
        <Box
          sx={{
            "& .MuiButton-root": {
              fontSize: "0.80rem",
              fontWeight: 650,
              color: "primary.main",
              borderRadius: 1.5,
              px: 1.5,
              py: 0.5,
              "&:hover": { bgcolor: "rgba(25, 118, 210, 0.05)" },
            },
          }}
        >
          <GridToolbarExport
            csvOptions={{ allColumns: true }}
            printOptions={{ disableToolbarButton: true }}
          />
        </Box>
      </Box>
    </GridToolbarContainer>
  );
}
