import React, { useState } from "react";
import { Upload, HelpCircle, FileText, CheckCircle2, AlertTriangle, Play } from "lucide-react";

interface ImportExcelSimulationProps {
  token: string | null;
  onImportSuccess: () => void;
}

export default function ImportExcelSimulation({ token, onImportSuccess }: ImportExcelSimulationProps) {
  const [importType, setImportType] = useState<"students" | "grades">("grades");
  const [inputText, setInputText] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const sampleGrades = 
`Matricule,Matière,Note,Type,Session
MAT-2026-GAB001,Mathématiques,18,devoir,Premier Trimestre
MAT-2026-GAB001,Français,15.5,examen,Premier Trimestre
MAT-2026-GAB002,Mathématiques,14,examen,Premier Trimestre
MAT-2026-GAB003,Anglais,16,devoir,Premier Trimestre`;

  const sampleStudents = 
`Prénom,Nom,Email,DateNaissance,Sexe,Classe
David,Mba,david.mba@excellence-libreville.ga,2010-06-15,M,Terminale S1
Amina,Zogo,amina.z@excellence-libreville.ga,2011-02-18,F,Terminale S1
Sylvestre,Kombila,sylvestre.k@excellence-libreville.ga,2009-12-05,M,Terminale S1`;

  const loadSample = () => {
    if (importType === "grades") {
      setInputText(sampleGrades);
    } else {
      setInputText(sampleStudents);
    }
    setError(null);
    setSuccess(null);
  };

  const parseAndImport = async () => {
    setError(null);
    setSuccess(null);
    setLogs(["Initialisation de l'analyseur CSV / ExcelJS..."]);

    if (!inputText.trim()) {
      setError("Le contenu textuel de l'importation est vide.");
      return;
    }

    const lines = inputText.trim().split("\n");
    if (lines.length < 2) {
      setError("Données insuffisantes. L'en-tête et au moins une ligne de données sont requis.");
      return;
    }

    const header = lines[0].split(",").map(h => h.trim().toLowerCase());
    const rows = lines.slice(1);

    setLogs(prev => [...prev, `En-tête détecté: ${header.join(" | ")}`, `Nombre de lignes à traiter: ${rows.length}`]);

    const items: any[] = [];

    try {
      if (importType === "grades") {
        for (const row of rows) {
          const cells = row.split(",").map(c => c.trim());
          if (cells.length < 3) continue;

          // Mapping: Matricule,Matière,Note,Type,Session
          items.push({
            studentReg: cells[0],
            subjectName: cells[1],
            gradeValue: cells[2],
            type: cells[3] || "devoir",
            termName: cells[4] || "Premier Trimestre"
          });
        }

        setLogs(prev => [...prev, "Transmission des données de notes vers le serveur d'intégration multi-tenant..."]);
        
        const res = await fetch("/api/grades/import", {
          method: "POST",
          headers: {
            "Authorization": token || "",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ gradesList: items })
        });

        if (res.ok) {
          const result = await res.json();
          setSuccess(`Importation complétée ! ${result.count} notes ont été intégrées à l'établissement.`);
          setLogs(prev => [...prev, "Calcul de concordance réussi.", "Base de données mise à jour."]);
          onImportSuccess();
        } else {
          const errData = await res.json();
          setError(errData.error || "Échec de l'intégration.");
        }

      } else {
        // Students: Prénom,Nom,Email,DateNaissance,Sexe,Classe
        for (const row of rows) {
          const cells = row.split(",").map(c => c.trim());
          if (cells.length < 4) continue;

          items.push({
            firstName: cells[0],
            lastName: cells[1],
            email: cells[2],
            dateOfBirth: cells[3],
            gender: cells[4] || "M",
            className: cells[5] || "Terminale S1"
          });
        }

        setLogs(prev => [...prev, "Transmission des dossiers élèves vers le serveur académique..."]);

        const res = await fetch("/api/students/import", {
          method: "POST",
          headers: {
            "Authorization": token || "",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ studentsList: items })
        });

        if (res.ok) {
          const result = await res.json();
          setSuccess(`Importation complétée ! ${result.count} élèves ont été créés.`);
          setLogs(prev => [...prev, `Synchronisation de la classe complétée.`, `Comptes d'accès élèves générés.`]);
          onImportSuccess();
        } else {
          const errData = await res.json();
          setError(errData.error || "Échec de l'intégration.");
        }
      }
    } catch (err: any) {
      setError(`Erreur lors du traitement : ${err.message}`);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setInputText(event.target.result as string);
          setLogs(["Fichier Excel/CSV chargé par glisser-déposer."]);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm">
      <div className="flex justify-between items-start flex-wrap gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Upload className="h-5 w-5 text-indigo-600" />
            Importateur de Fichiers Scolaires (Excel / CSV)
          </h2>
          <p className="text-sm text-gray-500">Injectez des bases d'élèves ou des relevés de notes complets en quelques secondes.</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => { setImportType("grades"); setInputText(""); setError(null); setSuccess(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              importType === "grades" ? "bg-white text-slate-800 shadow-sm" : "text-gray-500 hover:text-slate-800"
            }`}
          >
            Import de Notes
          </button>
          <button
            onClick={() => { setImportType("students"); setInputText(""); setError(null); setSuccess(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              importType === "students" ? "bg-white text-slate-800 shadow-sm" : "text-gray-500 hover:text-slate-800"
            }`}
          >
            Import d'Élèves
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Input */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Données CSV ou Texte Excel</label>
            <button
              onClick={loadSample}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer bg-indigo-5 px-2.5 py-1 rounded-lg transition"
            >
              <FileText className="h-3 w-3" />
              Charger un gabarit d'exemple
            </button>
          </div>

          {/* Drag & Drop simulated space */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`relative group border-2 border-dashed rounded-xl transition ${
              dragActive 
                ? "border-indigo-500 bg-indigo-50/50" 
                : "border-gray-300 hover:border-gray-400 bg-slate-50/50"
            }`}
          >
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                importType === "grades"
                  ? "Collez vos lignes de notes ici (Gabarit : Matricule,Matière,Note,Type,Session)"
                  : "Collez vos lignes d'élèves ici (Gabarit : Prénom,Nom,Email,DateNaissance,Sexe,Classe)"
              }
              rows={6}
              className="w-full p-4 text-xs font-mono bg-transparent border-0 focus:ring-0 focus:outline-none text-slate-700 placeholder-gray-400"
            />
            {inputText.length === 0 && (
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center p-4">
                <Upload className="h-8 w-8 text-gray-300 group-hover:text-gray-400 transition mb-2" />
                <p className="text-xs text-gray-400">Glissez-déposez un fichier .csv ou collez vos données Excel ici.</p>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={parseAndImport}
              disabled={!inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-sm cursor-pointer disabled:cursor-not-allowed"
            >
              <Play className="h-4 w-4" />
              Lancer l'intégration
            </button>
          </div>

          {/* Feedback alerts */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
              <div className="text-xs">
                <span className="font-bold">Erreur d'intégration: </span>
                {error}
              </div>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 flex items-start gap-3 animate-fade-in">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
              <div className="text-xs">
                <span className="font-bold">Succès: </span>
                {success}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Instructions & Real-time Console */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 p-4 font-mono text-[11px] h-full flex flex-col justify-between min-h-[250px]">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 font-semibold border-b border-slate-800 pb-2 mb-2">
                <FileText className="h-4 w-4" />
                <span>Console de Validation</span>
              </div>
              <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
                {logs.length === 0 ? (
                  <p className="text-slate-500 italic">En attente de chargement de données...</p>
                ) : (
                  logs.map((l, i) => (
                    <p key={i} className="text-slate-300">
                      <span className="text-slate-500">&gt;</span> {l}
                    </p>
                  ))
                )}
              </div>
            </div>
            <div className="text-[10px] text-slate-500 border-t border-slate-800 pt-2 mt-4">
              Analyseur de flux conformé au standard d'échange StrongGrade XML-CSV.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
