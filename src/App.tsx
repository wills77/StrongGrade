import React, { useState, useEffect } from "react";
import { 
  School, User, Student, Teacher, Class, Subject, Semester, AcademicYear, Level, Grade, ReportCard 
} from "./types";
import { 
  Building2, GraduationCap, Users, BookOpen, FileSpreadsheet, Award, CreditCard, Activity, Search, 
  ShieldCheck, HelpCircle, LogOut, ChevronDown, CheckCircle2, AlertCircle, Plus, Info, Settings,
  TrendingUp, BarChart2, PieChart, Users2, Calendar, FileText, ArrowRight, Server, Play, UserCheck, Mail, Phone, ExternalLink, RefreshCw
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area } from "recharts";

import ReportCardPDF from "./components/ReportCardPDF";
import MonitoringDashboard from "./components/MonitoringDashboard";
import ImportExcelSimulation from "./components/ImportExcelSimulation";
import SaaSPricing from "./components/SaaSPricing";
import VerifyCard from "./components/VerifyCard";

export default function App() {
  // Auth State
  const [token, setToken] = useState<string | null>(localStorage.getItem("sg_token"));
  const [currentUser, setCurrentUser] = useState<User | null>(
    localStorage.getItem("sg_user") ? JSON.parse(localStorage.getItem("sg_user")!) : null
  );
  const [currentSchool, setCurrentSchool] = useState<School | null>(
    localStorage.getItem("sg_school") ? JSON.parse(localStorage.getItem("sg_school")!) : null
  );

  // App Panels & Navigation
  const [currentTab, setCurrentTab] = useState<string>("dashboard");

  // Form Inputs - Login & Registration
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [regSchoolName, setRegSchoolName] = useState("");
  const [regAdminEmail, setRegAdminEmail] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPlan, setRegPlan] = useState<"free" | "standard" | "premium">("standard");
  const [regSuccess, setRegSuccess] = useState(false);

  // Entities state
  const [schools, setSchools] = useState<School[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [reportCards, setReportCards] = useState<ReportCard[]>([]);

  // Filtering / Selection State for grade entry and bulletin generation
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  
  // Grade Saisie Form State
  const [gradeValue, setGradeValue] = useState<string>("");
  const [gradeType, setGradeType] = useState<"devoir" | "controle" | "examen" | "projet" | "tp">("devoir");
  const [gradeComment, setGradeComment] = useState("");
  const [gradeMessage, setGradeMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Engine recalculate feedback
  const [recalculating, setRecalculating] = useState(false);
  const [engineSuccessMsg, setEngineSuccessMsg] = useState("");

  // Report card Modal state
  const [viewingReportCard, setViewingReportCard] = useState<ReportCard | null>(null);

  // Settings school edit state
  const [editSchoolName, setEditSchoolName] = useState("");
  const [editSchoolMotto, setEditSchoolMotto] = useState("");
  const [editSchoolAddress, setEditSchoolAddress] = useState("");
  const [editSchoolPhone, setEditSchoolPhone] = useState("");
  const [editSchoolEmail, setEditSchoolEmail] = useState("");
  const [editSchoolWebsite, setEditSchoolWebsite] = useState("");
  const [editDirectorSignature, setEditDirectorSignature] = useState("");
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // SuperAdmin View - SaaS Admin state
  const [allSchools, setAllSchools] = useState<School[]>([]);

  // Trigger data fetching when logged in
  useEffect(() => {
    if (token && currentUser) {
      fetchSchools();
      fetchAcademicData();
      fetchPeopleData();
      fetchGradesData();
      fetchReportCardsData();

      // Set default inputs for Settings
      if (currentSchool) {
        setEditSchoolName(currentSchool.name);
        setEditSchoolMotto(currentSchool.motto);
        setEditSchoolAddress(currentSchool.address);
        setEditSchoolPhone(currentSchool.phone);
        setEditSchoolEmail(currentSchool.email);
        setEditSchoolWebsite(currentSchool.website);
        setEditDirectorSignature(currentSchool.directorSignature);
      }
    }
  }, [token, currentUser, currentSchool?.id]);

  // Handle demo logins easily
  const handleDemoLogin = async (role: string, email: string) => {
    setLoginError("");
    setLoginEmail(email);
    // passwords are username before @
    const pwd = email.split('@')[0];
    setLoginPassword(pwd);
    
    // Auto submit login
    setTimeout(() => {
      submitLogin(email, pwd);
    }, 100);
  };

  const submitLogin = async (emailToUse?: string, pwdToUse?: string) => {
    setLoginError("");
    const email = emailToUse || loginEmail;
    const password = pwdToUse || loginPassword;

    if (!email || !password) {
      setLoginError("Veuillez remplir tous les champs.");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setCurrentUser(data.user);
        setCurrentSchool(data.school);
        localStorage.setItem("sg_token", data.token);
        localStorage.setItem("sg_user", JSON.stringify(data.user));
        if (data.school) {
          localStorage.setItem("sg_school", JSON.stringify(data.school));
        } else {
          localStorage.removeItem("sg_school");
        }
        setCurrentTab("dashboard");
      } else {
        const err = await res.json();
        setLoginError(err.error || "Identifiants invalides");
      }
    } catch (e) {
      setLoginError("Impossible de joindre le serveur.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegSuccess(false);
    if (!regSchoolName || !regAdminEmail || !regFirstName || !regLastName) {
      alert("Veuillez remplir les informations obligatoires.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolName: regSchoolName,
          adminEmail: regAdminEmail,
          adminFirstName: regFirstName,
          adminLastName: regLastName,
          phone: regPhone,
          subscriptionLevel: regPlan
        })
      });

      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setCurrentUser(data.user);
        setCurrentSchool(data.school);
        localStorage.setItem("sg_token", data.token);
        localStorage.setItem("sg_user", JSON.stringify(data.user));
        localStorage.setItem("sg_school", JSON.stringify(data.school));
        
        // Clear inputs
        setRegSchoolName("");
        setRegAdminEmail("");
        setRegFirstName("");
        setRegLastName("");
        setRegPhone("");
        
        setRegSuccess(true);
        setCurrentTab("dashboard");
      } else {
        const err = await res.json();
        alert(err.error || "Erreur d'inscription.");
      }
    } catch (e) {
      alert("Erreur de communication avec le serveur.");
    }
  };

  const handleLogout = () => {
    setToken(null);
    setCurrentUser(null);
    setCurrentSchool(null);
    localStorage.removeItem("sg_token");
    localStorage.removeItem("sg_user");
    localStorage.removeItem("sg_school");
    setCurrentTab("dashboard");
  };

  // FETCH HELPER ACTIONS
  const fetchSchools = async () => {
    if (!token) return;
    const res = await fetch("/api/schools", { headers: { "Authorization": token } });
    if (res.ok) {
      const data = await res.json();
      if (currentUser?.role === "super_admin") {
        setAllSchools(data);
      }
      setSchools(data);
    }
  };

  const fetchAcademicData = async () => {
    if (!token) return;
    const headers = { "Authorization": token };
    
    const [resAy, resSem, resLvl, resCls, resSub] = await Promise.all([
      fetch("/api/academic-years", { headers }),
      fetch("/api/semesters", { headers }),
      fetch("/api/levels", { headers }),
      fetch("/api/classes", { headers }),
      fetch("/api/subjects", { headers })
    ]);

    if (resAy.ok) setAcademicYears(await resAy.json());
    if (resSem.ok) {
      const semData = await resSem.json();
      setSemesters(semData);
      const activeSem = semData.find((s: Semester) => s.isActive);
      if (activeSem) setSelectedSemesterId(activeSem.id);
    }
    if (resLvl.ok) setLevels(await resLvl.json());
    if (resCls.ok) {
      const clsData = await resCls.json();
      setClasses(clsData);
      if (clsData.length > 0) setSelectedClassId(clsData[0].id);
    }
    if (resSub.ok) {
      const subData = await resSub.json();
      setSubjects(subData);
      if (subData.length > 0) setSelectedSubjectId(subData[0].id);
    }
  };

  const fetchPeopleData = async () => {
    if (!token) return;
    const headers = { "Authorization": token };
    
    const [resStd, resTch] = await Promise.all([
      fetch("/api/students", { headers }),
      fetch("/api/teachers", { headers })
    ]);

    if (resStd.ok) {
      const stdData = await resStd.json();
      setStudents(stdData);
      if (stdData.length > 0) setSelectedStudentId(stdData[0].id);
    }
    if (resTch.ok) setTeachers(await resTch.json());
  };

  const fetchGradesData = async () => {
    if (!token) return;
    const res = await fetch("/api/grades", { headers: { "Authorization": token } });
    if (res.ok) setGrades(await res.json());
  };

  const fetchReportCardsData = async () => {
    if (!token) return;
    const res = await fetch("/api/report-cards", { headers: { "Authorization": token } });
    if (res.ok) setReportCards(await res.json());
  };

  // ADD ENTITIES HANDLERS
  const submitGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setGradeMessage(null);

    if (!selectedStudentId || !selectedSubjectId || !gradeValue || !selectedSemesterId) {
      setGradeMessage({ type: "error", text: "Veuillez renseigner tous les champs obligatoires." });
      return;
    }

    const note = Number(gradeValue);
    if (isNaN(note) || note < 0 || note > 20) {
      setGradeMessage({ type: "error", text: "La note doit être un nombre valide entre 0 et 20." });
      return;
    }

    try {
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: {
          "Authorization": token || "",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          studentId: selectedStudentId,
          subjectId: selectedSubjectId,
          gradeValue: note,
          type: gradeType,
          termId: selectedSemesterId,
          comment: gradeComment
        })
      });

      if (res.ok) {
        setGradeMessage({ type: "success", text: "Note enregistrée avec succès !" });
        setGradeValue("");
        setGradeComment("");
        fetchGradesData();
      } else {
        const err = await res.json();
        setGradeMessage({ type: "error", text: err.error || "Impossible d'enregistrer la note." });
      }
    } catch (e) {
      setGradeMessage({ type: "error", text: "Erreur réseau." });
    }
  };

  const triggerCalculateEngine = async () => {
    if (!selectedClassId || !selectedSemesterId) {
      alert("Veuillez sélectionner une classe et un trimestre/semestre.");
      return;
    }

    setRecalculating(true);
    setEngineSuccessMsg("");

    setTimeout(async () => {
      try {
        const res = await fetch("/api/grades/calculate", {
          method: "POST",
          headers: {
            "Authorization": token || "",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            classId: selectedClassId,
            termId: selectedSemesterId
          })
        });

        if (res.ok) {
          setEngineSuccessMsg("Moteur automatique complété : Calcul des moyennes, rangs et mentions de bulletins achevé avec succès !");
          fetchReportCardsData();
        } else {
          alert("Erreur de calcul.");
        }
      } catch (e) {
        console.error(e);
      } finally {
        setRecalculating(false);
      }
    }, 1500);
  };

  const saveSchoolProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSuccess(false);

    try {
      const res = await fetch("/api/schools/profile", {
        method: "PUT",
        headers: {
          "Authorization": token || "",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: editSchoolName,
          motto: editSchoolMotto,
          address: editSchoolAddress,
          phone: editSchoolPhone,
          email: editSchoolEmail,
          website: editSchoolWebsite,
          directorSignature: editDirectorSignature
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setCurrentSchool(updated);
        localStorage.setItem("sg_school", JSON.stringify(updated));
        setSettingsSuccess(true);
      } else {
        alert("Erreur d'enregistrement.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // CHARTS / ANALYTICS HELPERS
  const computeDashboardStats = () => {
    const totalStds = students.length;
    const totalTchs = teachers.length;
    const classCount = classes.length;

    // Filter grades of this school
    const schoolSubjectIds = subjects.map(s => s.id);
    const schoolGrades = grades.filter(g => schoolSubjectIds.includes(g.subjectId));
    
    const averageGrade = schoolGrades.length > 0
      ? Math.round((schoolGrades.reduce((sum, g) => sum + g.gradeValue, 0) / schoolGrades.length) * 100) / 100
      : 0;

    const passRate = schoolGrades.length > 0
      ? Math.round((schoolGrades.filter(g => g.gradeValue >= 10).length / schoolGrades.length) * 100)
      : 0;

    return { totalStds, totalTchs, classCount, averageGrade, passRate };
  };

  const getGradesDistributionData = () => {
    const schoolSubjectIds = subjects.map(s => s.id);
    const schoolGrades = grades.filter(g => schoolSubjectIds.includes(g.subjectId));

    const distribution = {
      "0-5": 0,
      "5-10": 0,
      "10-12": 0,
      "12-14": 0,
      "14-16": 0,
      "16-20": 0
    };

    schoolGrades.forEach(g => {
      const v = g.gradeValue;
      if (v < 5) distribution["0-5"]++;
      else if (v < 10) distribution["5-10"]++;
      else if (v < 12) distribution["10-12"]++;
      else if (v < 14) distribution["12-14"]++;
      else if (v < 16) distribution["14-16"]++;
      else distribution["16-20"]++;
    });

    return Object.entries(distribution).map(([range, count]) => ({
      tranche: range,
      "Nombre d'évaluations": count
    }));
  };

  const getSubjectAveragesData = () => {
    return subjects.map(sub => {
      const subGrades = grades.filter(g => g.subjectId === sub.id);
      const avg = subGrades.length > 0
        ? Math.round((subGrades.reduce((sum, g) => sum + g.gradeValue, 0) / subGrades.length) * 100) / 100
        : 0;
      return {
        matiere: sub.name,
        "Moyenne générale": avg,
        coefficient: sub.coefficient
      };
    });
  };

  const stats = computeDashboardStats();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row font-sans text-slate-900 overflow-x-hidden">
      
      {/* LEFT SIDEBAR NAVIGATION (Shown when logged in on desktop) */}
      {token && currentUser && (
        <aside className="w-64 border-r border-slate-200 bg-white hidden md:flex flex-col shrink-0 min-h-screen sticky top-0 print:hidden">
          <div className="p-8 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">SG</div>
              <h1 className="text-xl font-black tracking-tight flex items-center gap-1">
                <span className="font-extrabold tracking-tighter uppercase italic text-indigo-950">StrongGrade</span>
                <span className="text-[9px] uppercase tracking-widest font-extrabold bg-indigo-600 text-white px-2 py-0.5 rounded-full">SaaS</span>
              </h1>
            </div>
            {currentSchool && (
              <p className="text-[10px] text-slate-500 font-medium truncate mt-2">
                🏫 {currentSchool.name}
              </p>
            )}
          </div>
          <nav className="flex-1 p-6 space-y-8 overflow-y-auto">
            <section>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 block">Academic Center</span>
              <ul className="space-y-2">
                <li className="block">
                  <button
                    onClick={() => setCurrentTab("dashboard")}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                      currentTab === "dashboard" ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500 hover:text-indigo-600"
                    }`}
                  >
                    Tableau de bord
                  </button>
                </li>
                {currentUser?.role !== "student" && (
                  <>
                    <li className="block">
                      <button
                        onClick={() => setCurrentTab("academics")}
                        className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                          currentTab === "academics" ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500 hover:text-indigo-600"
                        }`}
                      >
                        Cursus & Cœffs
                      </button>
                    </li>
                    <li className="block">
                      <button
                        onClick={() => setCurrentTab("students")}
                        className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                          currentTab === "students" ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500 hover:text-indigo-600"
                        }`}
                      >
                        Élèves & Enseignants
                      </button>
                    </li>
                    <li className="block">
                      <button
                        onClick={() => setCurrentTab("grades")}
                        className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                          currentTab === "grades" ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500 hover:text-indigo-600"
                        }`}
                      >
                        Saisie de Notes
                      </button>
                    </li>
                  </>
                )}
                <li className="block">
                  <button
                    onClick={() => setCurrentTab("bulletins")}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                      currentTab === "bulletins" ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500 hover:text-indigo-600"
                    }`}
                  >
                    Bulletins Officiels
                  </button>
                </li>
              </ul>
            </section>

            <section>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 block">Administration</span>
              <ul className="space-y-2">
                <li className="block">
                  <button
                    onClick={() => setCurrentTab("verify")}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                      currentTab === "verify" ? "text-emerald-600 bg-emerald-50/50" : "text-emerald-500 hover:text-emerald-600"
                    }`}
                  >
                    Vérifier un Bulletin 🔒
                  </button>
                </li>
                {currentUser?.role === "school_admin" && (
                  <li className="block">
                    <button
                      onClick={() => setCurrentTab("billing")}
                      className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                        currentTab === "billing" ? "text-pink-600 bg-pink-50/50" : "text-pink-500 hover:text-pink-600"
                      }`}
                    >
                      Abonnement SaaS
                    </button>
                  </li>
                )}
                {(currentUser?.role === "super_admin" || currentUser?.role === "school_admin") && (
                  <li className="block">
                    <button
                      onClick={() => setCurrentTab("monitor")}
                      className={`w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors font-bold cursor-pointer ${
                        currentTab === "monitor" ? "text-cyan-600 bg-cyan-50/50" : "text-cyan-500 hover:text-cyan-600"
                      }`}
                    >
                      Moniteur SLA ⚙️
                    </button>
                  </li>
                )}
              </ul>
            </section>
          </nav>
          <div className="p-6 border-t border-slate-100 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-lg border border-slate-200 shadow-inner select-none shrink-0">
                {currentUser?.photo || "👤"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">{currentUser?.firstName} {currentUser?.lastName}</p>
                <p className="text-[10px] text-slate-400 truncate capitalize">{currentUser?.role.replace('_', ' ')}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition cursor-pointer shrink-0"
                title="Se déconnecter"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* RIGHT CONTAINER / MAIN SCROLLABLE SECTION */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* PUBLIC HEADER BAR (Shown only when NOT logged in) */}
        {!token && (
          <header className="bg-slate-900 text-white border-b border-slate-800 shrink-0 sticky top-0 z-40 print:hidden shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-tr from-indigo-600 to-pink-500 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5 bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
                    StrongGrade
                    <span className="text-[9px] uppercase tracking-widest font-extrabold bg-indigo-600 text-white px-2 py-0.5 rounded-full">SaaS</span>
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3 font-sans text-xs">
                <button
                  onClick={() => setCurrentTab("verify")}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 bg-slate-800 border border-slate-700 px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1"
                >
                  Vérifier un Bulletin 🔒
                </button>
                <button
                  onClick={() => {
                    setCurrentTab("dashboard");
                    setRegSuccess(false);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl transition shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  Se Connecter
                </button>
              </div>
            </div>
          </header>
        )}

        {/* LOGGED IN MOBILE HEADER BAR */}
        {token && currentUser && (
          <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40 print:hidden shrink-0 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">SG</div>
              <h1 className="text-lg font-extrabold tracking-tighter uppercase italic text-indigo-900">StrongGrade</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-sm select-none">
                {currentUser?.photo || "👤"}
              </div>
              <button onClick={handleLogout} className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800" title="Se déconnecter">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </header>
        )}

        {/* LOGGED IN MOBILE TABS BAR */}
        {token && currentUser && (
          <div className="md:hidden bg-white border-b border-slate-200 text-xs px-4 py-2.5 overflow-x-auto flex gap-4 sticky top-14 z-30 print:hidden font-sans shadow-sm shrink-0">
             <button onClick={() => setCurrentTab("dashboard")} className={`shrink-0 font-bold transition-colors ${currentTab === "dashboard" ? "text-indigo-600" : "text-slate-500"}`}>Tableau de bord</button>
             {currentUser?.role !== "student" && (
               <>
                 <button onClick={() => setCurrentTab("academics")} className={`shrink-0 font-bold transition-colors ${currentTab === "academics" ? "text-indigo-600" : "text-slate-500"}`}>Cursus</button>
                 <button onClick={() => setCurrentTab("students")} className={`shrink-0 font-bold transition-colors ${currentTab === "students" ? "text-indigo-600" : "text-slate-500"}`}>Élèves & Profs</button>
                 <button onClick={() => setCurrentTab("grades")} className={`shrink-0 font-bold transition-colors ${currentTab === "grades" ? "text-indigo-600" : "text-slate-500"}`}>Saisie Notes</button>
               </>
             )}
             <button onClick={() => setCurrentTab("bulletins")} className={`shrink-0 font-bold transition-colors ${currentTab === "bulletins" ? "text-indigo-600" : "text-slate-500"}`}>Bulletins</button>
             <button onClick={() => setCurrentTab("verify")} className={`shrink-0 font-bold transition-colors ${currentTab === "verify" ? "text-emerald-600" : "text-slate-500"}`}>Vérification</button>
             {currentUser?.role === "school_admin" && <button onClick={() => setCurrentTab("billing")} className={`shrink-0 font-bold transition-colors ${currentTab === "billing" ? "text-pink-600" : "text-slate-500"}`}>Abonnement</button>}
             {(currentUser?.role === "super_admin" || currentUser?.role === "school_admin") && <button onClick={() => setCurrentTab("monitor")} className={`shrink-0 font-bold transition-colors ${currentTab === "monitor" ? "text-cyan-600" : "text-slate-500"}`}>Moniteur</button>}
          </div>
        )}

        {/* DESKTOP HEADER BAR (Shown when logged in) */}
        {token && currentUser && (
          <header className="h-20 bg-white border-b border-slate-200 px-8 hidden md:flex items-center justify-between shrink-0 print:hidden">
            <div>
              <h2 className="text-sm font-medium text-slate-500 italic">
                {currentSchool ? `Année Académique 2024-2025 • Premier Semestre • ${currentSchool.name}` : "Portail de Supervision SaaS • StrongGrade"}
              </h2>
            </div>
            <div className="flex gap-4">
              {currentTab === "dashboard" && currentUser?.role !== "student" && (
                <>
                  <button
                    onClick={() => setCurrentTab("academics")}
                    className="px-4 py-2 border border-slate-200 bg-white text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-50 transition cursor-pointer shadow-sm"
                  >
                    Gestion Cursus
                  </button>
                  <button
                    onClick={() => setCurrentTab("grades")}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 cursor-pointer"
                  >
                    Nouvelle Note Saisie
                  </button>
                </>
              )}
            </div>
          </header>
        )}

        {/* PRIMARY VIEW WRAPPER */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 print:p-0 bg-[#F8FAFC]">
        
        {/* VIEW 1: AUTHENTICATION AND LANDING (When not logged in) */}
        {!token && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-10 md:py-16">
            
            {/* Left Column: Premium Value Proposition */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border border-indigo-100 inline-block">
                SaaS Multi-Établissement Scolaire de Référence
              </span>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-indigo-950 leading-none tracking-tighter">
                La gestion des notes <br />
                <span className="font-serif italic text-indigo-600 font-normal">réinventée pour de bon</span>.
              </h2>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium">
                StrongGrade est un progiciel de gestion d'éducation moderne. Il permet d'administrer les cursus, 
                les enseignants et les coefficients, de calculer automatiquement les moyennes de classe avec un 
                classement dynamique, et de générer des bulletins de notes PDF de qualité professionnelle 
                sécurisés par QR-Lock cryptographique.
              </p>

              {/* 3 bullet feature matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-left">
                <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
                  <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl w-fit mb-4"><Users className="h-5 w-5" /></div>
                  <h4 className="font-bold text-slate-900 text-sm">Multi-Tenant</h4>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">Espace hautement sécurisé pour chaque établissement.</p>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
                  <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl w-fit mb-4"><Award className="h-5 w-5" /></div>
                  <h4 className="font-bold text-slate-900 text-sm">Calculateur Auto</h4>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">Moyennes pondérées, classements & mentions instantanés.</p>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
                  <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl w-fit mb-4"><ShieldCheck className="h-5 w-5" /></div>
                  <h4 className="font-bold text-slate-900 text-sm">Sécurité QR Code</h4>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">Vérification de l'authenticité des bulletins émis.</p>
                </div>
              </div>

              {/* Public verification CTA */}
              <div className="pt-4 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <p className="text-xs text-slate-400 font-medium">Un bulletin en main à vérifier ? </p>
                <button
                  onClick={() => setCurrentTab("verify")}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  Accéder au portail de vérification publique 🔒
                </button>
              </div>
            </div>

            {/* Right Column: Portal Forms */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              
              {/* Demo accounts picker helper */}
              <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl text-xs text-indigo-950 space-y-2">
                <p className="font-bold text-indigo-900 flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 shrink-0" />
                  Accès d'évaluation rapide (Un clic pour tester) :
                </p>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <button 
                    onClick={() => handleDemoLogin("school_admin", "admin@excellence-libreville.ga")}
                    className="bg-white hover:bg-indigo-50 hover:border-indigo-300 p-2.5 rounded-xl border border-indigo-100 text-left cursor-pointer font-bold transition truncate"
                  >
                    🏢 Admin Lycée Libreville
                  </button>
                  <button 
                    onClick={() => handleDemoLogin("teacher", "m.ndong@excellence-libreville.ga")}
                    className="bg-white hover:bg-indigo-50 hover:border-indigo-300 p-2.5 rounded-xl border border-indigo-100 text-left cursor-pointer font-bold transition truncate"
                  >
                    👨‍🏫 Prof Christian (Libreville)
                  </button>
                  <button 
                    onClick={() => handleDemoLogin("student", "rebecca.leko@excellence-libreville.ga")}
                    className="bg-white hover:bg-indigo-50 hover:border-indigo-300 p-2.5 rounded-xl border border-indigo-100 text-left cursor-pointer font-bold transition truncate"
                  >
                    👧 Élève Rebecca (Libreville)
                  </button>
                  <button 
                    onClick={() => handleDemoLogin("super_admin", "admin@stronggrade.com")}
                    className="bg-white hover:bg-rose-50 hover:border-rose-300 p-2.5 rounded-xl border border-indigo-100 text-left cursor-pointer font-bold transition truncate text-rose-700"
                  >
                    ⚙️ SuperAdmin du SaaS
                  </button>
                </div>
              </div>

              {/* Login/Register Tabs */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setRegSuccess(false)}
                  className={`w-full py-2.5 rounded-lg text-xs font-bold text-center cursor-pointer ${
                    !regSuccess ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
                  }`}
                >
                  Se Connecter
                </button>
                <button
                  onClick={() => setRegSuccess(true)}
                  className={`w-full py-2.5 rounded-lg text-xs font-bold text-center cursor-pointer ${
                    regSuccess ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
                  }`}
                >
                  Inscrire mon Établissement
                </button>
              </div>

              {/* Tab 1: Connection Form */}
              {!regSuccess ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Adresse Email</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="ex: admin@excellence-libreville.ga"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Mot de Passe</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="ex: admin (ou password de démo)"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  {loginError && (
                    <div className="text-xs text-rose-600 bg-rose-50 border border-rose-100 p-2.5 rounded-xl flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <button
                    onClick={() => submitLogin()}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                  >
                    <span>Entrer dans l'espace établissement</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                /* Tab 2: School SaaS Registration Form */
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nom de l'Établissement</label>
                    <input
                      type="text"
                      value={regSchoolName}
                      onChange={(e) => setRegSchoolName(e.target.value)}
                      placeholder="ex: Collège Blaise Pascal"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Prénom Admin</label>
                      <input
                        type="text"
                        value={regFirstName}
                        onChange={(e) => setRegFirstName(e.target.value)}
                        placeholder="Jean"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nom Admin</label>
                      <input
                        type="text"
                        value={regLastName}
                        onChange={(e) => setRegLastName(e.target.value)}
                        placeholder="Dupont"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Email de l'Administrateur</label>
                    <input
                      type="email"
                      value={regAdminEmail}
                      onChange={(e) => setRegAdminEmail(e.target.value)}
                      placeholder="ex: j.dupont@pascal.edu"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Téléphone</label>
                      <input
                        type="text"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+241 07 11 22"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Offre SaaS</label>
                      <select
                        value={regPlan}
                        onChange={(e: any) => setRegPlan(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                      >
                        <option value="free">Gratuit (Limité)</option>
                        <option value="standard">Standard (49€/m)</option>
                        <option value="premium">Premium (99€/m)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    <span>Enregistrer & Ouvrir l'espace</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* LOGGED IN VIEWS */}
        {token && currentUser && (
          <div className="space-y-8 print:space-y-0">
            
            {/* VIEW 2.1: DASHBOARD TAB */}
            {currentTab === "dashboard" && (
              <div className="space-y-8">
                
                {/* Greeting Jumbotron Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-xl relative overflow-hidden">
                  <div className="space-y-2 relative z-10">
                    <span className="bg-indigo-500 text-white text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-indigo-400">
                      Multi-Tenant Actif : {currentSchool?.name || "SaaS Central"}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      Bonjour, {currentUser.firstName} !
                    </h2>
                    <p className="text-gray-300 text-xs sm:text-sm max-w-xl">
                      Espace de pilotage StrongGrade. {currentSchool ? "Administrez votre établissement scolaire, saisissez vos évaluations et exportez vos relevés certifiés en quelques clics." : "Portail de supervision pour le Super Administrateur SaaS."}
                    </p>
                  </div>
                  <div className="flex gap-2.5 shrink-0 relative z-10 font-sans">
                    {currentUser.role === "school_admin" && (
                      <button
                        onClick={() => setCurrentTab("academics")}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition shadow cursor-pointer"
                      >
                        Paramètres Cursus
                      </button>
                    )}
                    {currentUser.role !== "student" && (
                      <button
                        onClick={() => setCurrentTab("grades")}
                        className="bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs py-2.5 px-4 rounded-xl transition shadow cursor-pointer"
                      >
                        Saisie des notes
                      </button>
                    )}
                  </div>

                  {/* Aesthetic grid overlay */}
                  <div className="absolute inset-0 opacity-10 flex flex-wrap pointer-events-none select-none">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <div key={i} className="w-1/4 h-1/2 border border-slate-700"></div>
                    ))}
                  </div>
                </div>

                {/* Dashboard key KPI cards */}
                {currentSchool && (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                      <p className="text-[10px] sm:text-xs font-bold uppercase text-gray-400 tracking-wider">Élèves Inscrits</p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{stats.totalStds}</h3>
                      <p className="text-[10px] text-emerald-600 font-semibold mt-2">● Enregistrements conformes</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                      <p className="text-[10px] sm:text-xs font-bold uppercase text-gray-400 tracking-wider font-sans">Corps Enseignant</p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{stats.totalTchs}</h3>
                      <p className="text-[10px] text-indigo-600 mt-2 font-sans font-medium">Affectations matières</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                      <p className="text-[10px] sm:text-xs font-bold uppercase text-gray-400 tracking-wider font-sans">Moyenne Générale</p>
                      <h3 className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">{stats.averageGrade.toFixed(2)} /20</h3>
                      <p className="text-[10px] text-slate-500 mt-2">Moyenne globale des notes</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                      <p className="text-[10px] sm:text-xs font-bold uppercase text-gray-400 tracking-wider font-sans">Taux de Réussite</p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{stats.passRate}%</h3>
                      <p className="text-[10px] text-emerald-600 font-semibold mt-2">Notes ≥ 10/20</p>
                    </div>
                  </div>
                )}

                {/* Main Graphics Split row */}
                {currentSchool && grades.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Recharts Bar graph */}
                    <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Répartition Globale des Notes</h4>
                        <p className="text-xs text-gray-500">Distribution par tranches d'évaluation académique (sur 20).</p>
                      </div>
                      <div className="h-[250px] w-full font-sans text-xs">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getGradesDistributionData()}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tranche" />
                            <YAxis />
                            <Tooltip cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
                            <Bar dataKey="Nombre d'évaluations" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Recharts Area graph (Subject comparisons) */}
                    <div className="lg:col-span-4 bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Moyennes par Matière</h4>
                        <p className="text-xs text-gray-500">Moyennes de l'établissement par discipline.</p>
                      </div>
                      <div className="h-[250px] w-full font-sans text-xs">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getSubjectAveragesData()} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" domain={[0, 20]} />
                            <YAxis dataKey="matiere" type="category" width={80} />
                            <Tooltip />
                            <Bar dataKey="Moyenne générale" fill="#ec4899" radius={[0, 4, 4, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                )}

                {/* Profile settings block if SchoolAdmin */}
                {currentUser.role === "school_admin" && currentSchool && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2 mb-4">
                      <Settings className="h-5 w-5 text-indigo-600" />
                      Personnalisation de l'Identité Visuelle
                    </h3>
                    <form onSubmit={saveSchoolProfile} className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Nom de l'Établissement</label>
                          <input
                            type="text"
                            value={editSchoolName}
                            onChange={(e) => setEditSchoolName(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Devise ou Slogan</label>
                          <input
                            type="text"
                            value={editSchoolMotto}
                            onChange={(e) => setEditSchoolMotto(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Adresse Complète</label>
                          <input
                            type="text"
                            value={editSchoolAddress}
                            onChange={(e) => setEditSchoolAddress(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Téléphone</label>
                          <input
                            type="text"
                            value={editSchoolPhone}
                            onChange={(e) => setEditSchoolPhone(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Email Officiel</label>
                          <input
                            type="text"
                            value={editSchoolEmail}
                            onChange={(e) => setEditSchoolEmail(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Site Web</label>
                          <input
                            type="text"
                            value={editSchoolWebsite}
                            onChange={(e) => setEditSchoolWebsite(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-500">Signature du Directeur</label>
                          <input
                            type="text"
                            value={editDirectorSignature}
                            onChange={(e) => setEditDirectorSignature(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        {settingsSuccess && (
                          <span className="text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg">
                            <CheckCircle2 className="h-4 w-4" /> Profil sauvegardé avec succès
                          </span>
                        )}
                        <button
                          type="submit"
                          className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-5 rounded-xl cursor-pointer transition shadow"
                        >
                          Enregistrer les Modifications
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* VIEW 2.2: ACADEMICS SETUP TAB */}
            {currentTab === "academics" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight">Cursus Académique & Coefficients</h2>
                    <p className="text-sm text-gray-500">Configurez les niveaux, classes, matières et coefficients de votre établissement.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left block: Levels list and adding items */}
                  <div className="lg:col-span-4 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-6 text-xs">
                    <div>
                      <h4 className="font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-indigo-600" /> Années & Trimestres
                      </h4>
                      <div className="space-y-2">
                        {academicYears.map(ay => (
                          <div key={ay.id} className="p-2.5 rounded-lg border border-slate-100 flex justify-between items-center bg-slate-50">
                            <span className="font-bold">{ay.name}</span>
                            <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.5 rounded-full font-bold">Actif</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                      <h4 className="font-bold text-slate-900 mb-2.5">Trimestres / Semestres</h4>
                      <div className="space-y-1.5">
                        {semesters.map(sem => (
                          <div key={sem.id} className="p-2.5 rounded-lg border border-slate-100 flex justify-between items-center">
                            <span className="font-medium text-slate-700">{sem.name}</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              sem.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-400'
                            }`}>
                              {sem.isActive ? 'Session Active' : 'Fermé'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                      <h4 className="font-bold text-slate-900 mb-2.5">Classes & Sections</h4>
                      <div className="space-y-1.5">
                        {classes.map(cls => (
                          <div key={cls.id} className="p-2 rounded-lg border border-slate-100 flex justify-between bg-slate-50/50">
                            <span className="font-bold">{cls.name}</span>
                            <span className="text-gray-500">Terminale</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right block: Subjects and coefficients details */}
                  <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900 text-base">Matières & Poids Éducatifs</h3>
                    <p className="text-xs text-gray-500">Les coefficients pondèrent les moyennes lors du calcul général d'un élève.</p>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-gray-200 text-slate-500 font-semibold uppercase">
                            <th className="py-2.5 px-3">Discipline</th>
                            <th className="py-2.5 px-3 text-center">Coefficient (Poids)</th>
                            {currentSchool?.id === "sch-poly" && <th className="py-2.5 px-3 text-center">Crédits ECTS</th>}
                            <th className="py-2.5 px-3">Professeur Responsable</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {subjects.map((sub, i) => {
                            const tchUser = teachers.find(t => t.id === sub.teacherId);
                            const tchName = tchUser ? `${tchUser.firstName} ${tchUser.lastName}` : "Non affecté";
                            return (
                              <tr key={i} className="hover:bg-slate-50/50 transition">
                                <td className="py-3 px-3 font-bold text-slate-800">{sub.name}</td>
                                <td className="py-3 px-3 text-center font-bold text-slate-900">{sub.coefficient}</td>
                                {currentSchool?.id === "sch-poly" && <td className="py-3 px-3 text-center text-slate-700">{sub.credits || "-"}</td>}
                                <td className="py-3 px-3 text-gray-600 font-medium">{tchName}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* VIEW 2.3: STUDENTS AND TEACHERS MANAGEMENT */}
            {currentTab === "students" && (
              <div className="space-y-6">
                
                {/* Embed Excel Import Simulation panel */}
                <ImportExcelSimulation 
                  token={token} 
                  onImportSuccess={() => {
                    fetchPeopleData();
                    fetchGradesData();
                  }} 
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Students Directory */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                        <Users className="h-5 w-5 text-indigo-600" />
                        Registre des Élèves
                      </h3>
                      <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-full text-slate-700 font-bold">
                        {students.length} inscrits
                      </span>
                    </div>

                    <div className="overflow-x-auto text-xs sm:text-sm">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-gray-200 text-slate-400 font-semibold">
                            <th className="py-2 px-3">Photo</th>
                            <th className="py-2 px-3">Matricule</th>
                            <th className="py-2 px-3">Nom & Prénom</th>
                            <th className="py-2 px-3">Classe</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {students.map((std, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition">
                              <td className="py-2.5 px-3 text-base select-none">{std.photo || "👦"}</td>
                              <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{std.registrationNumber}</td>
                              <td className="py-2.5 px-3 font-semibold text-slate-700">{std.firstName} {std.lastName}</td>
                              <td className="py-2.5 px-3"><span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[11px] font-bold">{std.className}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Teachers Directory */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <Users2 className="h-5 w-5 text-pink-600" />
                      Registre des Enseignants
                    </h3>

                    <div className="overflow-x-auto text-xs sm:text-sm">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-gray-200 text-slate-400 font-semibold">
                            <th className="py-2 px-3">Nom & Prénom</th>
                            <th className="py-2 px-3">Diplôme / Titre</th>
                            <th className="py-2 px-3">Contact</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {teachers.map((tch, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition">
                              <td className="py-3 px-3 font-bold text-slate-700">{tch.firstName} {tch.lastName}</td>
                              <td className="py-3 px-3 text-slate-600 italic">{tch.degree}</td>
                              <td className="py-3 px-3 text-xs text-gray-500 font-medium">{tch.email || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 2.4: GRADES ENTRY PANEL */}
            {currentTab === "grades" && (
              <div className="space-y-6">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left block: Grade entry form */}
                  <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                        <Plus className="h-5 w-5 text-indigo-600" />
                        Attribuer une Note Individuelle
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">Saisie manuelle directe pour le bulletin en cours.</p>
                    </div>

                    <form onSubmit={submitGrade} className="space-y-4 text-xs font-sans">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-500 uppercase tracking-wider">Sélectionner l'Élève</label>
                        <select
                          value={selectedStudentId}
                          onChange={(e) => setSelectedStudentId(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                        >
                          {students.map(std => (
                            <option key={std.id} value={std.id}>
                              {std.firstName} {std.lastName} ({std.registrationNumber}) - {std.className}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="font-bold text-slate-500 uppercase tracking-wider">Matière</label>
                          <select
                            value={selectedSubjectId}
                            onChange={(e) => setSelectedSubjectId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          >
                            {subjects.map(sub => (
                              <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-bold text-slate-500 uppercase tracking-wider">Session Trimestre</label>
                          <select
                            value={selectedSemesterId}
                            onChange={(e) => setSelectedSemesterId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          >
                            {semesters.map(sem => (
                              <option key={sem.id} value={sem.id}>{sem.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="font-bold text-slate-500 uppercase tracking-wider">Note (Sur 20)</label>
                          <input
                            type="text"
                            value={gradeValue}
                            onChange={(e) => setGradeValue(e.target.value)}
                            placeholder="ex: 15.5"
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none font-bold text-indigo-700"
                            required
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-bold text-slate-500 uppercase tracking-wider">Type d'Évaluation</label>
                          <select
                            value={gradeType}
                            onChange={(e: any) => setGradeType(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                          >
                            <option value="devoir">Devoir Continu</option>
                            <option value="controle">Contrôle</option>
                            <option value="examen">Examen de Session</option>
                            <option value="tp">Travaux Pratiques (TP)</option>
                            <option value="projet">Projet de groupe</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-500 uppercase tracking-wider">Appréciation de Note (Facultatif)</label>
                        <input
                          type="text"
                          value={gradeComment}
                          onChange={(e) => setGradeComment(e.target.value)}
                          placeholder="ex: Très bon raisonnement mathématique."
                          className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none"
                        />
                      </div>

                      {gradeMessage && (
                        <div className={`p-3 rounded-lg text-xs ${
                          gradeMessage.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
                        }`}>
                          {gradeMessage.text}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-xl transition cursor-pointer shadow"
                      >
                        Enregistrer la note
                      </button>
                    </form>
                  </div>

                  {/* Right block: Grades history registry */}
                  <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900 text-base">Historique des Saisies Scolaires</h3>
                    <p className="text-xs text-gray-500">Dernières évaluations enregistrées.</p>

                    <div className="overflow-y-auto max-h-[350px] text-xs">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-gray-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                            <th className="py-2.5 px-3">Élève</th>
                            <th className="py-2.5 px-3">Matière</th>
                            <th className="py-2.5 px-3 text-center">Note /20</th>
                            <th className="py-2.5 px-3">Type</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {grades.map((g, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition">
                              <td className="py-2.5 px-3 font-bold text-slate-700">{g.studentName}</td>
                              <td className="py-2.5 px-3 text-gray-600 font-medium">{g.subjectName}</td>
                              <td className="py-2.5 px-3 text-center font-bold text-indigo-700 bg-indigo-50/30 text-xs sm:text-sm">{g.gradeValue}/20</td>
                              <td className="py-2.5 px-3"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] uppercase font-bold">{g.type}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* VIEW 2.5: REPORT CARDS (BULLETINS) GENERATOR */}
            {currentTab === "bulletins" && (
              <div className="space-y-6">
                
                {/* PDF overlay when a report card is selected */}
                {viewingReportCard && (
                  <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto p-4 sm:p-8 animate-fade-in">
                    <div className="relative max-w-4xl mx-auto my-6">
                      <ReportCardPDF 
                        card={viewingReportCard} 
                        school={currentSchool!} 
                        onClose={() => setViewingReportCard(null)} 
                      />
                    </div>
                  </div>
                )}

                {/* Automation trigger bar */}
                {currentUser.role !== "student" && (
                  <div className="bg-gradient-to-tr from-indigo-50 to-indigo-100/50 border border-indigo-200 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-sm">
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-indigo-950 text-base flex items-center gap-2">
                        <Award className="h-5 w-5 text-indigo-600" />
                        Moteur de Calcul et de Classement
                      </h3>
                      <p className="text-xs text-indigo-900">
                        Lancez le calcul automatique des moyennes pondérées par coefficients, le classement des élèves et la création des bulletins sécurisés de la classe.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto text-xs font-sans">
                      <select
                        value={selectedClassId}
                        onChange={(e) => setSelectedClassId(e.target.value)}
                        className="bg-white border border-indigo-200 rounded-xl px-3 py-2 font-bold focus:outline-none"
                      >
                        {classes.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>

                      <button
                        onClick={triggerCalculateEngine}
                        disabled={recalculating}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold py-2 px-5 rounded-xl transition flex items-center gap-2 shadow cursor-pointer"
                      >
                        {recalculating ? (
                          <>
                            <RefreshCw className="animate-spin h-4 w-4" />
                            <span>Calcul des moyennes...</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" />
                            <span>Calculer & Publier</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {engineSuccessMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4 flex items-start gap-3 animate-fade-in text-xs font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{engineSuccessMsg}</span>
                  </div>
                )}

                {/* Bulletins directory */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Relevés de Bulletins Disponibles</h3>
                      <p className="text-xs text-gray-500">Sélectionnez un élève pour visualiser son bulletin officiel cryptographiquement scellé.</p>
                    </div>
                    {currentUser.role === "student" && (
                      <span className="bg-pink-50 text-pink-700 px-3 py-1 rounded-full text-xs font-bold border border-pink-200">
                        Votre bulletin d'évaluation
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {reportCards.length === 0 ? (
                      <div className="col-span-full text-center py-12 space-y-2">
                        <AlertCircle className="h-8 w-8 text-slate-300 mx-auto" />
                        <p className="text-sm font-semibold text-gray-500">Aucun bulletin disponible.</p>
                        {currentUser.role !== "student" && (
                          <p className="text-xs text-gray-400">Sélectionnez une classe ci-dessus puis cliquez sur « Calculer & Publier ».</p>
                        )}
                      </div>
                    ) : (
                      reportCards.map((rc) => (
                        <div
                          key={rc.id}
                          className="border border-gray-200 hover:border-indigo-300 rounded-2xl p-4 bg-slate-50/50 hover:bg-white transition cursor-pointer flex flex-col justify-between shadow-sm relative overflow-hidden group"
                          onClick={() => setViewingReportCard(rc)}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] font-mono font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded">
                                {rc.uniqueCode}
                              </span>
                              <span className="text-xs font-bold text-emerald-700">
                                {rc.generalAverage.toFixed(2)}/20
                              </span>
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition truncate">{rc.studentName}</h4>
                              <p className="text-[11px] text-gray-500 mt-0.5">Matricule: {rc.studentReg}</p>
                              <p className="text-[11px] text-gray-500 mt-0.5">Classe: <span className="font-semibold">{rc.className}</span></p>
                            </div>
                          </div>

                          <div className="border-t border-gray-100 pt-3 mt-4 flex justify-between items-center text-[11px] text-gray-500 font-sans">
                            <span>Rang: <span className="font-bold text-slate-800">{rc.rank}e</span> / {rc.totalStudents}</span>
                            <span className="text-indigo-600 font-bold group-hover:translate-x-1 transition flex items-center gap-0.5 cursor-pointer">
                              Ouvrir le Bulletin
                              <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>

                          {/* Decorative seal shadow inside the card */}
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:scale-110 transition duration-300">
                            <GraduationCap className="h-16 w-16" />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 2.6: PUBLIC VERIFICATION PORTAL */}
            {currentTab === "verify" && (
              <VerifyCard />
            )}

            {/* VIEW 2.7: BILLING & SAAS SUBCRIPTIONS */}
            {currentTab === "billing" && (
              <SaaSPricing 
                currentSchool={currentSchool} 
                token={token} 
                onPlanUpgraded={(upSchool) => {
                  setCurrentSchool(upSchool);
                  localStorage.setItem("sg_school", JSON.stringify(upSchool));
                  fetchSchools();
                }} 
              />
            )}

            {/* VIEW 2.8: MONITORING & SYSTEM LOGS */}
            {currentTab === "monitor" && (
              <MonitoringDashboard token={token} />
            )}

          </div>
        )}

      </main>

      {/* FOOTER OF SAAS PLATFORM (HIDDEN IN PRINT) */}
      <footer className="bg-white border-t border-gray-200 py-6 sm:py-8 mt-auto print:hidden font-sans text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            <span className="font-bold text-slate-800">StrongGrade © 2026</span>
            <span className="text-gray-300">|</span>
            <span>ERP multi-tenant & Certification de relevés</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-600 transition flex items-center gap-1">Portail de confiance <ExternalLink className="h-3 w-3" /></a>
            <span className="text-gray-300">•</span>
            <a href="#" className="hover:text-slate-600 transition">Politique RGPD</a>
            <span className="text-gray-300">•</span>
            <a href="#" className="hover:text-slate-600 transition">SLA de Service (99.99%)</a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
