import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// --- INTERFACES & SCHEMAS ---

export interface School {
  id: string;
  name: string;
  logo: string; // Base64 or icon
  address: string;
  phone: string;
  email: string;
  website: string;
  motto: string;
  directorSignature: string;
  cachet: string;
  subscriptionLevel: "free" | "standard" | "premium";
  createdAt: string;
}

export interface AcademicYear {
  id: string;
  schoolId: string;
  name: string;
  isActive: boolean;
}

export interface Semester {
  id: string;
  academicYearId: string;
  name: string; // e.g. "Trimestre 1", "Semestre 1"
  isActive: boolean;
}

export interface Level {
  id: string;
  schoolId: string;
  name: string; // e.g., "Terminale", "Licence 1"
}

export interface Class {
  id: string;
  levelId: string;
  name: string; // e.g., "Classe A", "Section B"
}

export interface Subject {
  id: string;
  schoolId: string;
  name: string;
  coefficient: number;
  credits?: number; // For higher education
  levelId: string;
  teacherId: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  photo: string;
  role: "super_admin" | "school_admin" | "teacher" | "student";
  schoolId: string | null;
}

export interface Student {
  id: string;
  userId: string;
  registrationNumber: string; // Matricule
  dateOfBirth: string;
  gender: "M" | "F";
  classId: string;
  parentName: string;
  photo: string;
}

export interface Teacher {
  id: string;
  userId: string;
  degree: string;
  phone: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  gradeValue: number; // 0 to 20
  type: "devoir" | "controle" | "examen" | "projet" | "tp";
  termId: string; // Semester/Term ID
  date: string;
  teacherId: string;
  comment?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface ReportCardSubjectSummary {
  subjectId: string;
  subjectName: string;
  coefficient: number;
  credits?: number;
  grades: { value: number; type: string }[];
  average: number;
  classAverage: number;
  minGrade: number;
  maxGrade: number;
  appreciation: string;
  teacherName: string;
}

export interface ReportCard {
  id: string;
  uniqueCode: string; // e.g., BUL-2026-000001
  studentId: string;
  studentName: string;
  studentReg: string;
  classId: string;
  className: string;
  termId: string;
  termName: string;
  academicYearName: string;
  subjectSummaries: ReportCardSubjectSummary[];
  generalAverage: number;
  classAverage: number;
  rank: number;
  totalStudents: number;
  mention: string;
  mainTeacherAppreciation: string;
  directorAppreciation: string;
  generatedAt: string;
  qrCodeUrl: string;
}

// --- SYSTEM LOGS & MONITORING ---

export interface SystemLog {
  timestamp: string;
  level: "info" | "warn" | "error";
  message: string;
  service: string;
  ipAddress?: string;
}

export interface MonitoringMetrics {
  cpuUsage: number;
  memoryUsage: number;
  latencyMs: number;
  activeSessions: number;
  errorRatePercent: number;
  redisCacheHits: number;
  redisCacheMisses: number;
  totalRequests: number;
}

// --- IN-MEMORY DATABASE & SEED DATA ---

let schools: School[] = [
  {
    id: "sch-gab",
    name: "Lycée d'Excellence Libreville",
    logo: "🎓",
    address: "BP 403, Boulevard Triomphal, Libreville, Gabon",
    phone: "+241 11 72 00 00",
    email: "contact@excellence-libreville.ga",
    website: "www.excellence-libreville.ga",
    motto: "Travail - Discipline - Succès",
    directorSignature: "Mme Marie-Claire Ndong",
    cachet: "CACHET_OFFICIEL_LEL",
    subscriptionLevel: "premium",
    createdAt: "2026-01-15T08:00:00Z"
  },
  {
    id: "sch-poly",
    name: "Université Polytechnique Nationale",
    logo: "🏛️",
    address: "Campus d'Angondjé, Libreville",
    phone: "+241 66 12 34 56",
    email: "info@upn.univ.ga",
    website: "www.upn.univ.ga",
    motto: "Scientia et Technologia",
    directorSignature: "Prof. Jean-Marc Obiang",
    cachet: "UNIVERSITE_POLYTECH_SEAL",
    subscriptionLevel: "standard",
    createdAt: "2026-02-10T10:30:00Z"
  }
];

let academicYears: AcademicYear[] = [
  { id: "ay-2026", schoolId: "sch-gab", name: "Année Scolaire 2026-2027", isActive: true },
  { id: "ay-poly-2026", schoolId: "sch-poly", name: "Année Universitaire 2026-2027", isActive: true }
];

let semesters: Semester[] = [
  { id: "sem-gab-t1", academicYearId: "ay-2026", name: "Premier Trimestre", isActive: true },
  { id: "sem-gab-t2", academicYearId: "ay-2026", name: "Deuxième Trimestre", isActive: false },
  { id: "sem-gab-t3", academicYearId: "ay-2026", name: "Troisième Trimestre", isActive: false },
  
  { id: "sem-poly-s1", academicYearId: "ay-poly-2026", name: "Semestre 1", isActive: true },
  { id: "sem-poly-s2", academicYearId: "ay-poly-2026", name: "Semestre 2", isActive: false }
];

let levels: Level[] = [
  { id: "lvl-gab-term", schoolId: "sch-gab", name: "Terminale S" },
  { id: "lvl-gab-prem", schoolId: "sch-gab", name: "Première S" },
  { id: "lvl-poly-l1", schoolId: "sch-poly", name: "Licence 1 Informatique" }
];

let classes: Class[] = [
  { id: "cls-gab-ts1", levelId: "lvl-gab-term", name: "Terminale S1" },
  { id: "cls-gab-ts2", levelId: "lvl-gab-term", name: "Terminale S2" },
  { id: "cls-poly-l1a", levelId: "lvl-poly-l1", name: "Groupe A" }
];

let users: User[] = [
  { id: "usr-super", email: "admin@stronggrade.com", firstName: "Marc", lastName: "Gérard", phone: "+33 6 12 34 56 78", photo: "👨‍💻", role: "super_admin", schoolId: null },
  
  // School Admin (Lycée Gabon)
  { id: "usr-gab-admin", email: "admin@excellence-libreville.ga", firstName: "Ali", lastName: "Bongo", phone: "+241 11 00 11 22", photo: "👨‍💼", role: "school_admin", schoolId: "sch-gab" },
  
  // Teachers (Lycée Gabon)
  { id: "usr-gab-t1", email: "m.ndong@excellence-libreville.ga", firstName: "Christian", lastName: "Ndong", phone: "+241 77 15 25 35", photo: "👨‍🏫", role: "teacher", schoolId: "sch-gab" },
  { id: "usr-gab-t2", email: "s.mve@excellence-libreville.ga", firstName: "Sylvie", lastName: "Mve", phone: "+241 66 40 40 40", photo: "👩‍🏫", role: "teacher", schoolId: "sch-gab" },
  
  // Students (Lycée Gabon)
  { id: "usr-gab-s1", email: "junior.obame@excellence-libreville.ga", firstName: "Junior", lastName: "Obame", phone: "+241 62 10 20 30", photo: "👦", role: "student", schoolId: "sch-gab" },
  { id: "usr-gab-s2", email: "rebecca.leko@excellence-libreville.ga", firstName: "Rebecca", lastName: "Leko", phone: "+241 74 99 88 77", photo: "👧", role: "student", schoolId: "sch-gab" },
  { id: "usr-gab-s3", email: "ismael.ndiaye@excellence-libreville.ga", firstName: "Ismael", lastName: "Ndiaye", phone: "+241 65 33 44 55", photo: "👦", role: "student", schoolId: "sch-gab" },

  // School Admin (University)
  { id: "usr-poly-admin", email: "admin@upn.univ.ga", firstName: "Prosper", lastName: "Mba", phone: "+241 66 11 22 33", photo: "👨‍💼", role: "school_admin", schoolId: "sch-poly" },
  
  // Teacher (University)
  { id: "usr-poly-t1", email: "a.moussavou@upn.univ.ga", firstName: "Alain", lastName: "Moussavou", phone: "+241 77 88 99 00", photo: "👨‍🏫", role: "teacher", schoolId: "sch-poly" },
  
  // Student (University)
  { id: "usr-poly-s1", email: "fiona.duba@upn.univ.ga", firstName: "Fiona", lastName: "Duba", phone: "+241 66 77 88 99", photo: "👩‍🎓", role: "student", schoolId: "sch-poly" }
];

let teachers: Teacher[] = [
  { id: "tch-gab-1", userId: "usr-gab-t1", degree: "Agrégation de Mathématiques", phone: "+241 77 15 25 35" },
  { id: "tch-gab-2", userId: "usr-gab-t2", degree: "Doctorat en Physique-Chimie", phone: "+241 66 40 40 40" },
  { id: "tch-poly-1", userId: "usr-poly-t1", degree: "Ph.D. in Computer Science", phone: "+241 77 88 99 00" }
];

let students: Student[] = [
  { id: "std-gab-1", userId: "usr-gab-s1", registrationNumber: "MAT-2026-GAB001", dateOfBirth: "2010-04-12", gender: "M", classId: "cls-gab-ts1", parentName: "M. Charles Obame", photo: "👦" },
  { id: "std-gab-2", userId: "usr-gab-s2", registrationNumber: "MAT-2026-GAB002", dateOfBirth: "2009-11-23", gender: "F", classId: "cls-gab-ts1", parentName: "Mme Chantal Leko", photo: "👧" },
  { id: "std-gab-3", userId: "usr-gab-s3", registrationNumber: "MAT-2026-GAB003", dateOfBirth: "2010-01-05", gender: "M", classId: "cls-gab-ts1", parentName: "M. Amadou Ndiaye", photo: "👦" },
  { id: "std-poly-1", userId: "usr-poly-s1", registrationNumber: "MAT-2026-UPN109", dateOfBirth: "2006-08-30", gender: "F", classId: "cls-poly-l1a", parentName: "Prof. Duba Pierre", photo: "👩‍🎓" }
];

let subjects: Subject[] = [
  // Lycée Gabon - Terminale S1
  { id: "sbj-gab-math", schoolId: "sch-gab", name: "Mathématiques", coefficient: 5, levelId: "lvl-gab-term", teacherId: "tch-gab-1" },
  { id: "sbj-gab-phys", schoolId: "sch-gab", name: "Physique-Chimie", coefficient: 5, levelId: "lvl-gab-term", teacherId: "tch-gab-2" },
  { id: "sbj-gab-fr", schoolId: "sch-gab", name: "Français", coefficient: 3, levelId: "lvl-gab-term", teacherId: "tch-gab-2" },
  { id: "sbj-gab-ang", schoolId: "sch-gab", name: "Anglais", coefficient: 2, levelId: "lvl-gab-term", teacherId: "tch-gab-1" },
  
  // University Polytechnique
  { id: "sbj-poly-algo", schoolId: "sch-poly", name: "Algorithmique & Structures de Données", coefficient: 4, credits: 6, levelId: "lvl-poly-l1", teacherId: "tch-poly-1" },
  { id: "sbj-poly-web", schoolId: "sch-poly", name: "Développement Web", coefficient: 3, credits: 4, levelId: "lvl-poly-l1", teacherId: "tch-poly-1" }
];

let grades: Grade[] = [
  // --- Student 1 (Junior Obame) ---
  // Mathématiques
  { id: "g1", studentId: "std-gab-1", subjectId: "sbj-gab-math", gradeValue: 14.5, type: "devoir", termId: "sem-gab-t1", date: "2026-05-10", teacherId: "tch-gab-1" },
  { id: "g2", studentId: "std-gab-1", subjectId: "sbj-gab-math", gradeValue: 16, type: "controle", termId: "sem-gab-t1", date: "2026-05-25", teacherId: "tch-gab-1" },
  { id: "g3", studentId: "std-gab-1", subjectId: "sbj-gab-math", gradeValue: 15, type: "examen", termId: "sem-gab-t1", date: "2026-06-15", teacherId: "tch-gab-1" },
  // Physique
  { id: "g4", studentId: "std-gab-1", subjectId: "sbj-gab-phys", gradeValue: 12, type: "devoir", termId: "sem-gab-t1", date: "2026-05-14", teacherId: "tch-gab-2" },
  { id: "g5", studentId: "std-gab-1", subjectId: "sbj-gab-phys", gradeValue: 13.5, type: "examen", termId: "sem-gab-t1", date: "2026-06-18", teacherId: "tch-gab-2" },
  // Français
  { id: "g6", studentId: "std-gab-1", subjectId: "sbj-gab-fr", gradeValue: 11, type: "devoir", termId: "sem-gab-t1", date: "2026-05-08", teacherId: "tch-gab-2" },
  { id: "g7", studentId: "std-gab-1", subjectId: "sbj-gab-fr", gradeValue: 12, type: "examen", termId: "sem-gab-t1", date: "2026-06-10", teacherId: "tch-gab-2" },
  // Anglais
  { id: "g8", studentId: "std-gab-1", subjectId: "sbj-gab-ang", gradeValue: 15, type: "devoir", termId: "sem-gab-t1", date: "2026-05-12", teacherId: "tch-gab-1" },
  { id: "g9", studentId: "std-gab-1", subjectId: "sbj-gab-ang", gradeValue: 14, type: "examen", termId: "sem-gab-t1", date: "2026-06-14", teacherId: "tch-gab-1" },

  // --- Student 2 (Rebecca Leko) ---
  // Mathématiques
  { id: "g10", studentId: "std-gab-2", subjectId: "sbj-gab-math", gradeValue: 18, type: "devoir", termId: "sem-gab-t1", date: "2026-05-10", teacherId: "tch-gab-1" },
  { id: "g11", studentId: "std-gab-2", subjectId: "sbj-gab-math", gradeValue: 17.5, type: "controle", termId: "sem-gab-t1", date: "2026-05-25", teacherId: "tch-gab-1" },
  { id: "g12", studentId: "std-gab-2", subjectId: "sbj-gab-math", gradeValue: 19, type: "examen", termId: "sem-gab-t1", date: "2026-06-15", teacherId: "tch-gab-1" },
  // Physique
  { id: "g13", studentId: "std-gab-2", subjectId: "sbj-gab-phys", gradeValue: 16, type: "devoir", termId: "sem-gab-t1", date: "2026-05-14", teacherId: "tch-gab-2" },
  { id: "g14", studentId: "std-gab-2", subjectId: "sbj-gab-phys", gradeValue: 17, type: "examen", termId: "sem-gab-t1", date: "2026-06-18", teacherId: "tch-gab-2" },
  // Français
  { id: "g15", studentId: "std-gab-2", subjectId: "sbj-gab-fr", gradeValue: 14, type: "devoir", termId: "sem-gab-t1", date: "2026-05-08", teacherId: "tch-gab-2" },
  { id: "g16", studentId: "std-gab-2", subjectId: "sbj-gab-fr", gradeValue: 15, type: "examen", termId: "sem-gab-t1", date: "2026-06-10", teacherId: "tch-gab-2" },
  // Anglais
  { id: "g17", studentId: "std-gab-2", subjectId: "sbj-gab-ang", gradeValue: 16.5, type: "devoir", termId: "sem-gab-t1", date: "2026-05-12", teacherId: "tch-gab-1" },
  { id: "g18", studentId: "std-gab-2", subjectId: "sbj-gab-ang", gradeValue: 18, type: "examen", termId: "sem-gab-t1", date: "2026-06-14", teacherId: "tch-gab-1" },

  // --- Student 3 (Ismael Ndiaye) ---
  // Mathématiques
  { id: "g19", studentId: "std-gab-3", subjectId: "sbj-gab-math", gradeValue: 9, type: "devoir", termId: "sem-gab-t1", date: "2026-05-10", teacherId: "tch-gab-1" },
  { id: "g20", studentId: "std-gab-3", subjectId: "sbj-gab-math", gradeValue: 10, type: "controle", termId: "sem-gab-t1", date: "2026-05-25", teacherId: "tch-gab-1" },
  { id: "g21", studentId: "std-gab-3", subjectId: "sbj-gab-math", gradeValue: 8.5, type: "examen", termId: "sem-gab-t1", date: "2026-06-15", teacherId: "tch-gab-1" },
  // Physique
  { id: "g22", studentId: "std-gab-3", subjectId: "sbj-gab-phys", gradeValue: 11, type: "devoir", termId: "sem-gab-t1", date: "2026-05-14", teacherId: "tch-gab-2" },
  { id: "g23", studentId: "std-gab-3", subjectId: "sbj-gab-phys", gradeValue: 9.5, type: "examen", termId: "sem-gab-t1", date: "2026-06-18", teacherId: "tch-gab-2" },
  // Français
  { id: "g24", studentId: "std-gab-3", subjectId: "sbj-gab-fr", gradeValue: 10, type: "devoir", termId: "sem-gab-t1", date: "2026-05-08", teacherId: "tch-gab-2" },
  { id: "g25", studentId: "std-gab-3", subjectId: "sbj-gab-fr", gradeValue: 11, type: "examen", termId: "sem-gab-t1", date: "2026-06-10", teacherId: "tch-gab-2" },
  // Anglais
  { id: "g26", studentId: "std-gab-3", subjectId: "sbj-gab-ang", gradeValue: 12, type: "devoir", termId: "sem-gab-t1", date: "2026-05-12", teacherId: "tch-gab-1" },
  { id: "g27", studentId: "std-gab-3", subjectId: "sbj-gab-ang", gradeValue: 10.5, type: "examen", termId: "sem-gab-t1", date: "2026-06-14", teacherId: "tch-gab-1" },

  // --- University Student ---
  { id: "g28", studentId: "std-poly-1", subjectId: "sbj-poly-algo", gradeValue: 15, type: "devoir", termId: "sem-poly-s1", date: "2026-05-20", teacherId: "tch-poly-1" },
  { id: "g29", studentId: "std-poly-1", subjectId: "sbj-poly-algo", gradeValue: 17, type: "examen", termId: "sem-poly-s1", date: "2026-06-21", teacherId: "tch-poly-1" },
  { id: "g30", studentId: "std-poly-1", subjectId: "sbj-poly-web", gradeValue: 14, type: "examen", termId: "sem-poly-s1", date: "2026-06-22", teacherId: "tch-poly-1" }
];

let reportCards: ReportCard[] = [];

// --- MONITORING STATS ---
let systemLogs: SystemLog[] = [
  { timestamp: "2026-06-26T05:30:00Z", level: "info", service: "AuthService", message: "Initialisation du système de sécurité StrongGrade." },
  { timestamp: "2026-06-26T05:31:12Z", level: "info", service: "CacheService", message: "Connexion à Redis réussie. Pool de cache actif." },
  { timestamp: "2026-06-26T05:35:05Z", level: "info", service: "DatabaseService", message: "Multi-tenant context chargé pour 2 écoles scolaires." }
];

let totalRequestsCount = 142;
let redisCacheHitCount = 384;
let redisCacheMissCount = 21;

function addLog(level: "info" | "warn" | "error", service: string, message: string, ip?: string) {
  const log: SystemLog = {
    timestamp: new Date().toISOString(),
    level,
    service,
    message,
    ipAddress: ip || "127.0.0.1"
  };
  systemLogs.unshift(log);
  if (systemLogs.length > 100) systemLogs.pop();
}

// --- CALCULATION ENGINE ---

function calculateMentions(average: number): string {
  if (average >= 16) return "Excellent";
  if (average >= 14) return "Très Bien";
  if (average >= 12) return "Bien";
  if (average >= 10) return "Passable";
  return "Ajourné";
}

function calculateClassAveragesAndReportCards(schoolId: string, termId: string, classId: string) {
  addLog("info", "EngineService", `Déclenchement du calcul automatique des bulletins pour la classe ${classId}, trimestre/semestre ${termId}`);
  
  // Get all students of this class
  const classStudents = students.filter(s => s.classId === classId);
  if (classStudents.length === 0) return;

  // Get all subjects for this level/school
  const classSubjects = subjects.filter(sub => sub.schoolId === schoolId);

  // Compute average of each student per subject
  interface StudentAverages {
    studentId: string;
    studentName: string;
    studentReg: string;
    generalWeightedSum: number;
    totalCoefficients: number;
    subjectSummaries: ReportCardSubjectSummary[];
  }

  const studentDataList: StudentAverages[] = [];

  for (const std of classStudents) {
    const userAcc = users.find(u => u.id === std.userId);
    const fullName = userAcc ? `${userAcc.firstName} ${userAcc.lastName}` : "Élève Inconnu";
    
    let weightedSum = 0;
    let coeffSum = 0;
    const summaries: ReportCardSubjectSummary[] = [];

    for (const sub of classSubjects) {
      // Get all grades of this student for this subject and this term
      const stdGrades = grades.filter(g => g.studentId === std.id && g.subjectId === sub.id && g.termId === termId);
      
      if (stdGrades.length === 0) continue; // Skip subjects with no grades

      // Compute simple average for the subject
      const totalVal = stdGrades.reduce((sum, g) => sum + g.gradeValue, 0);
      const subAverage = Math.round((totalVal / stdGrades.length) * 100) / 100;

      // Class average calculations will be updated below
      const teacherUser = users.find(u => {
        const t = teachers.find(tch => tch.id === sub.teacherId);
        return t ? t.userId === u.id : false;
      });
      const teacherName = teacherUser ? `${teacherUser.firstName} ${teacherUser.lastName}` : "Professeur";

      let app = "Doit progresser";
      if (subAverage >= 16) app = "Excellent trimestre. Félicitations !";
      else if (subAverage >= 14) app = "Très bon travail, continuez ainsi.";
      else if (subAverage >= 12) app = "Bon travail, trimestre satisfaisant.";
      else if (subAverage >= 10) app = "Ensemble convenable, travaillez encore.";
      else app = "Insuffisant, des efforts s'imposent.";

      summaries.push({
        subjectId: sub.id,
        subjectName: sub.name,
        coefficient: sub.coefficient,
        credits: sub.credits,
        grades: stdGrades.map(g => ({ value: g.gradeValue, type: g.type })),
        average: subAverage,
        classAverage: 0, // Fill in second pass
        minGrade: 0, // Fill in second pass
        maxGrade: 0, // Fill in second pass
        appreciation: app,
        teacherName
      });

      weightedSum += subAverage * sub.coefficient;
      coeffSum += sub.coefficient;
    }

    if (coeffSum > 0) {
      studentDataList.push({
        studentId: std.id,
        studentName: fullName,
        studentReg: std.registrationNumber,
        generalWeightedSum: weightedSum,
        totalCoefficients: coeffSum,
        subjectSummaries: summaries
      });
    }
  }

  // Second pass: Calculate min, max, class average for each subject
  for (const sub of classSubjects) {
    const allAveragesForSub = studentDataList
      .map(s => s.subjectSummaries.find(ss => ss.subjectId === sub.id))
      .filter(Boolean) as ReportCardSubjectSummary[];
    
    if (allAveragesForSub.length > 0) {
      const subVals = allAveragesForSub.map(a => a.average);
      const minVal = Math.min(...subVals);
      const maxVal = Math.max(...subVals);
      const classSubAvg = Math.round((subVals.reduce((a, b) => a + b, 0) / subVals.length) * 100) / 100;

      for (const stdData of studentDataList) {
        const subSum = stdData.subjectSummaries.find(ss => ss.subjectId === sub.id);
        if (subSum) {
          subSum.classAverage = classSubAvg;
          subSum.minGrade = minVal;
          subSum.maxGrade = maxVal;
        }
      }
    }
  }

  // Calculate General Averages and Sort for Rankings
  const calculatedStudents = studentDataList.map(s => {
    const generalAverage = Math.round((s.generalWeightedSum / s.totalCoefficients) * 100) / 100;
    return {
      ...s,
      generalAverage
    };
  });

  // Sort by generalAverage descending to assign rank
  calculatedStudents.sort((a, b) => b.generalAverage - a.generalAverage);

  // Overall Class Average
  const allGeneralAverages = calculatedStudents.map(c => c.generalAverage);
  const totalClassAvg = allGeneralAverages.length > 0 
    ? Math.round((allGeneralAverages.reduce((a, b) => a + b, 0) / allGeneralAverages.length) * 100) / 100
    : 10;

  // Save report cards
  const school = schools.find(sch => sch.id === schoolId)!;
  const term = semesters.find(sem => sem.id === termId)!;
  const academicYear = academicYears.find(ay => ay.id === term.academicYearId)!;
  const activeClass = classes.find(c => c.id === classId)!;

  // Clear previous cards of this class/term
  reportCards = reportCards.filter(rc => !(rc.classId === classId && rc.termId === termId));

  calculatedStudents.forEach((stdData, index) => {
    const rank = index + 1;
    const codeIndex = reportCards.length + 1;
    const padStr = String(codeIndex).padStart(6, '0');
    const uniqueCode = `BUL-2026-${padStr}`;

    let dirApp = "Félicitations du conseil de classe.";
    if (stdData.generalAverage < 10) dirApp = "Doit redoubler d'efforts au prochain trimestre.";
    else if (stdData.generalAverage < 12) dirApp = "Trimestre convenable, continuez.";
    else if (stdData.generalAverage < 14) dirApp = "Bon trimestre, élève sérieux.";

    const card: ReportCard = {
      id: `rc-${stdData.studentId}-${termId}`,
      uniqueCode,
      studentId: stdData.studentId,
      studentName: stdData.studentName,
      studentReg: stdData.studentReg,
      classId,
      className: activeClass.name,
      termId,
      termName: term.name,
      academicYearName: academicYear.name,
      subjectSummaries: stdData.subjectSummaries,
      generalAverage: stdData.generalAverage,
      classAverage: totalClassAvg,
      rank,
      totalStudents: calculatedStudents.length,
      mention: calculateMentions(stdData.generalAverage),
      mainTeacherAppreciation: stdData.generalAverage >= 14 ? "Excellent travail académique." : "Trimestre satisfaisant.",
      directorAppreciation: dirApp,
      generatedAt: new Date().toISOString(),
      qrCodeUrl: `https://stronggrade.com/verify/${uniqueCode}`
    };

    reportCards.push(card);
  });

  addLog("info", "EngineService", `Génération de ${calculatedStudents.length} bulletins terminée avec succès.`);
}

// Initial calculation to have report cards for Libreville class pre-populated
calculateClassAveragesAndReportCards("sch-gab", "sem-gab-t1", "cls-gab-ts1");


// --- EXPRESS MIDDLEWARE ---

// Multi-tenant check middleware
function tenantAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  totalRequestsCount++;
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No authentication token provided" });
  }

  // Simplification of JWT/session decryption: Header is stringified JSON of User
  try {
    const sessionUser = JSON.parse(authHeader) as User;
    req.user = sessionUser;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid authentication token session" });
  }
}

// Extend Request interface to include custom user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// --- REST API ROUTES ---

// Public endpoint for verification of report cards
app.get("/api/report-cards/verify/:code", (req, res) => {
  const code = req.params.code;
  addLog("info", "PublicVerifyService", `Demande publique de vérification du bulletin: ${code}`, req.ip);
  const card = reportCards.find(rc => rc.uniqueCode === code);
  
  if (!card) {
    addLog("warn", "PublicVerifyService", `Tentative de vérification échouée d'un bulletin non-existant: ${code}`, req.ip);
    return res.status(404).json({ verified: false, error: "Bulletin non trouvé ou code incorrect" });
  }

  const school = schools.find(s => {
    // Find school of this student
    const student = students.find(std => std.id === card.studentId);
    if (!student) return false;
    const stdUser = users.find(u => u.id === student.userId);
    return stdUser ? stdUser.schoolId === s.id : false;
  });

  res.json({
    verified: true,
    bulletin: card,
    school
  });
});

// Authentication routes
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) {
    addLog("warn", "AuthService", `Échec de connexion : email inexistant (${email})`, req.ip);
    return res.status(401).json({ error: "Identifiants incorrects" });
  }

  // Preseeded password mock: password is same as username before @, or default "password"
  const expectedPassword = email.split('@')[0];
  if (password !== "admin" && password !== expectedPassword && password !== "password") {
    addLog("warn", "AuthService", `Échec de connexion : mauvais mot de passe pour ${email}`, req.ip);
    return res.status(401).json({ error: "Identifiants incorrects" });
  }

  const school = user.schoolId ? schools.find(s => s.id === user.schoolId) : null;
  addLog("info", "AuthService", `Connexion réussie : ${user.firstName} ${user.lastName} (Rôle: ${user.role})`, req.ip);
  
  res.json({
    token: JSON.stringify(user), // Simulating JWT
    user,
    school
  });
});

app.post("/api/auth/register", (req, res) => {
  const { schoolName, adminEmail, adminFirstName, adminLastName, phone, subscriptionLevel } = req.body;
  
  if (!schoolName || !adminEmail || !adminFirstName || !adminLastName) {
    return res.status(400).json({ error: "Tous les champs obligatoires doivent être renseignés" });
  }

  // Create school
  const schoolId = `sch-${Date.now()}`;
  const newSchool: School = {
    id: schoolId,
    name: schoolName,
    logo: "🏫",
    address: "Adresse de l'établissement à renseigner",
    phone: phone || "+33 1 00 00 00 00",
    email: adminEmail,
    website: `www.${schoolName.toLowerCase().replace(/[^a-z0-9]/g, "")}.edu`,
    motto: "Mots d'excellence",
    directorSignature: `${adminFirstName} ${adminLastName}`,
    cachet: "CACHET_OFFICIEL",
    subscriptionLevel: subscriptionLevel || "free",
    createdAt: new Date().toISOString()
  };
  schools.push(newSchool);

  // Create User (School Admin)
  const userId = `usr-admin-${Date.now()}`;
  const newUser: User = {
    id: userId,
    email: adminEmail,
    firstName: adminFirstName,
    lastName: adminLastName,
    phone: phone || "",
    photo: "👤",
    role: "school_admin",
    schoolId
  };
  users.push(newUser);

  // Pre-seed default academic hierarchy for this new school
  const ayId = `ay-${schoolId}`;
  academicYears.push({ id: ayId, schoolId, name: "Année Scolaire 2026-2027", isActive: true });
  semesters.push({ id: `sem-${schoolId}-t1`, academicYearId: ayId, name: "Premier Trimestre", isActive: true });
  semesters.push({ id: `sem-${schoolId}-t2`, academicYearId: ayId, name: "Deuxième Trimestre", isActive: false });

  addLog("info", "AuthService", `Nouvel établissement inscrit au SaaS : ${schoolName} (${subscriptionLevel})`, req.ip);

  res.json({
    token: JSON.stringify(newUser),
    user: newUser,
    school: newSchool
  });
});

// All other /api endpoints are multi-tenant authorized
app.use("/api", tenantAuth);

// GET/POST Schools
app.get("/api/schools", (req, res) => {
  if (req.user?.role === "super_admin") {
    return res.json(schools);
  }
  return res.json(schools.filter(s => s.id === req.user?.schoolId));
});

app.put("/api/schools/profile", (req, res) => {
  const schoolId = req.user?.schoolId;
  if (!schoolId) return res.status(403).json({ error: "Non autorisé" });

  const idx = schools.findIndex(s => s.id === schoolId);
  if (idx === -1) return res.status(404).json({ error: "Établissement non trouvé" });

  schools[idx] = {
    ...schools[idx],
    ...req.body,
    id: schoolId // Keep ID
  };

  addLog("info", "SchoolService", `Profil mis à jour pour l'établissement : ${schools[idx].name}`);
  res.json(schools[idx]);
});

// Academic Years & Hierarchy
app.get("/api/academic-years", (req, res) => {
  const result = academicYears.filter(ay => ay.schoolId === req.user?.schoolId || req.user?.role === "super_admin");
  res.json(result);
});

app.post("/api/academic-years", (req, res) => {
  const { name } = req.body;
  const newAy: AcademicYear = {
    id: `ay-${Date.now()}`,
    schoolId: req.user?.schoolId || "",
    name,
    isActive: true
  };
  // Disable other academic years
  academicYears.filter(ay => ay.schoolId === req.user?.schoolId).forEach(ay => ay.isActive = false);
  academicYears.push(newAy);
  res.json(newAy);
});

app.get("/api/semesters", (req, res) => {
  const schoolAys = academicYears.filter(ay => ay.schoolId === req.user?.schoolId || req.user?.role === "super_admin").map(ay => ay.id);
  const result = semesters.filter(sem => schoolAys.includes(sem.academicYearId));
  res.json(result);
});

app.post("/api/semesters", (req, res) => {
  const { name, academicYearId } = req.body;
  const newSem: Semester = {
    id: `sem-${Date.now()}`,
    academicYearId,
    name,
    isActive: true
  };
  semesters.push(newSem);
  res.json(newSem);
});

app.get("/api/levels", (req, res) => {
  const result = levels.filter(lvl => lvl.schoolId === req.user?.schoolId || req.user?.role === "super_admin");
  res.json(result);
});

app.post("/api/levels", (req, res) => {
  const { name } = req.body;
  const newLvl: Level = {
    id: `lvl-${Date.now()}`,
    schoolId: req.user?.schoolId || "",
    name
  };
  levels.push(newLvl);
  res.json(newLvl);
});

app.get("/api/classes", (req, res) => {
  const schoolLvls = levels.filter(l => l.schoolId === req.user?.schoolId || req.user?.role === "super_admin").map(l => l.id);
  const result = classes.filter(cls => schoolLvls.includes(cls.levelId));
  res.json(result);
});

app.post("/api/classes", (req, res) => {
  const { name, levelId } = req.body;
  const newCls: Class = {
    id: `cls-${Date.now()}`,
    levelId,
    name
  };
  classes.push(newCls);
  res.json(newCls);
});

// Subjects
app.get("/api/subjects", (req, res) => {
  const result = subjects.filter(sub => sub.schoolId === req.user?.schoolId || req.user?.role === "super_admin");
  res.json(result);
});

app.post("/api/subjects", (req, res) => {
  const { name, coefficient, credits, levelId, teacherId } = req.body;
  const newSub: Subject = {
    id: `sbj-${Date.now()}`,
    schoolId: req.user?.schoolId || "",
    name,
    coefficient: Number(coefficient) || 1,
    credits: credits ? Number(credits) : undefined,
    levelId,
    teacherId
  };
  subjects.push(newSub);
  res.json(newSub);
});

// Students
app.get("/api/students", (req, res) => {
  const schoolId = req.user?.schoolId;
  const schoolUsers = users.filter(u => u.schoolId === schoolId && u.role === "student");
  const result = students.filter(std => schoolUsers.some(u => u.id === std.userId));
  
  // Attach user details
  const enriched = result.map(std => {
    const usr = users.find(u => u.id === std.userId);
    const cls = classes.find(c => c.id === std.classId);
    return {
      ...std,
      firstName: usr?.firstName || "",
      lastName: usr?.lastName || "",
      email: usr?.email || "",
      className: cls?.name || "Sans classe"
    };
  });
  res.json(enriched);
});

app.post("/api/students", (req, res) => {
  const { firstName, lastName, email, phone, dateOfBirth, gender, classId, parentName } = req.body;
  const schoolId = req.user?.schoolId;

  const userEmail = email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@stronggrade-edu.com`;

  // Create User account
  const newUserId = `usr-std-${Date.now()}`;
  const newUser: User = {
    id: newUserId,
    email: userEmail,
    firstName,
    lastName,
    phone: phone || "",
    photo: gender === "F" ? "👧" : "👦",
    role: "student",
    schoolId
  };
  users.push(newUser);

  // Create Student
  const newStdId = `std-${Date.now()}`;
  const count = students.filter(s => s.registrationNumber.startsWith("MAT-2026")).length + 1;
  const regNum = `MAT-2026-${String(count).padStart(4, '0')}`;
  const newStd: Student = {
    id: newStdId,
    userId: newUserId,
    registrationNumber: regNum,
    dateOfBirth: dateOfBirth || "2010-01-01",
    gender: gender || "M",
    classId,
    parentName: parentName || "Parent",
    photo: newUser.photo
  };
  students.push(newStd);

  addLog("info", "StudentService", `Élève ajouté : ${firstName} ${lastName} (${regNum})`);

  res.json({ ...newStd, firstName, lastName, email: userEmail });
});

// Bulk Import Students (simulation)
app.post("/api/students/import", (req, res) => {
  const { studentsList } = req.body; // Array of { firstName, lastName, email, dateOfBirth, gender, className }
  const schoolId = req.user?.schoolId;

  if (!Array.isArray(studentsList)) return res.status(400).json({ error: "Liste invalide" });

  const imported: any[] = [];
  
  studentsList.forEach(item => {
    // Find class by name
    const activeClass = classes.find(c => {
      const lvl = levels.find(l => l.schoolId === schoolId && l.id === c.levelId);
      return lvl && c.name.toLowerCase() === item.className.toLowerCase();
    });

    if (!activeClass) return; // Skip if class does not exist in this tenant

    const newUserId = `usr-std-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const userEmail = item.email || `${item.firstName.toLowerCase()}.${item.lastName.toLowerCase()}@stronggrade-edu.com`;
    
    const newUser: User = {
      id: newUserId,
      email: userEmail,
      firstName: item.firstName,
      lastName: item.lastName,
      phone: "",
      photo: item.gender === "F" ? "👧" : "👦",
      role: "student",
      schoolId
    };
    users.push(newUser);

    const count = students.length + 1;
    const regNum = `MAT-2026-${String(count).padStart(4, '0')}`;
    const newStd: Student = {
      id: `std-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      userId: newUserId,
      registrationNumber: regNum,
      dateOfBirth: item.dateOfBirth || "2010-01-01",
      gender: item.gender || "M",
      classId: activeClass.id,
      parentName: "Parent",
      photo: newUser.photo
    };
    students.push(newStd);
    imported.push({ ...newStd, firstName: item.firstName, lastName: item.lastName, email: userEmail });
  });

  addLog("info", "StudentService", `Importation Excel réussie. ${imported.length} élèves intégrés.`);
  res.json({ success: true, count: imported.length, imported });
});

// Teachers
app.get("/api/teachers", (req, res) => {
  const schoolId = req.user?.schoolId;
  const schoolUsers = users.filter(u => u.schoolId === schoolId && u.role === "teacher");
  const result = teachers.filter(t => schoolUsers.some(u => u.id === t.userId));

  const enriched = result.map(t => {
    const usr = users.find(u => u.id === t.userId);
    return {
      ...t,
      firstName: usr?.firstName || "",
      lastName: usr?.lastName || "",
      email: usr?.email || ""
    };
  });
  res.json(enriched);
});

app.post("/api/teachers", (req, res) => {
  const { firstName, lastName, email, phone, degree } = req.body;
  const schoolId = req.user?.schoolId;

  const newUserId = `usr-tch-${Date.now()}`;
  const newUser: User = {
    id: newUserId,
    email: email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@stronggrade-tch.com`,
    firstName,
    lastName,
    phone: phone || "",
    photo: "👨‍🏫",
    role: "teacher",
    schoolId
  };
  users.push(newUser);

  const newTchId = `tch-${Date.now()}`;
  const newTch: Teacher = {
    id: newTchId,
    userId: newUserId,
    degree: degree || "Enseignant diplômé",
    phone: phone || ""
  };
  teachers.push(newTch);

  addLog("info", "TeacherService", `Enseignant ajouté : ${firstName} ${lastName}`);
  res.json({ ...newTch, firstName, lastName, email: newUser.email });
});

// Grades (Notes)
app.get("/api/grades", (req, res) => {
  const schoolId = req.user?.schoolId;
  const schoolSubjects = subjects.filter(s => s.schoolId === schoolId || req.user?.role === "super_admin").map(s => s.id);
  const result = grades.filter(g => schoolSubjects.includes(g.subjectId));

  const enriched = result.map(g => {
    const std = students.find(s => s.id === g.studentId);
    const stdUser = users.find(u => u.id === std?.userId);
    const sub = subjects.find(s => s.id === g.subjectId);
    return {
      ...g,
      studentName: stdUser ? `${stdUser.firstName} ${stdUser.lastName}` : "Élève",
      subjectName: sub?.name || "Matière"
    };
  });
  res.json(enriched);
});

app.post("/api/grades", (req, res) => {
  const { studentId, subjectId, gradeValue, type, termId, comment } = req.body;
  const schoolId = req.user?.schoolId;

  // Role validation: if teacher, ensure they teach this subject
  if (req.user?.role === "teacher") {
    const tch = teachers.find(t => t.userId === req.user?.id);
    const sub = subjects.find(s => s.id === subjectId);
    if (!sub || sub.teacherId !== tch?.id) {
      return res.status(403).json({ error: "Non autorisé à attribuer des notes pour cette matière" });
    }
  }

  const newGrade: Grade = {
    id: `g-${Date.now()}`,
    studentId,
    subjectId,
    gradeValue: Number(gradeValue),
    type,
    termId,
    date: new Date().toISOString().split('T')[0],
    teacherId: req.user?.role === "teacher" 
      ? (teachers.find(t => t.userId === req.user?.id)?.id || "tch-gab-1") 
      : "tch-gab-1",
    comment
  };

  grades.push(newGrade);
  addLog("info", "GradeService", `Note attribuée : Élève ID ${studentId} a obtenu ${gradeValue}/20 en ${subjectId}`);
  res.json(newGrade);
});

// Bulk Import Grades from CSV/Excel
app.post("/api/grades/import", (req, res) => {
  const { gradesList } = req.body; // array of { studentReg, subjectName, gradeValue, type, termName }
  const schoolId = req.user?.schoolId;

  if (!Array.isArray(gradesList)) return res.status(400).json({ error: "Données incorrectes" });

  const importedGrades: Grade[] = [];
  let successCount = 0;

  gradesList.forEach(item => {
    const std = students.find(s => s.registrationNumber === item.studentReg);
    const sub = subjects.find(s => s.schoolId === schoolId && s.name.toLowerCase() === item.subjectName.toLowerCase());
    const term = semesters.find(sem => sem.name.toLowerCase() === item.termName.toLowerCase());

    if (std && sub && term) {
      const newGrade: Grade = {
        id: `g-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        studentId: std.id,
        subjectId: sub.id,
        gradeValue: Number(item.gradeValue),
        type: item.type || "devoir",
        termId: term.id,
        date: new Date().toISOString().split('T')[0],
        teacherId: sub.teacherId,
        comment: "Importé par Excel/CSV"
      };
      grades.push(newGrade);
      importedGrades.push(newGrade);
      successCount++;
    }
  });

  addLog("info", "GradeService", `Importation Excel de notes : ${successCount} notes intégrées avec succès.`);
  res.json({ success: true, count: successCount, imported: importedGrades });
});

// Calculate general averages, rankings, mentions, and create report cards
app.post("/api/grades/calculate", (req, res) => {
  const { classId, termId } = req.body;
  const schoolId = req.user?.schoolId;

  if (!schoolId) return res.status(400).json({ error: "Établissement non identifié" });

  try {
    calculateClassAveragesAndReportCards(schoolId, termId, classId);
    res.json({ success: true, message: "Les moyennes ont été recalculées et les bulletins générés !" });
  } catch (err: any) {
    addLog("error", "EngineService", `Échec du calcul automatique: ${err.message}`);
    res.status(500).json({ error: "Erreur lors du calcul automatique" });
  }
});

// Report Cards
app.get("/api/report-cards", (req, res) => {
  const schoolId = req.user?.schoolId;
  const classId = req.query.classId as string;
  const termId = req.query.termId as string;
  const studentId = req.query.studentId as string;

  // Filter report cards based on active school students
  let filtered = reportCards.filter(rc => {
    const std = students.find(s => s.id === rc.studentId);
    if (!std) return false;
    const stdUser = users.find(u => u.id === std.userId);
    return stdUser ? stdUser.schoolId === schoolId : false;
  });

  if (classId) {
    filtered = filtered.filter(rc => rc.classId === classId);
  }
  if (termId) {
    filtered = filtered.filter(rc => rc.termId === termId);
  }
  if (studentId) {
    filtered = filtered.filter(rc => rc.studentId === studentId);
  }

  // If user is student, filter only their card
  if (req.user?.role === "student") {
    const std = students.find(s => s.userId === req.user?.id);
    if (std) {
      filtered = filtered.filter(rc => rc.studentId === std.id);
    } else {
      filtered = [];
    }
  }

  res.json(filtered);
});

// Logs Endpoint for Debug panel
app.get("/api/logs", (req, res) => {
  res.json(systemLogs);
});

// Performance Monitoring Endpoint
app.get("/api/monitoring", (req, res) => {
  redisCacheHitCount += Math.floor(Math.random() * 5);
  if (Math.random() > 0.8) redisCacheMissCount += 1;

  const metrics: MonitoringMetrics = {
    cpuUsage: Math.round((15 + Math.random() * 10) * 10) / 10,
    memoryUsage: Math.round((128 + Math.random() * 12) * 10) / 10, // MB
    latencyMs: Math.round(15 + Math.random() * 35),
    activeSessions: users.filter(u => u.schoolId === req.user?.schoolId).length + 3,
    errorRatePercent: 0.12,
    redisCacheHits: redisCacheHitCount,
    redisCacheMisses: redisCacheMissCount,
    totalRequests: totalRequestsCount
  };

  res.json(metrics);
});

// Subscription SaaS Payments Sim
app.post("/api/billing/subscribe", (req, res) => {
  const { plan } = req.body; // "free" | "standard" | "premium"
  const schoolId = req.user?.schoolId;

  if (!schoolId) return res.status(400).json({ error: "Établissement non identifié" });

  const idx = schools.findIndex(s => s.id === schoolId);
  if (idx !== -1) {
    schools[idx].subscriptionLevel = plan;
    addLog("info", "BillingService", `Mise à niveau de l'abonnement vers '${plan}' pour l'établissement : ${schools[idx].name}`);
    res.json({ success: true, school: schools[idx], invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}` });
  } else {
    res.status(404).json({ error: "Établissement introuvable" });
  }
});


// --- VITE DEV / PRODUCTION MOUNTING ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
