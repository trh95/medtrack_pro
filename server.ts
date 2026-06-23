import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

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

export function isValidTaj(taj: string): boolean {
  if (!/^\d{9}$/.test(taj)) return false;
  const digits = taj.split("").map(Number);
  let sum = 0;
  for (let i = 0; i < 8; i++) {
    const multiplier = i % 2 === 0 ? 3 : 7;
    sum += digits[i] * multiplier;
  }
  const checkDigit = sum % 10;
  return digits[8] === checkDigit;
}

let patients: Patient[] = [
  {
    id: "pat-1",
    firstName: "János",
    lastName: "Kovács",
    birthDate: "1978-04-12",
    tajNumber: "012345678",
    email: "janos.kovacs@gmail.com",
    phoneNumber: "+36 30 123 4567",
    lastVisit: "2026-06-10",
    status: "active",
  },
  {
    id: "pat-2",
    firstName: "Eszter",
    lastName: "Szabó",
    birthDate: "1985-11-23",
    tajNumber: "123456788",
    email: "eszter.szabo@u-szeged.hu",
    phoneNumber: "+36 20 987 6543",
    lastVisit: "2026-06-12",
    status: "treatment",
  },
  {
    id: "pat-3",
    firstName: "Péter",
    lastName: "Nagy",
    birthDate: "1962-08-30",
    tajNumber: "234567890",
    email: "peter.nagy@outlook.hu",
    phoneNumber: "+36 70 456 7890",
    lastVisit: "2026-05-18",
    status: "active",
  },
  {
    id: "pat-4",
    firstName: "Krisztina",
    lastName: "Tóth",
    birthDate: "1991-01-15",
    tajNumber: "456789014",
    email: "krisztina.toth@med.semmelweis.hu",
    phoneNumber: "+36 30 234 5678",
    lastVisit: "2026-06-14",
    status: "active",
  },
  {
    id: "pat-5",
    firstName: "Gábor",
    lastName: "Kiss",
    birthDate: "1954-07-06",
    tajNumber: "567890126",
    email: "gabor.kiss@invitel.hu",
    phoneNumber: "+36 30 345 6789",
    lastVisit: "2026-04-22",
    status: "archived",
  },
  {
    id: "pat-6",
    firstName: "Zoltán",
    lastName: "Farkas",
    birthDate: "1980-09-05",
    tajNumber: "345678901",
    email: "zoltan.farkas@upcmail.hu",
    phoneNumber: "+36 20 543 2109",
    lastVisit: "2026-06-01",
    status: "active",
  },
  {
    id: "pat-7",
    firstName: "Andrea",
    lastName: "Németh",
    birthDate: "1973-12-19",
    tajNumber: "678901235",
    email: "andrea.nemeth@freemail.hu",
    phoneNumber: "+36 70 876 5432",
    lastVisit: "2026-06-15",
    status: "treatment",
  },
  {
    id: "pat-8",
    firstName: "Katalin",
    lastName: "Balogh",
    birthDate: "1995-03-22",
    tajNumber: "789012348",
    email: "katalin.balogh@gmail.com",
    phoneNumber: "+36 30 654 3210",
    lastVisit: "2026-06-05",
    status: "active",
  },
  {
    id: "pat-9",
    firstName: "László",
    lastName: "Horváth",
    birthDate: "1966-10-14",
    tajNumber: "890123454",
    email: "laszlo.horvath@t-online.hu",
    phoneNumber: "+36 20 111 2222",
    lastVisit: "2026-05-30",
    status: "treatment",
  },
  {
    id: "pat-10",
    firstName: "Orsolya",
    lastName: "Varga",
    birthDate: "1988-02-28",
    tajNumber: "901234563",
    email: "orsolya.varga@gmail.com",
    phoneNumber: "+36 30 999 8888",
    lastVisit: "2026-06-11",
    status: "active",
  }
];

let appointments: Appointment[] = [
  {
    id: "apt-1",
    patientId: "pat-1",
    patientName: "János Kovács",
    doctorId: "doc-1",
    doctorName: "Dr. Kiss Endre (Cardiologist)",
    appointmentDate: "2026-06-15",
    appointmentTime: "09:30",
    reason: "Routine cardiovascular checkup and ECG tracking",
    status: "scheduled",
  },
  {
    id: "apt-2",
    patientId: "pat-2",
    patientName: "Eszter Szabó",
    doctorId: "doc-2",
    doctorName: "Dr. Molnár Zsófia (Neurologist)",
    appointmentDate: "2026-06-15",
    appointmentTime: "11:00",
    reason: "Post-rehabilitation exam of migraines",
    status: "scheduled",
  },
  {
    id: "apt-3",
    patientId: "pat-4",
    patientName: "Krisztina Tóth",
    doctorId: "doc-1",
    doctorName: "Dr. Kiss Endre (Cardiologist)",
    appointmentDate: "2026-06-15",
    appointmentTime: "14:15",
    reason: "Hypertension monitoring review",
    status: "scheduled",
  },
  {
    id: "apt-4",
    patientId: "pat-7",
    patientName: "Andrea Németh",
    doctorId: "doc-3",
    doctorName: "Dr. Horváth Tamás (General Practitioner)",
    appointmentDate: "2026-06-16",
    appointmentTime: "08:15",
    reason: "Flu-like symptoms and blood sugar profile test",
    status: "scheduled",
  },
  {
    id: "apt-5",
    patientId: "pat-9",
    patientName: "László Horváth",
    doctorId: "doc-3",
    doctorName: "Dr. Horváth Tamás (General Practitioner)",
    appointmentDate: "2026-06-16",
    appointmentTime: "10:30",
    reason: "Chronic back pain consultation and prescription refill",
    status: "scheduled",
  },
  {
    id: "apt-6",
    patientId: "pat-3",
    patientName: "Péter Nagy",
    doctorId: "doc-2",
    doctorName: "Dr. Molnár Zsófia (Neurologist)",
    appointmentDate: "2026-06-12",
    appointmentTime: "15:00",
    reason: "Sleep disorder consult",
    status: "completed",
  },
  {
    id: "apt-7",
    patientId: "pat-8",
    patientName: "Katalin Balogh",
    doctorId: "doc-3",
    doctorName: "Dr. Horváth Tamás (General Practitioner)",
    appointmentDate: "2026-06-10",
    appointmentTime: "13:45",
    reason: "Annual general screen review",
    status: "completed",
  },
  {
    id: "apt-8",
    patientId: "pat-5",
    patientName: "Gábor Kiss",
    doctorId: "doc-1",
    doctorName: "Dr. Kiss Endre (Cardiologist)",
    appointmentDate: "2026-06-14",
    appointmentTime: "11:00",
    reason: "Arrhythmia validation test",
    status: "cancelled",
  }
];

let patientIdCounter = patients.length + 1;
let appointmentIdCounter = appointments.length + 1;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const simulateDelay = () => new Promise((resolve) => setTimeout(resolve, 300));

  app.get("/api/stats", async (req, res) => {
    await simulateDelay();
    const totalPatients = patients.length;
    const activePatients = patients.filter(p => p.status === "active").length;
    const todayStr = "2026-06-15";
    
    const todayAppointments = appointments.filter(a => a.appointmentDate === todayStr);
    const scheduledToday = todayAppointments.filter(a => a.status === "scheduled").length;
    const pendingAppointments = appointments.filter(a => a.status === "scheduled").length;
    
    res.json({
      totalPatients,
      activePatients,
      todayAppointmentsCount: todayAppointments.length,
      scheduledToday,
      pendingAppointments,
      occupancyPercent: Math.round((todayAppointments.length / 10) * 100),
    });
  });

  app.get("/api/patients", async (req, res) => {
    await simulateDelay();
    const search = (req.query.search as string || "").toLowerCase().trim();
    let filtered = [...patients];

    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.firstName.toLowerCase().includes(search) ||
          p.lastName.toLowerCase().includes(search) ||
          p.tajNumber.toLowerCase().includes(search) ||
          p.email.toLowerCase().includes(search)
      );
    }

    res.json(filtered);
  });

  app.post("/api/patients", async (req, res) => {
    await simulateDelay();
    const { firstName, lastName, birthDate, tajNumber, email, phoneNumber, status } = req.body;

    if (!firstName || !lastName || !birthDate || !tajNumber || !email) {
      return res.status(400).json({ error: "Missing required patient fields." });
    }

    const cleanTaj = tajNumber.replace(/\s/g, "");
    if (!isValidTaj(cleanTaj)) {
      return res.status(422).json({
        error: "Invalid Hungarian TAJ Number.",
        detail: "The insurance code failed the mathematical CDV checksum test.",
      });
    }

    if (patients.some((p) => p.tajNumber.replace(/\s/g, "") === cleanTaj)) {
      return res.status(409).json({ error: "A patient with this TAJ number already exists." });
    }

    const newPatient: Patient = {
      id: `pat-${patientIdCounter++}`,
      firstName,
      lastName,
      birthDate,
      tajNumber: cleanTaj,
      email,
      phoneNumber: phoneNumber || "",
      lastVisit: new Date().toISOString().split("T")[0],
      status: status || "active",
    };

    patients.unshift(newPatient);
    res.status(201).json(newPatient);
  });

  app.put("/api/patients/:id", async (req, res) => {
    await simulateDelay();
    const id = req.params.id;
    const index = patients.findIndex((p) => p.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Patient not found." });
    }

    const { firstName, lastName, birthDate, tajNumber, email, phoneNumber, status, lastVisit } = req.body;

    if (tajNumber) {
      const cleanTaj = tajNumber.replace(/\s/g, "");
      if (!isValidTaj(cleanTaj)) {
        return res.status(422).json({ error: "Invalid Hungarian TAJ Number (CDV validation failed)." });
      }
      if (patients.some((p) => p.id !== id && p.tajNumber.replace(/\s/g, "") === cleanTaj)) {
        return res.status(409).json({ error: "Another patient already owns this active TAJ number." });
      }
      patients[index].tajNumber = cleanTaj;
    }

    patients[index] = {
      ...patients[index],
      firstName: firstName || patients[index].firstName,
      lastName: lastName || patients[index].lastName,
      birthDate: birthDate || patients[index].birthDate,
      email: email || patients[index].email,
      phoneNumber: phoneNumber !== undefined ? phoneNumber : patients[index].phoneNumber,
      status: status || patients[index].status,
      lastVisit: lastVisit || patients[index].lastVisit,
    };

    res.json(patients[index]);
  });

  app.delete("/api/patients/:id", async (req, res) => {
    await simulateDelay();
    const id = req.params.id;
    const index = patients.findIndex((p) => p.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Patient does not exist." });
    }

    patients.splice(index, 1);
    res.status(200).json({ message: "Patient removed successfully.", id });
  });

  app.get("/api/appointments", async (req, res) => {
    await simulateDelay();
    const dateQuery = req.query.date as string;
    let filtered = [...appointments];

    if (dateQuery) {
      filtered = filtered.filter((a) => a.appointmentDate === dateQuery);
    }

    filtered.sort((a, b) => {
      const timeA = `${a.appointmentDate}T${a.appointmentTime}`;
      const timeB = `${b.appointmentDate}T${b.appointmentTime}`;
      return timeA.localeCompare(timeB);
    });

    res.json(filtered);
  });

  app.post("/api/appointments", async (req, res) => {
    await simulateDelay();
    const { patientId, doctorId, appointmentDate, appointmentTime, reason } = req.body;

    if (!patientId || !doctorId || !appointmentDate || !appointmentTime || !reason) {
      return res.status(400).json({ error: "All appointment parameters must be completed." });
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      return res.status(404).json({ error: "Referenced patient record not found." });
    }

    let doctorName = "Dr. Kiss Endre (Cardiologist)";
    if (doctorId === "doc-2") doctorName = "Dr. Molnár Zsófia (Neurologist)";
    else if (doctorId === "doc-3") doctorName = "Dr. Horváth Tamás (General Practitioner)";

    const newAppointment: Appointment = {
      id: `apt-${appointmentIdCounter++}`,
      patientId,
      patientName: `${patient.lastName} ${patient.firstName}`,
      doctorId,
      doctorName,
      appointmentDate,
      appointmentTime,
      reason,
      status: "scheduled",
    };

    appointments.unshift(newAppointment);

    const patIdx = patients.findIndex((p) => p.id === patientId);
    if (patIdx !== -1) {
      patients[patIdx].lastVisit = appointmentDate;
    }

    res.status(201).json(newAppointment);
  });

  app.put("/api/appointments/:id", async (req, res) => {
    await simulateDelay();
    const id = req.params.id;
    const index = appointments.findIndex((a) => a.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Appointment entry not found." });
    }

    const { status, appointmentDate, appointmentTime, reason } = req.body;

    appointments[index] = {
      ...appointments[index],
      status: status || appointments[index].status,
      appointmentDate: appointmentDate || appointments[index].appointmentDate,
      appointmentTime: appointmentTime || appointments[index].appointmentTime,
      reason: reason || appointments[index].reason,
    };

    res.json(appointments[index]);
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MedTrack Pro Server] Running backend on http://localhost:${PORT}`);
  });
}

startServer();
