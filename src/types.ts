export interface School {
  id: string;
  name: string;
  logo: string;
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
  name: string;
  isActive: boolean;
}

export interface Level {
  id: string;
  schoolId: string;
  name: string;
}

export interface Class {
  id: string;
  levelId: string;
  name: string;
}

export interface Subject {
  id: string;
  schoolId: string;
  name: string;
  coefficient: number;
  credits?: number;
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
  registrationNumber: string;
  dateOfBirth: string;
  gender: "M" | "F";
  classId: string;
  parentName: string;
  photo: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  className?: string;
}

export interface Teacher {
  id: string;
  userId: string;
  degree: string;
  phone: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  studentName?: string;
  subjectId: string;
  subjectName?: string;
  gradeValue: number;
  type: "devoir" | "controle" | "examen" | "projet" | "tp";
  termId: string;
  date: string;
  teacherId: string;
  comment?: string;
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
  uniqueCode: string;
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
