import { useState, FormEvent } from "react";
import { Heart, ShieldCheck, Mail, Send, Award, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../utils/api";

type AmountTier = 10 | 25 | 50 | 100 | "custom";

export default function DonateForm() {
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  const [selectedAmount, setSelectedAmount] = useState<AmountTier>(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [comments, setComments] = useState("");
  
  // Simulated card details values to provide realistic trust structure
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<any | null>(null);

  // Progressive collective target stats
  const [currentGoalProgress, setCurrentGoalProgress] = useState(72); // 72% raised

  const amountTiers: { value: AmountTier; label: string; explanation: string }[] = [
    {
      value: 10,
      label: "$10",
      explanation: "Equips 1 orphan or vulnerable student at Kakuma with a complete backpack uniform, notebooks, pencils, and textbook sets."
    },
    {
      value: 25,
      label: "$25",
      explanation: "Supplies physical group ledger sets, secure saving safes, and business math manuals for fresh women-led VSLA pools."
    },
    {
      value: 50,
      label: "$50",
      explanation: "Seeds self-reliance! Outfits an impoverished household with dual-purpose laying chickens, Starter feed bags, and veterinary guidance."
    },
    {
      value: 100,
      label: "$100",
      explanation: "Directly funds a weekly adult literacy cohort class—paying for local refugee teacher compensation and English literacy booklets."
    }
  ];

  const getActiveAmount = (): number => {
    if (selectedAmount === "custom") {
      const parsed = parseFloat(customAmount);
      return isNaN(parsed) ? 10 : parsed;
    }
    return selectedAmount as number;
  };

  const currentExplanation = (): string => {
    if (selectedAmount === "custom") {
      const val = getActiveAmount();
      if (val < 20) return "Supports immediate nutrition and classroom resources for young cohorts.";
      if (val < 50) return "Furnishes group agricultural training tools or standard microcredit ledger packages.";
      if (val < 100) return "Empowers families with agricultural poultry layer distributions and local coop guides.";
      return "Sets up robust vocational workshops and hires local refugee facilitators of Second Chance English classes.";
    }
    return amountTiers.find((t) => t.value === selectedAmount)?.explanation || "";
  };

  const handleDonate = async (e: FormEvent) => {
    e.preventDefault();
    if (!donorEmail) {
      alert("Please enter a valid email address.");
      return;
    }

    const finalValue = getActiveAmount();

    setIsSubmitting(true);
    try {
      const response = await api.submitDonation({
        donorName: donorName || "Anonymous Supporter",
        donorEmail,
        amount: finalValue,
        frequency,
        comments: comments || `${frequency === 'monthly' ? 'Monthly' : 'One-time'} gift to support suhaco.`
      });

      // Recalculate target progress dynamically
      const addition = (finalValue / 5000) * 100;
      setCurrentGoalProgress((prev) => Math.min(100, prev + addition));

      setSuccessData(response.donation);
    } catch (err: any) {
      alert(err.message || "An error occurred with simulated payment gateway.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccessData(null);
    setDonorName("");
    setDonorEmail("");
    setComments("");
    setCardNumber("");
    setExpiry("");
    setCvc("");
    setCustomAmount("");
    setSelectedAmount(50);
  };

  if (successData) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-emerald-100 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="inline-flex p-4 bg-emerald-50 text-[#2E7D32] rounded-full">
          <CheckCircle2 className="w-16 h-16 stroke-[1.5]" />
        </div>
        
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-3xl text-slate-800">
            Thank you, {successData.donorName}!
          </h2>
          <p className="text-[#2E7D32] font-semibold text-lg uppercase tracking-wider font-mono">
            Transaction Code: {successData.id}
          </p>
          <p className="text-sm text-slate-600 font-sans max-w-lg mx-auto leading-relaxed">
            Your generous gift of <span className="font-bold text-slate-800">${successData.amount}</span> ({successData.frequency} pledge) has been successfully processed in secure simulation mode. Every dollar supports our active programs in Kakuma Refugee Camp!
          </p>
        </div>

        {/* Dynamic customized thank you notice tailored based on tier */}
        <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100 text-left space-y-3">
          <h4 className="font-display font-bold text-sm text-[#263238] flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-600 fill-pink-600" /> Ground Impact Scope
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
            With your funding, SUHACO will directly mobilize agricultural agronomists, purchase materials, and issue uniform arrays. A tax-deductible receipt has been simulation-sent to <span className="text-[#2E7D32] font-semibold">{successData.donorEmail}</span>.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-6 py-3 rounded-xl font-sans font-semibold text-xs transition-colors cursor-pointer"
        >
          Initiate Another Pledge
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT COLUMN: GIVING STEPS AND EXPLANATION */}
      <div className="lg:col-span-7 bg-white border border-gray-150 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="space-y-2 pb-4 border-b border-gray-150">
          <div className="flex items-center gap-2 text-pink-600">
            <Heart className="w-5 h-5 fill-pink-600" />
            <h3 className="font-display font-extrabold text-lg text-slate-800">Choose Gift Details</h3>
          </div>
          <p className="text-xs text-slate-500 font-sans font-medium">
            100% of public contributions are allocated on project implementation costs directly inside Kakuma Camp Block 3.
          </p>
        </div>

        {/* Frequency Toggles */}
        <div className="flex bg-slate-50 p-1 rounded-2xl border border-slate-100 max-w-sm">
          <button
            type="button"
            onClick={() => setFrequency("once")}
            className={`flex-1 py-2.5 rounded-xl font-sans font-semibold text-xs transition-colors cursor-pointer ${
              frequency === "once"
                ? "bg-white text-[#2E7D32] shadow-sm font-bold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            One-Time Gift Pledges
          </button>
          <button
            type="button"
            onClick={() => setFrequency("monthly")}
            className={`flex-1 py-2.5 rounded-xl font-sans font-semibold text-xs transition-colors cursor-pointer ${
              frequency === "monthly"
                ? "bg-white text-[#81C784] shadow-sm font-bold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Ongoing Monthly Support
          </button>
        </div>

        {/* Cash Tiers selectors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {amountTiers.map((tier) => (
            <button
              key={tier.value}
              type="button"
              onClick={() => setSelectedAmount(tier.value)}
              className={`rounded-2xl p-4 border flex flex-col items-center justify-center transition-all cursor-pointer ${
                selectedAmount === tier.value
                  ? "bg-emerald-50 border-[#2E7D32] text-[#2E7D32] shadow-sm transform scale-[1.03] font-bold"
                  : "bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
              }`}
            >
              <span className="font-display font-extrabold text-2xl leading-none">{tier.label}</span>
              <span className="text-[9px] text-slate-400 font-mono mt-1 font-semibold uppercase">Pledge Tier</span>
            </button>
          ))}
        </div>

        {/* Custom Amount Field */}
        <div className="flex gap-3.5 items-center">
          <button
            type="button"
            onClick={() => {
              setSelectedAmount("custom");
              setCustomAmount("");
            }}
            className={`rounded-2xl px-5 py-3.5 border text-xs font-sans font-bold cursor-pointer transition-all ${
              selectedAmount === "custom"
                ? "bg-[#2E7D32] border-[#2E7D32] text-white shadow-sm font-bold"
                : "bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
            }`}
          >
            Custom Amount
          </button>
          
          {selectedAmount === "custom" && (
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-3 text-slate-400 tracking-tight font-sans font-bold text-sm">$</span>
              <input
                type="number"
                placeholder="Enter custom dollars..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#2E7D32] outline-none rounded-xl py-2.5 pl-8 pr-4 text-sm font-semibold"
              />
            </div>
          )}
        </div>

        {/* Impact description box */}
        <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100 text-emerald-950 font-sans text-xs leading-relaxed space-y-1.5 animate-fade-in">
          <h4 className="font-display font-bold uppercase tracking-wider text-[#2E7D32] text-[10px] flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Targeted Livelihood Outcome
          </h4>
          <p>{currentExplanation()}</p>
        </div>

        {/* Monthly Target Progression bar */}
        <div className="space-y-2 pt-4 border-t border-gray-150">
          <div className="flex justify-between items-baseline text-xs font-sans font-medium text-slate-500">
            <span>SUHACO Refugee Support Target</span>
            <span className="font-bold text-slate-800">${(7560 + (selectedAmount === "custom" ? parseFloat(customAmount) || 0 : selectedAmount as number)).toLocaleString()} of $10,000 monthly target</span>
          </div>
          <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${currentGoalProgress}%` }}
              className="h-full bg-gradient-to-r from-[#81C784] to-[#2E7D32] rounded-full"
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>Continuous agricultural delivery</span>
            <span>{currentGoalProgress.toFixed(0)}% Completed</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: SECURE CHECKOUT INFO */}
      <div className="lg:col-span-5 bg-slate-50 border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="space-y-2">
          <h3 className="font-display font-bold text-base text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-[#2E7D32]" /> Secure Funding Gateway
          </h3>
          <p className="text-xs text-slate-500 font-sans">
            Please enter your card and details below. Form fields utilize 256-bit safe transmission protocols.
          </p>
        </div>

        <form onSubmit={handleDonate} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-mono tracking-wider font-bold text-slate-500 uppercase">Your Name</label>
            <input
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="e.g. Amina Juma (Optional)"
              className="w-full bg-white border border-slate-200 focus:border-[#2E7D32] rounded-xl px-3 py-2 text-xs outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono tracking-wider font-bold text-slate-500 uppercase">Email Address</label>
            <input
              type="email"
              required
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              placeholder="e.g. donor@example.com"
              className="w-full bg-white border border-slate-200 focus:border-[#2E7D32] rounded-xl px-3 py-2 text-xs outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 border-t border-slate-200/60 pt-3">
            <div className="space-y-1">
              <label className="text-[10px] font-mono tracking-wider font-bold text-slate-500 uppercase">Interactive simulated Card Number</label>
              <input
                type="text"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                placeholder="4111 2222 3333 4444"
                className="w-full bg-white border border-slate-200 focus:border-[#2E7D32] rounded-xl px-3 py-2 text-xs outline-none font-mono"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-wider font-bold text-slate-500 uppercase">Expiration</label>
                <input
                  type="text"
                  required
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value.slice(0, 5))}
                  placeholder="MM/YY"
                  className="w-full bg-white border border-slate-200 focus:border-[#2E7D32] rounded-xl px-3 py-2 text-xs outline-none font-mono text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono tracking-wider font-bold text-slate-500 uppercase">CVC Code</label>
                <input
                  type="password"
                  required
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="***"
                  className="w-full bg-white border border-slate-200 focus:border-[#2E7D32] rounded-xl px-3 py-2 text-xs outline-none font-mono text-center"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="text-[10px] font-mono tracking-wider font-bold text-slate-500 uppercase">Allocation request / message</label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="e.g. Allocated specifically for dry-climate agricultural feed bags..."
              className="w-full bg-white border border-slate-200 focus:border-[#2E7D32] rounded-xl px-3 py-1.5 text-xs outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white py-3 border border-[#2E7D32] rounded-xl font-sans font-bold text-xs shadow-md cursor-pointer flex justify-center items-center gap-2 "
          >
            {isSubmitting ? "Encrypting transaction details..." : `Pledge simulated $${getActiveAmount()} now`}
          </button>
        </form>

        <p className="text-[9px] text-[#263238] font-mono text-center mt-2 flex items-center justify-center gap-1.5">
          🛡️ Secure Checkout Mode | Powered by SUHACO Treasury
        </p>
      </div>
    </div>
  );
}
