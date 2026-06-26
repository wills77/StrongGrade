import React, { useState } from "react";
import { School } from "../types";
import { Check, ShieldCheck, Zap, Sparkles, Building2, CreditCard, ArrowRight, CheckCircle2, Lock, RefreshCw } from "lucide-react";

interface SaaSPricingProps {
  currentSchool: School | null;
  token: string | null;
  onPlanUpgraded: (updatedSchool: School) => void;
}

export default function SaaSPricing({ currentSchool, token, onPlanUpgraded }: SaaSPricingProps) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkoutPlan, setCheckoutPlan] = useState<any | null>(null);
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState("12 / 28");
  const [cardCVC, setCardCVC] = useState("•••");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [invoiceId, setInvoiceId] = useState("");

  const plans = [
    {
      id: "free",
      name: "Gratuit",
      desc: "Idéal pour tester la plateforme ou pour les micro-établissements.",
      priceMonthly: 0,
      priceYearly: 0,
      icon: <Building2 className="h-6 w-6 text-slate-500" />,
      features: [
        "Jusqu'à 50 élèves inscrits",
        "Calcul des moyennes par matière",
        "Saisie manuelle des notes",
        "Bulletins d'évaluation standards",
        "Support par email basique"
      ]
    },
    {
      id: "standard",
      name: "Standard",
      desc: "Parfait pour les collèges et lycées en croissance.",
      priceMonthly: 49,
      priceYearly: 39,
      icon: <Zap className="h-6 w-6 text-indigo-600" />,
      features: [
        "Élèves et enseignants illimités",
        "Importation de relevés via Excel",
        "Saisie des appréciations enseignants",
        "Bulletins avec signatures & cachet",
        "QR Code de vérification publique",
        "Support prioritaire 5j/7"
      ]
    },
    {
      id: "premium",
      name: "Premium",
      desc: "La puissance ultime avec support d'intégration supérieur.",
      priceMonthly: 99,
      priceYearly: 79,
      icon: <Sparkles className="h-6 w-6 text-pink-600 animate-pulse" />,
      features: [
        "Tout le contenu de l'offre Standard",
        "Calcul des crédits (enseignement supérieur)",
        "Double signature (Directeur + Prof principal)",
        "API REST pour intégration ENT",
        "Monitoring des performances d'accès",
        "Support Premium 24h/24 7j/7",
        "Disponibilité SLA garantie de 99.99%"
      ]
    }
  ];

  const handleOpenCheckout = (plan: any) => {
    if (currentSchool?.subscriptionLevel === plan.id) return;
    setCheckoutPlan(plan);
    setPaymentSuccess(false);
  };

  const handleProcessPayment = async () => {
    if (!checkoutPlan) return;
    setLoadingPlan(checkoutPlan.id);
    
    // Simulate payment gateway delay (Stripe intent, verification, charge)
    setTimeout(async () => {
      try {
        const res = await fetch("/api/billing/subscribe", {
          method: "POST",
          headers: {
            "Authorization": token || "",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ plan: checkoutPlan.id })
        });

        if (res.ok) {
          const data = await res.json();
          setInvoiceId(data.invoiceNumber);
          setPaymentSuccess(true);
          onPlanUpgraded(data.school);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPlan(null);
      }
    }, 2000);
  };

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h2 className="text-3xl sm:text-4xl font-black text-indigo-950 tracking-tight">
          Tarifs <span className="font-serif italic text-indigo-600 font-normal">Simples et Transparents</span>
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm font-medium">
          Découvrez la puissance de StrongGrade. Équipez votre école du meilleur outil de gestion des moyennes, 
          génération de bulletins et contrôle d'authenticité.
        </p>

        {/* Toggle Period */}
        <div className="inline-flex items-center gap-3 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 mt-4">
          <button
            onClick={() => setBillingPeriod("monthly")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              billingPeriod === "monthly" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Facturation Mensuelle
          </button>
          <button
            onClick={() => setBillingPeriod("yearly")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              billingPeriod === "yearly" ? "bg-white text-slate-800 shadow-sm" : "text-gray-500 hover:text-slate-800"
            }`}
          >
            Facturation Annuelle <span className="text-[9px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded ml-1 font-bold">-20%</span>
          </button>
        </div>
      </div>

      {/* Plans list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => {
          const isCurrent = currentSchool?.subscriptionLevel === p.id;
          const price = billingPeriod === "monthly" ? p.priceMonthly : p.priceYearly;

          return (
            <div
              key={p.id}
              className={`bg-white border rounded-3xl p-6 sm:p-8 relative flex flex-col justify-between shadow-sm transition ${
                p.id === "standard" ? "border-indigo-600 ring-4 ring-indigo-50" : "border-slate-200 hover:border-slate-300"
              } ${isCurrent ? "bg-[#F8FAFC]" : ""}`}
            >
              {p.id === "standard" && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-bold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full shadow-sm">
                  Recommandé
                </span>
              )}

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">{p.icon}</div>
                  {isCurrent && (
                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Plan Actif
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 min-h-[40px] leading-relaxed">{p.desc}</p>
                </div>

                <div className="flex items-baseline gap-1 pt-2">
                  <span className="text-4xl font-extrabold text-slate-900">{price} €</span>
                  <span className="text-xs text-slate-400 font-medium">/ mois</span>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  {p.features.map((feat, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <button
                  onClick={() => handleOpenCheckout(p)}
                  disabled={isCurrent}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed ${
                    isCurrent
                      ? "bg-slate-50 text-slate-300 border border-slate-200"
                      : p.id === "standard"
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow shadow-indigo-600/10"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {isCurrent ? "Votre abonnement actuel" : `Choisir ${p.name}`}
                  {!isCurrent && <ArrowRight className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Checkout modal simulated */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-gray-100 overflow-hidden animate-scale-up">
            <div className="bg-slate-900 text-white p-6 relative">
              <h4 className="text-lg font-bold">Stripe Secure Checkout</h4>
              <p className="text-xs text-slate-400 mt-1">Établissement: {currentSchool?.name}</p>
              
              <div className="mt-4 bg-slate-800 p-3.5 rounded-xl border border-slate-700 flex justify-between items-center">
                <div>
                  <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Abonnement {checkoutPlan.name}</p>
                  <p className="text-xs text-white">Facturation {billingPeriod === "monthly" ? "mensuelle" : "annuelle"}</p>
                </div>
                <p className="text-xl font-black text-white">
                  {billingPeriod === "monthly" ? checkoutPlan.priceMonthly : checkoutPlan.priceYearly} €
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {!paymentSuccess ? (
                <>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Coordonnées bancaires</label>
                    <div className="border border-gray-200 rounded-xl divide-y divide-gray-200 overflow-hidden bg-slate-50">
                      <div className="flex items-center px-3.5 py-3 gap-2.5">
                        <CreditCard className="h-5 w-5 text-gray-400 shrink-0" />
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full bg-transparent text-sm focus:outline-none text-slate-800"
                        />
                      </div>
                      <div className="grid grid-cols-2">
                        <div className="px-3.5 py-3 border-r border-gray-200">
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full bg-transparent text-xs focus:outline-none text-slate-700"
                          />
                        </div>
                        <div className="px-3.5 py-3 flex items-center justify-between">
                          <input
                            type="password"
                            value={cardCVC}
                            onChange={(e) => setCardCVC(e.target.value)}
                            className="w-full bg-transparent text-xs focus:outline-none text-slate-700"
                          />
                          <Lock className="h-3.5 w-3.5 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleProcessPayment}
                    disabled={loadingPlan !== null}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
                  >
                    {loadingPlan ? (
                      <>
                        <RefreshCw className="animate-spin h-4 w-4" />
                        <span>Validation en cours via 3D Secure...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        <span>Payer et Activer l'Abonnement</span>
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-gray-400 text-center">
                    En cliquant, vous autorisez StrongGrade à débiter votre carte. Vos données sont chiffrées selon la norme PCI-DSS.
                  </p>
                </>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <div className="inline-flex p-3 bg-emerald-50 rounded-full text-emerald-600 border border-emerald-200">
                    <CheckCircle2 className="h-8 w-8 animate-bounce" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-base">Abonnement Activé avec Succès !</h5>
                    <p className="text-xs text-gray-500 mt-1">Votre établissement est maintenant configuré en classe supérieure.</p>
                  </div>
                  
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 space-y-1">
                    <p>Facture : <span className="font-bold text-slate-900">{invoiceId}</span></p>
                    <p>Mode : Stripe Live-Sandbox</p>
                    <p>Montant : {billingPeriod === "monthly" ? checkoutPlan.priceMonthly : checkoutPlan.priceYearly} €</p>
                  </div>

                  <button
                    onClick={() => setCheckoutPlan(null)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer"
                  >
                    Retourner au Tableau de Bord
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
