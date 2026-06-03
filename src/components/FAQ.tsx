import { useState } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  HelpCircle, 
  Heart, 
  Users2, 
  ChevronDown, 
  Search, 
  Info, 
  MessageSquare,
  Sparkles
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  id: string;
  label: string;
  icon: any;
  items: FAQItem[];
}

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedIndex, setExpandedIndex] = useState<string | null>(null);

  const categories: FAQCategory[] = [
    {
      id: "general",
      label: "General & About",
      icon: Info,
      items: [
        {
          question: "What does SUHACO stand for and who manages it?",
          answer: "SUHACO stands for Sustainable Harvest Communities (developed from the Sustainable Highland Agronomists Community). We are a community-based organization (CBO) built and led 100% by Kakuma-based refugee community leaders, expert agronomists, and local volunteers who are dedicating their lives to empowering families around Turkana County, Kenya."
        },
        {
          question: "Where does SUHACO operate exactly?",
          answer: "We operate daily on the ground in Kakuma Refugee Camp (specifically Kakuma 3) and surrounding host communities in Turkana West sub-county, Turkana County, Kenya. Our field offices, training spaces, layer-poultry coops, and demonstration farms are located directly within the settlement compound to maximize reliability and daily access."
        },
        {
          question: "Who does SUHACO serve?",
          answer: "We serve vulnerable households, displaced orphans, single mothers, widow cooperative members, out-of-school youths, and refugee families looking for structural ways to build life-skills, adult literacy, steady self-feeding agricultural output, and financial independence."
        }
      ]
    },
    {
      id: "impact",
      label: "Donation Impact & Transparency",
      icon: Heart,
      items: [
        {
          question: "How does SUHACO guarantee proper use and transparency of donations?",
          answer: "Transparency is our primary core value. 100% of individual and community-sourced donations go directly toward the procurement of tangible materials: vertical soil bags, high-germination seeds, drip irrigation kits, healthy layer chicks, high-quality poultry feed, and text books for our adult literacy classes. We maintain double-entry digital ledgers and are governed by strict community audits."
        },
        {
          question: "What is the specific impact of different donation amounts?",
          answer: "Every single donation directly alters a living outcome: \n• $15 provides a Comprehensive Climatic Poultry Kit supplying standard family egg nutrition.\n• $35 funds a customized Climate-Smart Vertical Farm Bag bundle with seeds and gravity line feeds.\n• $75 directly finances a 30-day adult literacy and basic bookkeeping scholarship.\n• $150 sponsors a unified community multi-tier poultry expansion module."
        },
        {
          question: "Are donations tax-deductible or certified?",
          answer: "Yes. SUHACO is a fully registered Community-Based Organization (CBO) under regional social development frameworks in Kenya. We leverage regional banking channels and partner with certified regional trustees to coordinate international donations. Contact our administration desk at suhacohaverd@gmail.com for corporate receipts and custom compliance queries."
        }
      ]
    },
    {
      id: "involvement",
      label: "Get Involved & Programs",
      icon: Users2,
      items: [
        {
          question: "Who can apply to become a SUHACO volunteer or partner?",
          answer: "We welcome anyone with a genuine passion for humanitarian action, sustainable farming methods, community savings, or second-chance adult schooling! We accept Kakuma camp residents, local Turkana hosts, as well as virtual international volunteers to coordinate design, reporting, or digital training aids."
        },
        {
          question: "How do the Village Savings and Loan Associations (VSLAs) operate?",
          answer: "Our VSLAs consist of 15 to 30 self-selected community members (primarily women cooperative heads and youth) who save money together and access small, low-interest microcredit loans from their unified pool. SUHACO administers structured accounting training, physical steel strongboxes, and calculation ledgers to guide collective business growth."
        },
        {
          question: "What makes your smart agricultural model 'climate-resilient'?",
          answer: "Turkana experiences severe drought and extreme heat waves. To tackle this, we train households on smart solutions: vertical multi-tier farm bags that retain moisture and consume 80% less water than traditional ground plots, drought-tolerant seed variants, and gravity-fed drip line systems to grow nutritional greens."
        }
      ]
    }
  ];

  // Helper: flatten all questions or filter by category
  const getFilteredItems = () => {
    let allItems: { categoryLabel: string; question: string; answer: string; idxStr: string }[] = [];
    
    categories.forEach((cat) => {
      if (activeCategory === "all" || activeCategory === cat.id) {
        cat.items.forEach((item, itemIdx) => {
          allItems.push({
            categoryLabel: cat.label,
            question: item.question,
            answer: item.answer,
            idxStr: `${cat.id}-${itemIdx}`
          });
        });
      }
    });

    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      allItems = allItems.filter(
        (item) =>
          item.question.toLowerCase().includes(query) ||
          item.answer.toLowerCase().includes(query) ||
          item.categoryLabel.toLowerCase().includes(query)
      );
    }

    return allItems;
  };

  const filteredItems = getFilteredItems();

  const handleToggle = (idxStr: string) => {
    if (expandedIndex === idxStr) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(idxStr);
    }
  };

  return (
    <div id="faq-section" className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/60 dark:to-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-8 font-sans transition-all duration-300">
      {/* FAQ Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#2E7D32] dark:text-emerald-400">
            <HelpCircle className="w-5 h-5 text-[#2E7D32] dark:text-emerald-400" />
            <span className="font-mono text-[10px] tracking-widest uppercase font-bold text-[#2E7D32] dark:text-emerald-400">Got Questions?</span>
          </div>
          <h3 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100 tracking-tight transition-colors">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans max-w-xl transition-colors">
            Find immediate answers regarding our grassroot projects, direct donation utilities, volunteer steps, and VSLA cooperative model inside Kakuma camp.
          </p>
        </div>

        {/* Search Input bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search questions or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-[#2E7D32] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#2E7D32]/20 dark:focus:ring-emerald-500/10 rounded-xl pl-9 pr-4 py-2.5 outline-none font-sans text-xs text-slate-700 dark:text-slate-200 shadow-xs transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] bg-slate-100 dark:bg-slate-850 font-mono text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-750 px-1.5 py-0.5 rounded transition"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => {
            setActiveCategory("all");
            setExpandedIndex(null);
          }}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition ${
            activeCategory === "all"
              ? "bg-[#2E7D32] text-white border-[#2E7D32] dark:bg-emerald-650 dark:border-emerald-600 shadow-sm shadow-emerald-700/10"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          ✨ Show All
        </button>

        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setExpandedIndex(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border flex items-center gap-1.5 transition ${
                activeCategory === cat.id
                  ? "bg-[#2E7D32] text-white border-[#2E7D32] dark:bg-emerald-650 dark:border-emerald-600 shadow-sm shadow-emerald-700/10"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* FAQs List Accordion */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const isExpanded = expandedIndex === item.idxStr;
              return (
                <motion.div
                  key={item.idxStr}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-xl overflow-hidden shadow-xs hover:border-slate-350 dark:hover:border-slate-700 transition"
                >
                  <button
                    onClick={() => handleToggle(item.idxStr)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-sans focus:outline-none cursor-pointer"
                  >
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-bold transition-colors">
                        {item.categoryLabel}
                      </span>
                      <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200 leading-snug transition-colors">
                        {item.question}
                      </h4>
                    </div>
                    <div className="p-1 px-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-750 text-[#2E7D32] dark:text-emerald-400 shrink-0 transition-all">
                      <ChevronDown 
                        className={`w-4 h-4 transform transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`} 
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 border-t border-slate-50 dark:border-slate-800/40 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line transition-colors">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              layout
              className="text-center py-12 px-4 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-850 rounded-xl space-y-2 transition-colors"
            >
              <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-slate-600 dark:text-slate-350 font-bold text-sm font-sans transition-colors">No matching questions found</p>
              <p className="text-slate-400 dark:text-slate-500 text-xs font-sans max-w-xs mx-auto transition-colors">
                Try searching other keywords like \"VSLA\", \"resilient\", \"donation\", or click \"Show All\" above.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Help Card Footer */}
      <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-emerald-900/40 text-[#2E7D32] dark:text-emerald-400 shrink-0 transition-colors">
            <Sparkles className="w-4 h-4 text-[#2E7D32] dark:text-emerald-400" />
          </div>
          <div>
            <h5 className="font-sans font-bold text-xs text-slate-800 dark:text-slate-200 transition-colors">Still have questions?</h5>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans transition-colors">Our on-site support agents or AI assistant is happy to assist you.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 transition-colors">
          📨 Mail desk &bull; <a href="mailto:suhacohaverd@gmail.com" className="text-[#2E7D32] dark:text-emerald-400 font-extrabold hover:underline">suhacohaverd@gmail.com</a>
        </div>
      </div>
    </div>
  );
}
