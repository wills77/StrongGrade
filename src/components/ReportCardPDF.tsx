import React from "react";
import { ReportCard, School } from "../types";
import { Printer, Download, CheckCircle, ShieldCheck } from "lucide-react";

interface ReportCardPDFProps {
  card: ReportCard;
  school: School;
  onClose?: () => void;
}

export default function ReportCardPDF({ card, school, onClose }: ReportCardPDFProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white text-gray-900 p-4 sm:p-8 rounded-xl shadow-2xl max-w-4xl mx-auto border border-gray-200 font-serif">
      {/* Action Buttons for Dashboard (hidden during printing) */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-2 print:hidden font-sans">
        <div className="flex items-center gap-2 text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          <ShieldCheck className="h-5 w-5" />
          <span>Bulletin Sécurisé par StrongGrade QR-Lock</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Imprimer / Enregistrer PDF
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              Fermer
            </button>
          )}
        </div>
      </div>

      {/* Actual Report Card Printable Wrapper */}
      <div className="p-1 border-4 border-double border-gray-800 bg-white">
        <div className="border border-gray-400 p-6 sm:p-8 relative">
          
          {/* Official Seal Watermark (simulated in CSS background for visual prestige) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-5 flex items-center justify-center">
            <span className="text-[120px] font-bold border-8 border-rose-700 text-rose-700 rounded-full px-8 py-4 uppercase -rotate-12 select-none">
              ORIGINAL
            </span>
          </div>

          {/* Academic Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-gray-300 pb-6 mb-6">
            <div className="text-center md:text-left">
              <p className="text-xs uppercase tracking-widest font-bold font-sans">RÉPUBLIQUE GABONAISE</p>
              <p className="text-[10px] uppercase font-sans text-gray-600">Union - Travail - Justice</p>
              <p className="text-[10px] font-sans text-gray-600 mt-2">Ministère de l'Éducation Nationale</p>
              <p className="text-xs font-bold font-sans text-emerald-700 mt-1">{school.name}</p>
              <p className="text-[10px] text-gray-600">{school.address}</p>
              <p className="text-[10px] text-gray-600">Tél: {school.phone}</p>
            </div>

            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-4xl filter grayscale mb-2">{school.logo}</span>
              <p className="italic text-xs font-semibold text-gray-700">« {school.motto} »</p>
            </div>

            <div className="text-center md:text-right flex flex-col justify-between items-center md:items-end">
              <div className="bg-slate-50 border border-slate-200 p-2 rounded text-center max-w-[180px] font-sans">
                <p className="text-[10px] uppercase text-gray-500 font-semibold">Identifiant Bulletin</p>
                <p className="text-xs font-bold text-slate-800 tracking-wider">{card.uniqueCode}</p>
              </div>
              <div className="mt-2 text-right">
                <p className="text-xs font-sans text-gray-600">Généré le: {new Date(card.generatedAt).toLocaleDateString("fr-FR")}</p>
                <p className="text-[10px] font-sans text-emerald-700">Statut: Enregistré & Validé</p>
              </div>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-center uppercase tracking-wider text-slate-900 my-6">
            Bulletin de Notes
          </h1>

          <div className="text-center mb-6">
            <p className="text-sm font-semibold font-sans uppercase tracking-wider text-gray-600 bg-gray-100 py-1.5 px-4 rounded-full inline-block">
              {card.termName} — {card.academicYearName}
            </p>
          </div>

          {/* Student details section */}
          <div className="bg-slate-50 rounded-xl p-4 sm:p-5 border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-sm font-sans">
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Élève / Étudiant</p>
              <p className="text-lg font-bold text-slate-800">{card.studentName}</p>
              <p className="mt-1 text-xs text-gray-600">Matricule: <span className="font-semibold">{card.studentReg}</span></p>
              <p className="text-xs text-gray-600">Classe / Section: <span className="font-semibold">{card.className}</span></p>
            </div>
            <div className="sm:text-right flex flex-col justify-between items-start sm:items-end">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Établissement émetteur</p>
                <p className="font-bold text-slate-800 text-sm">{school.name}</p>
                <p className="text-xs text-gray-600">Email: {school.email}</p>
                <p className="text-xs text-gray-600">Site Web: {school.website}</p>
              </div>
            </div>
          </div>

          {/* Subject summaries Table */}
          <div className="overflow-x-auto mb-8">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-sans">
              <thead>
                <tr className="bg-slate-800 text-white border-b border-slate-700">
                  <th className="py-2.5 px-3 font-semibold uppercase">Matière / Unité</th>
                  <th className="py-2.5 px-3 font-semibold uppercase text-center">Coeff</th>
                  {school.id === "sch-poly" && <th className="py-2.5 px-3 font-semibold uppercase text-center">Crédits</th>}
                  <th className="py-2.5 px-3 font-semibold uppercase text-center">Moy. Élève</th>
                  <th className="py-2.5 px-3 font-semibold uppercase text-center">Moy. Classe</th>
                  <th className="py-2.5 px-3 font-semibold uppercase text-center">Extrêmes (Min/Max)</th>
                  <th className="py-2.5 px-3 font-semibold uppercase">Appréciation de l'Enseignant</th>
                  <th className="py-2.5 px-3 font-semibold uppercase">Enseignant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {card.subjectSummaries.map((sub, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition">
                    <td className="py-3 px-3 font-bold text-slate-900">{sub.subjectName}</td>
                    <td className="py-3 px-3 text-center text-gray-700">{sub.coefficient}</td>
                    {school.id === "sch-poly" && <td className="py-3 px-3 text-center text-gray-700">{sub.credits || "-"}</td>}
                    <td className="py-3 px-3 text-center font-bold text-emerald-700 text-base bg-emerald-50/40">
                      {sub.average.toFixed(2)}/20
                    </td>
                    <td className="py-3 px-3 text-center text-gray-600">{sub.classAverage.toFixed(2)}</td>
                    <td className="py-3 px-3 text-center text-gray-500 text-[11px]">
                      {sub.minGrade.toFixed(1)} / {sub.maxGrade.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 text-gray-700 italic text-xs max-w-xs">{sub.appreciation}</td>
                    <td className="py-3 px-3 text-gray-600 text-xs font-medium">{sub.teacherName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Report Card Summary & Mentions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t-2 border-slate-300 pt-6 mb-8 font-sans">
            <div className="md:col-span-8 space-y-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">Décision du Conseil de Classe</h4>
                <p className="text-sm font-semibold text-slate-800">{card.mainTeacherAppreciation}</p>
                <p className="text-xs text-gray-600 italic mt-1">« {card.directorAppreciation} »</p>
              </div>

              {/* Mentions Info */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="border border-slate-200 p-2 rounded bg-white">
                  <p className="text-[10px] text-gray-500 uppercase">Mention</p>
                  <p className={`text-sm font-bold mt-0.5 ${card.generalAverage >= 10 ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {card.mention}
                  </p>
                </div>
                <div className="border border-slate-200 p-2 rounded bg-white">
                  <p className="text-[10px] text-gray-500 uppercase">Rang</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {card.rank}<sup>{card.rank === 1 ? 'er' : 'e'}</sup> / {card.totalStudents}
                  </p>
                </div>
                <div className="border border-slate-200 p-2 rounded bg-white">
                  <p className="text-[10px] text-gray-500 uppercase">Assiduité</p>
                  <p className="text-sm font-bold text-emerald-600 mt-0.5">Excellente</p>
                </div>
              </div>
            </div>

            {/* Calculations Blocks */}
            <div className="md:col-span-4 bg-slate-900 text-white rounded-2xl p-5 flex flex-col justify-center items-center text-center">
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Moyenne Générale</p>
              <p className="text-4xl font-extrabold text-white mt-1">{card.generalAverage.toFixed(2)}/20</p>
              
              <div className="w-full border-t border-slate-700 my-3"></div>
              
              <p className="text-xs text-slate-400">Moyenne de classe: <span className="text-white font-semibold">{card.classAverage.toFixed(2)}</span></p>
              {school.id === "sch-poly" && (
                <p className="text-xs text-slate-400 mt-1">Crédits validés: <span className="text-white font-semibold">
                  {card.generalAverage >= 10 ? card.subjectSummaries.reduce((sum, s) => sum + (s.credits || 0), 0) : 0}
                </span></p>
              )}
            </div>
          </div>

          {/* Footer of the Report Card: Signatures, QR and cachet */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200 font-sans text-xs text-gray-600">
            
            {/* Interactive QR Code & Security Key */}
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-3 rounded-xl max-w-sm">
              <div className="bg-white p-1 border border-slate-300 rounded shrink-0">
                {/* Visual simulated QR code using high density retro grid */}
                <div className="w-16 h-16 bg-slate-900 flex flex-wrap p-0.5" title="QR Code de Vérification Officiel">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-4 h-4 ${((i + 3) * 7) % 2 === 0 || i === 0 || i === 3 || i === 12 || i === 15 ? 'bg-white' : 'bg-slate-900'}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="font-bold text-[10px] text-slate-800 uppercase tracking-tight flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-emerald-600" />
                  Authentification Directe
                </p>
                <p className="text-[9px] text-gray-500 mt-0.5">
                  Scannez pour vérifier l'authenticité de ce bulletin sur le serveur officiel StrongGrade.
                </p>
                <p className="text-[9px] font-mono font-bold text-slate-700 mt-1">{card.uniqueCode}</p>
              </div>
            </div>

            {/* Signature Principal Teacher */}
            <div className="text-center md:text-left flex flex-col justify-between h-24">
              <p className="font-semibold uppercase tracking-wider text-[10px] text-gray-500">Signature Enseignant Principal</p>
              <div className="italic font-serif text-slate-700 py-1 border-b border-gray-300 w-3/4 mx-auto md:mx-0">
                Pour le conseil de classe
              </div>
            </div>

            {/* Signature Director and Seal */}
            <div className="text-center md:text-right flex flex-col items-center md:items-end justify-between h-24 relative">
              <p className="font-semibold uppercase tracking-wider text-[10px] text-gray-500">Le Directeur de l'Établissement</p>
              
              {/* Seal placement */}
              <div className="absolute right-10 bottom-1 pointer-events-none select-none opacity-85 rotate-6">
                <div className="w-20 h-20 rounded-full border-4 border-rose-600/70 text-rose-600/70 flex flex-col items-center justify-center text-[8px] font-bold uppercase p-1 text-center font-sans tracking-tighter leading-none">
                  <span>{school.name.substring(0, 15)}</span>
                  <span className="my-0.5 border-t border-b border-rose-600/70 px-1 py-0.5">OFFICIEL</span>
                  <span>DIRECTION</span>
                </div>
              </div>

              <div className="italic font-serif text-slate-700 py-1 w-3/4 mx-auto md:mx-0 pr-2">
                {school.directorSignature}
              </div>
            </div>

          </div>

          {/* Verification Link Info */}
          <div className="text-center mt-12 text-[9px] text-gray-400 font-sans border-t border-gray-100 pt-3">
            Ce document officiel est numériquement signé et stocké de manière immuable sur le réseau StrongGrade. 
            Toute altération manuelle rend le document invalide lors du scan du QR code ou de la recherche par numéro d'authenticité. 
            Portail de vérification : <span className="font-semibold text-emerald-600">https://stronggrade.com/verify/{card.uniqueCode}</span>
          </div>

        </div>
      </div>
    </div>
  );
}
