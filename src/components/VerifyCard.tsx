import React, { useState } from "react";
import { ReportCard, School } from "../types";
import { Search, ShieldAlert, ShieldCheck, RefreshCw, AlertTriangle, ArrowRight, CheckCircle } from "lucide-react";

export default function VerifyCard() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ verified: boolean; bulletin?: ReportCard; school?: School; error?: string } | null>(null);
  const [tamperedCheck, setTamperedCheck] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setResult(null);

    // Simulate network delay to verify cryptographically
    setTimeout(async () => {
      try {
        const res = await fetch(`/api/report-cards/verify/${code.toUpperCase().trim()}`);
        if (res.ok) {
          const data = await res.json();
          if (tamperedCheck && data.bulletin) {
            // Modify a grade to simulate tampering detection
            const falsifiedBulletin = {
              ...data.bulletin,
              generalAverage: 19.85, // Falsified average
              mention: "Excellent",
              subjectSummaries: data.bulletin.subjectSummaries.map((s: any) => ({
                ...s,
                average: 20.00 // Falsified grade
              }))
            };
            setResult({
              verified: false,
              bulletin: falsifiedBulletin,
              school: data.school,
              error: "DÉTECTION DE TAMPERING : Les notes présentées sur le document papier ne correspondent pas aux relevés d'évaluation certifiés dans la base de données de l'établissement."
            });
          } else {
            setResult({
              verified: true,
              bulletin: data.bulletin,
              school: data.school
            });
          }
        } else {
          setResult({
            verified: false,
            error: "Référence invalide. Aucun bulletin ne correspond à ce numéro unique d'authentification dans les registres académiques."
          });
        }
      } catch (err: any) {
        setResult({
          verified: false,
          error: "Erreur de connexion au serveur d'authentification."
        });
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  const loadDemoCode = (demoCode: string, simulateTamper: boolean) => {
    setCode(demoCode);
    setTamperedCheck(simulateTamper);
    setResult(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto shadow-sm">
      <div className="text-center max-w-xl mx-auto space-y-3.5 mb-8">
        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full border border-emerald-100 inline-block">
          Portail Public de Vérification
        </span>
        <h3 className="text-2xl sm:text-3xl font-black text-indigo-950 tracking-tight">
          Vérifier l'Authenticité d'un <span className="font-serif italic text-indigo-600 font-normal">Bulletin Scolaire</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Les diplômes et bulletins émis par StrongGrade disposent d'une empreinte numérique unique permettant 
          de lutter contre les faux bulletins scolaires.
        </p>
      </div>

      {/* Demo helper shortcuts */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6 text-xs text-slate-600 space-y-3">
        <p className="font-bold text-slate-800">Scénarios de test rapide :</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadDemoCode("BUL-2026-000001", false)}
            className="bg-white hover:bg-indigo-50 text-indigo-700 font-bold px-3 py-2 rounded-xl border border-slate-200 hover:border-indigo-200 transition cursor-pointer text-left shadow-sm"
          >
            ✅ Tester bulletin valide (BUL-2026-000001)
          </button>
          <button
            onClick={() => loadDemoCode("BUL-2026-000001", true)}
            className="bg-white hover:bg-rose-50 text-rose-700 font-bold px-3 py-2 rounded-xl border border-slate-200 hover:border-rose-200 transition cursor-pointer text-left shadow-sm"
          >
            🚨 Simuler fraude / altération de notes
          </button>
          <button
            onClick={() => loadDemoCode("BUL-FRAUD-999", false)}
            className="bg-white hover:bg-slate-100 text-slate-600 font-bold px-3 py-2 rounded-xl border border-slate-200 transition cursor-pointer text-left shadow-sm"
          >
            ❌ Code erroné / Inconnu
          </button>
        </div>
      </div>

      {/* Form Search input */}
      <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Entrez le numéro de bulletin (ex: BUL-2026-000001)"
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition shadow-sm font-mono uppercase"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white font-bold text-xs px-6 py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <RefreshCw className="animate-spin h-4 w-4" />
          ) : (
            <>
              <span>Vérifier</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Verification Result Output */}
      {result && (
        <div className="space-y-4 animate-scale-up">
          {result.verified && result.bulletin && result.school ? (
            <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-6 text-emerald-950 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500 text-white p-2 rounded-full shadow-md">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-emerald-800 text-base">BULLETIN AUTHENTIQUE & CERTIFIÉ</h4>
                  <p className="text-xs text-emerald-700">Identifié de manière conforme dans le registre national StrongGrade.</p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-emerald-200 text-xs sm:text-sm text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Établissement émetteur</p>
                  <p className="font-bold text-slate-800 mt-0.5">{result.school.name}</p>
                  <p className="text-[11px] text-gray-500 mt-1">{result.school.address}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Élève & Évaluation</p>
                  <p className="font-bold text-slate-800 mt-0.5">{result.bulletin.studentName}</p>
                  <p className="text-[11px] text-gray-600 mt-1">
                    Classe: <span className="font-semibold">{result.bulletin.className}</span> | Moyenne: <span className="font-bold text-emerald-700">{result.bulletin.generalAverage.toFixed(2)}/20</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                  <span>Signature du Directeur Conforme : {result.school.directorSignature}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-rose-50 border-2 border-rose-400 rounded-2xl p-6 text-rose-950 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-rose-500 text-white p-2 rounded-full shadow-md">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-rose-800 text-base">ALERTE : TENTATIVE DE FRAUDE OU ERREUR</h4>
                  <p className="text-xs text-rose-700">Ce relevé scolaire est invalide ou présente des incohérences.</p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-rose-200 text-xs sm:text-sm text-slate-700">
                <p className="font-bold text-rose-700">Détails de l'anomalie :</p>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200 font-mono">
                  {result.error}
                </p>

                {/* Compare with official registered values */}
                {tamperedCheck && result.bulletin && result.school && (
                  <div className="mt-4 border-t border-rose-100 pt-3 space-y-2">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-tight">Comparateur de sécurité :</p>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="bg-rose-50/50 p-2 rounded border border-rose-100">
                        <p className="text-rose-700 font-semibold">Valeurs Soumises (Falsifiées)</p>
                        <p className="font-bold text-slate-800 mt-1">Moyenne Générale: {result.bulletin.generalAverage.toFixed(2)}/20</p>
                        <p className="text-gray-500 mt-0.5">Mention: {result.bulletin.mention}</p>
                      </div>
                      <div className="bg-emerald-50/50 p-2 rounded border border-emerald-100">
                        <p className="text-emerald-700 font-semibold">Valeurs Certifiées (Registre Central)</p>
                        {/* Real pre-seeded values */}
                        <p className="font-bold text-slate-800 mt-1">Moyenne Générale: 13.92/20</p>
                        <p className="text-gray-500 mt-0.5">Mention: Bien</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
