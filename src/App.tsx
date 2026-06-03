import { useState, useEffect, FormEvent } from "react";
import { 
  Heart, Sprout, ShieldCheck, GraduationCap, ArrowRight, CheckCircle2, 
  MapPin, HelpCircle, Flame, Target, Landmark, Shield, Milestone, Users2,
  PhoneCall, Calendar, Mail, Compass, HelpCircle as HelpIcon, Sparkles, BookOpen, Quote
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import GeminiAssistant from "./components/GeminiAssistant";
import InteractiveMap from "./components/InteractiveMap";
import StatsSection from "./components/StatsSection";
import DonateForm from "./components/DonateForm";
import AdminPanel from "./components/AdminPanel";
import VolunteerPortal from "./components/VolunteerPortal";
import FAQ from "./components/FAQ";

import { api } from "./utils/api";
import { Program, Testimonial, GalleryPhoto } from "./types";

export default function App() {
  const [currentView, setCurrentView] = useState("home");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("suhaco-theme");
      if (stored === "dark" || stored === "light") return stored;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("suhaco-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  // Live dynamic feeds from Express database
  const [programs, setPrograms] = useState<Program[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [activeGalleryCat, setActiveGalleryCat] = useState("all");

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);

  // Volunteer/Involvement form states
  const [volName, setVolName] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volPhone, setVolPhone] = useState("");
  const [volPassword, setVolPassword] = useState("");
  const [volInterests, setVolInterests] = useState<string[]>([]);
  const [volSkills, setVolSkills] = useState("");
  const [volSuccess, setVolSuccess] = useState<string | null>(null);

  // Partnership form states
  const [partnerName, setPartnerName] = useState("");
  const [partnerEmail, setPartnerEmail] = useState("");
  const [partnerOrg, setPartnerOrg] = useState("");
  const [partnerMsg, setPartnerMsg] = useState("");
  const [partnerSuccess, setPartnerSuccess] = useState<string | null>(null);

  // Client-side validation error states
  const [contactErrors, setContactErrors] = useState<{ [key: string]: string }>({});
  const [volErrors, setVolErrors] = useState<{ [key: string]: string }>({});
  const [partnerErrors, setPartnerErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    // Synchronize current state with hashtag to allow browser deep links
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        setCurrentView(hash);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    
    // Initial load
    if (window.location.hash) {
      handleHashChange();
    } else {
      setCurrentView("home");
    }

    // Preload dynamic data
    loadPublicData();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const loadPublicData = async () => {
    try {
      const activeProgs = await api.getPrograms();
      setPrograms(activeProgs);

      const approvedTesti = await api.getTestimonials();
      setTestimonials(approvedTesti);

      const photoList = await api.getGallery();
      setGallery(photoList);
    } catch (e) {
      console.error("Failed to fetch public dynamic data streams:", e);
    }
  };

  const handleNavigate = (viewId: string) => {
    setCurrentView(viewId);
    window.location.hash = viewId;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateContact = () => {
    const errors: { [key: string]: string } = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phoneRegex = /^[+]?[0-9\s\-()]{8,20}$/;

    if (!contactName.trim()) {
      errors.name = "Name is required.";
    } else if (contactName.length < 2) {
      errors.name = "Name must be at least 2 characters.";
    } else if (contactName.length > 100) {
      errors.name = "Name must not exceed 100 characters.";
    }

    if (!contactEmail.trim()) {
      errors.email = "Email address is required.";
    } else if (!emailRegex.test(contactEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (contactPhone.trim()) {
      if (!phoneRegex.test(contactPhone)) {
        errors.phone = "Please enter a valid phone number (e.g. +254 756 120172).";
      }
    }

    if (!contactSubject.trim()) {
      errors.subject = "Subject is required.";
    } else if (contactSubject.length < 5) {
      errors.subject = "Subject must be at least 5 characters.";
    } else if (contactSubject.length > 150) {
      errors.subject = "Subject must not exceed 150 characters.";
    }

    if (!contactMsg.trim()) {
      errors.message = "Message is required.";
    } else if (contactMsg.length < 20) {
      errors.message = `Message must be at least 20 characters (current: ${contactMsg.length}).`;
    } else if (contactMsg.length > 1500) {
      errors.message = "Message must not exceed 1500 characters.";
    }

    return errors;
  };

  const validateVolunteer = () => {
    const errors: { [key: string]: string } = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phoneRegex = /^[+]?[0-9\s\-()]{8,20}$/;

    if (!volName.trim()) {
      errors.name = "Name is required.";
    } else if (volName.length < 2) {
      errors.name = "Name must be at least 2 characters.";
    } else if (volName.length > 100) {
      errors.name = "Name must not exceed 100 characters.";
    }

    if (!volEmail.trim()) {
      errors.email = "Email is required.";
    } else if (!emailRegex.test(volEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (volPhone.trim()) {
      if (!phoneRegex.test(volPhone)) {
        errors.phone = "Please enter a valid phone number.";
      }
    }

    if (volInterests.length === 0) {
      errors.interests = "Please select at least one area of interest.";
    }

    if (!volSkills.trim()) {
      errors.skills = "Skills description is required.";
    } else if (volSkills.length < 20) {
      errors.skills = `Skills summary must be at least 20 characters (current: ${volSkills.length}).`;
    } else if (volSkills.length > 1000) {
      errors.skills = "Skills summary must not exceed 1000 characters.";
    }

    return errors;
  };

  const validatePartner = () => {
    const errors: { [key: string]: string } = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!partnerName.trim()) {
      errors.name = "Contact person is required.";
    } else if (partnerName.length < 2) {
      errors.name = "Contact name must be at least 2 characters.";
    } else if (partnerName.length > 100) {
      errors.name = "Contact name must not exceed 100 characters.";
    }

    if (!partnerEmail.trim()) {
      errors.email = "Email address is required.";
    } else if (!emailRegex.test(partnerEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!partnerOrg.trim()) {
      errors.org = "Organization name is required.";
    } else if (partnerOrg.length < 2) {
      errors.org = "Organization name must be at least 2 characters.";
    } else if (partnerOrg.length > 150) {
      errors.org = "Organization name must not exceed 150 characters.";
    }

    if (!partnerMsg.trim()) {
      errors.message = "Partnership proposal is required.";
    } else if (partnerMsg.length < 30) {
      errors.message = `Proposal must be at least 30 characters (current: ${partnerMsg.length}).`;
    } else if (partnerMsg.length > 2000) {
      errors.message = "Proposal must not exceed 2000 characters.";
    }

    return errors;
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateContact();
    if (Object.keys(errors).length > 0) {
      setContactErrors(errors);
      return;
    }
    setContactErrors({});
    try {
      const res = await api.submitContact({
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
        subject: contactSubject,
        message: contactMsg
      });
      setContactSuccess(res.message);
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactSubject("");
      setContactMsg("");
    } catch (err: any) {
      alert(err.message || "Failed to submit message.");
    }
  };

  const handleVolunteerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateVolunteer();
    if (Object.keys(errors).length > 0) {
      setVolErrors(errors);
      return;
    }
    setVolErrors({});
    try {
      const res = await api.submitVolunteer({
        name: volName,
        email: volEmail,
        phone: volPhone,
        password: volPassword || "suhaco2026",
        interests: volInterests,
        skills: volSkills
      });
      setVolSuccess(res.message);
      setVolName("");
      setVolEmail("");
      setVolPhone("");
      setVolPassword("");
      setVolInterests([]);
      setVolSkills("");
    } catch (err: any) {
      alert(err.message || "Error submitting volunteer application.");
    }
  };

  const handlePartnerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validatePartner();
    if (Object.keys(errors).length > 0) {
      setPartnerErrors(errors);
      return;
    }
    setPartnerErrors({});
    try {
      const res = await api.submitContact({
        name: partnerName,
        email: partnerEmail,
        phone: partnerOrg,
        subject: "Partnership Inquiry: " + partnerOrg,
        message: partnerMsg
      });
      setPartnerSuccess("Thank you! Your partnership request was delivered successfully.");
      setPartnerName("");
      setPartnerEmail("");
      setPartnerOrg("");
      setPartnerMsg("");
    } catch (err: any) {
      alert(err.message || "Error submitting partnership inquiry.");
    }
  };

  // Helper function to render active icon dynamically safely
  const renderIcon = (iconName: string, className = "w-6 h-6") => {
    switch(iconName) {
      case "HeartHandshake": return <Heart className={className} />;
      case "Sprout": return <Sprout className={className} />;
      case "ShieldCheck": return <ShieldCheck className={className} />;
      case "GraduationCap": return <GraduationCap className={className} />;
      default: return <BookOpen className={className} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50/30 dark:bg-slate-950 text-[#263238] dark:text-slate-100 font-sans antialiased transition-colors duration-300">
      {/* Sticky Main Header Navigation bar */}
      <Navbar currentView={currentView} onNavigate={handleNavigate} theme={theme} onToggleTheme={toggleTheme} />

      {/* Main Container */}
      <main className="flex-grow w-full">
        <AnimatePresence mode="wait">
          
          {/* 1. LANDING PAGE VIEW */}
          {(currentView === "home" || currentView === "") && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-24 pb-20"
            >
              {/* Parallax-style elegant Hero Section */}
              <section className="relative h-[620px] bg-[#263238] overflow-hidden flex items-center">
                {/* Background image overlay with realistic refugee context */}
                <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-35 transform scale-105"
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1400')" }}
                />
                
                {/* Warm orange radial ambient lighting */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#263238] via-transparent to-black/25" />
                
                {/* Responsive content text */}
                <div className="relative max-w-7xl mx-auto px-6 w-full text-white space-y-6 z-10">
                  <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="space-y-4 max-w-3xl"
                  >
                    <span className="text-xs uppercase tracking-widest font-mono text-[#81C784] font-extrabold bg-emerald-950/40 border border-[#81C784]/30 px-3.5 py-1.5 rounded-full inline-block">
                      Kakuma Refugee Camp, Kenya
                    </span>
                    <h2 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
                      Empowering Communities.<br />
                      <span className="text-[#FF9800]">Building Sustainable Futures.</span>
                    </h2>
                    <p className="text-base sm:text-lg text-gray-250 leading-relaxed max-w-2xl font-sans">
                      Transforming lives in vulnerable settlement groups through sustainable agriculture, enterprise financial literacy, cooperative poultry programs, and school stationeries.
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="flex flex-wrap gap-4 pt-2"
                  >
                    <button
                      onClick={() => handleNavigate("donate")}
                      className="bg-[#FF9800] hover:bg-[#F57C00] text-white font-sans font-bold px-8 py-3.5 rounded-xl text-sm shadow-lg flex items-center gap-1.5 cursor-pointer transform hover:scale-[1.02] transition-all"
                    >
                      <Heart className="w-4 h-4 fill-white text-white animate-pulse" />
                      <span>Donate Now</span>
                    </button>
                    <button
                      onClick={() => handleNavigate("about")}
                      className="bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-3.5 rounded-xl text-sm border border-white/20 cursor-pointer backdrop-blur-sm transition-all"
                    >
                      Learn More
                    </button>
                  </motion.div>
                </div>
              </section>

              {/* Statistics Counters in View */}
              <section className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
                  <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                    Live Operational Metrics
                  </span>
                  <h3 className="font-display font-extrabold text-3xl text-slate-800 leading-snug">
                    Verifiable Ground Achievements
                  </h3>
                  <p className="text-xs text-slate-500 font-sans leading-relaxed">
                    SUHACO operates locally within Kakuma 3 to build resilient independence, avoiding temporary short-term hand-outs.
                  </p>
                </div>

                <StatsSection />
              </section>

              {/* Core Programs Quick Bento Grid */}
              <section className="max-w-7xl mx-auto px-6 bg-slate-50/40 border border-slate-100/60 rounded-[40px] py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-5 space-y-6">
                    <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                      Core Operations
                    </span>
                    <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 leading-snug">
                      Four Strategic Intervention Channels
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans font-medium">
                      Our systems are designed from 15+ years of humanitarian experience to answer severe food, economic, and classroom limits inside dry settlement boundaries.
                    </p>
                    <div>
                      <button
                        onClick={() => handleNavigate("what-we-do")}
                        className="text-[#2E7D32] font-semibold text-sm flex items-center gap-1.5 hover:underline"
                      >
                        Explore program specifics <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {programs.map((prog) => (
                      <div
                        key={prog.id}
                        className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                      >
                        <div className="space-y-4">
                          <div className="p-3 bg-emerald-50 text-[#2E7D32] rounded-xl w-fit">
                            {renderIcon(prog.iconName)}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-base text-slate-800">{prog.title}</h4>
                            <p className="text-xs text-slate-500 leading-relaxed mt-2 line-clamp-3">
                              {prog.description}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleNavigate("what-we-do")}
                          className="text-xs font-semibold text-[#2E7D32] mt-4 hover:underline text-left"
                        >
                          View activity components
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Success Story / Testimonial Preview */}
              <section className="max-w-7xl mx-auto px-6 space-y-12">
                <div className="text-center max-w-xl mx-auto space-y-3">
                  <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                    Testimonials
                  </span>
                  <h3 className="font-display font-extrabold text-3xl text-slate-800 leading-snug">
                    Stories of Resilient Progress
                  </h3>
                  <p className="text-xs text-slate-500 font-sans leading-relaxed">
                    Mothers, farmers, and learners share their journeys toward dignity and independence.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {testimonials.slice(0, 3).map((testi) => (
                    <div
                      key={testi.id}
                      className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative"
                    >
                      <Quote className="absolute top-6 right-6 w-8 h-8 text-emerald-50 fill-emerald-50 shrink-0" />
                      
                      <div className="space-y-4 relative z-10">
                        <p className="text-xs text-slate-600 italic leading-relaxed">
                          "{testi.quote}"
                        </p>
                      </div>

                      <div className="flex items-center gap-3 pt-5 border-t border-gray-50 mt-5">
                        <div className="w-10 h-10 bg-emerald-50 text-[#2E7D32] rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0 uppercase border border-emerald-100">
                          {testi.name.slice(0, 2)}
                        </div>
                        <div>
                          <h5 className="font-sans font-bold text-xs text-slate-800">{testi.name}</h5>
                          <p className="text-[10px] text-slate-400 font-mono">{testi.context}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Action Invitation Banner */}
              <section className="max-w-7xl mx-auto px-6">
                <div className="bg-[#2E7D32] rounded-[40px] p-8 md:p-12 relative overflow-hidden text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
                  {/* Subtle vector circles overlay */}
                  <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#1B5E20] opacity-40" />
                  
                  <div className="space-y-3 max-w-xl relative z-10">
                    <h3 className="font-display font-extrabold text-2xl md:text-3xl leading-snug">
                      Would you like to support our humanitarian work?
                    </h3>
                    <p className="text-xs text-emerald-100 leading-relaxed font-sans">
                      Whether as an administrative partner, financial sponsor, or digital volunteer, your collaboration directly scales crops, literacy libraries, and coops.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3.5 relative z-10 w-full md:w-auto">
                    <button
                      onClick={() => handleNavigate("involved")}
                      className="bg-[#FF9800] hover:bg-[#F57C00] text-white font-sans font-bold text-xs px-6 py-3 rounded-xl transition-all shadow-md shrink-0 cursor-pointer"
                    >
                      Apply to Volunteer
                    </button>
                    <button
                      onClick={() => handleNavigate("contact")}
                      className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-6 py-3 rounded-xl border border-white/20 shrink-0 transition-all cursor-pointer"
                    >
                      Partner Inquiry
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* 2. ABOUT SUHACO PAGE VIEW */}
          {currentView === "about" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-20 font-sans"
            >
              {/* Header */}
              <div className="max-w-2xl space-y-4">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  About the Organization
                </span>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 leading-snug">
                  Mobilizing Resilience inside Kakuma
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed font-sans font-medium">
                  We are a community-based nonprofit (CBO) built and led directly by members of the Refugee Community to spark independent family livelihoods.
                </p>
              </div>

              {/* Story vs Mission Vision Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-7 space-y-5 text-sm text-slate-600 leading-relaxed">
                  <h3 className="font-display font-bold text-xl text-slate-800">Organizational Story</h3>
                  <p>
                    Sustainable Harvest Communities (SUHACO) was founded with a singular, clear realization: <strong>true dignified growth comes from self-reliance</strong>. Operating deep within Kakuma 3 settlement borders, Turkana County, Kenya, families face continuous challenges from water scarcity, soil limitations, lack of capital, and gaps in schools.
                  </p>
                  <p>
                    Instead of short-lived distributions, SUHACO equips individuals with durable tools. From women startup micro-savings banks (VSLAs) and climate-smart farm bags, to layer-poultry farming distributions, we focus on establishing circular family economies.
                  </p>
                  <p>
                    Our administrative team is on the ground daily. We operate locally to ensure that vulnerable households, displaced orphans, single mothers, and illiterate out-of-school youths find a clear pathway to grow.
                  </p>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  {/* Vision Card */}
                  <div className="bg-[#2E7D32] text-white rounded-3xl p-6 shadow-sm space-y-3 relative overflow-hidden">
                    <Target className="absolute top-4 right-4 w-12 h-12 text-[#81C784] opacity-20 stroke-[1.5]" />
                    <h4 className="font-display font-bold text-lg text-[#81C784] uppercase tracking-wider">Our Vision</h4>
                    <p className="text-sm leading-relaxed">
                      "We envision a resilient, self-reliant, and integrated society that promotes dignity and mutual community growth."
                    </p>
                  </div>

                  {/* Mission Card */}
                  <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm space-y-3 relative overflow-hidden border border-slate-850">
                    <Landmark className="absolute top-4 right-4 w-12 h-12 text-[#FF9800] opacity-20 stroke-[1.5]" />
                    <h4 className="font-display font-bold text-lg text-[#FF9800] uppercase tracking-wider">Our Mission</h4>
                    <p className="text-sm leading-relaxed text-slate-300">
                      "To empower vulnerable communities through sustainable livelihood, education, and social support programs."
                    </p>
                  </div>
                </div>
              </div>

              {/* Core Values grid */}
              <div className="space-y-8">
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-xl text-slate-800">Our Shared Core Values</h3>
                  <p className="text-xs text-slate-500 font-medium">The values guiding our ground decisions and staff interaction parameters.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { title: "Integrity", desc: "Absolute transparency in resource use and complete compliance with audit metrics.", icon: Shield },
                    { title: "Accountability", desc: "Taking full ownership of outcomes and serving donors and refugees equally.", icon: ShieldCheck },
                    { title: "Empowerment", desc: "Building local capabilities so individuals do not rely on chronic hand-outs.", icon: Flame },
                    { title: "Inclusion", desc: "Integrating youths, widows, and diverse nationalities inside Kakuma with equal rights.", icon: Users2 },
                    { title: "Sustainability", desc: "Ensuring solutions are environmentally sound and economically self-feeding over time.", icon: Sprout },
                    { title: "Community Participation", desc: "Ensuring community leaders actively mold, validate, and coordinate projects.", icon: Milestone }
                  ].map((val, idx) => {
                    const Icon = val.icon;
                    return (
                      <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-3">
                        <div className="p-3 bg-slate-50 text-[#2E7D32] border border-gray-100 rounded-xl w-fit">
                          <Icon className="w-5 h-5 shrink-0" />
                        </div>
                        <h4 className="font-display font-bold text-sm text-[#263238]">{val.title}</h4>
                        <p className="text-xs text-slate-500 leading-normal font-sans">{val.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TIMELINE COMPONENT */}
              <div className="space-y-8 pt-8 border-t border-gray-100">
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-xl text-slate-800">Our Evolution Timeline</h3>
                  <p className="text-xs text-slate-500 font-medium">Tracing SUHACO's expansion steps in Turkana County.</p>
                </div>

                <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                  {[
                    { year: "2019", title: "Grassroots Assembly", desc: "A voluntary group of Kakuma 3 elders and agronomists gather to address child soil deficiencies." },
                    { year: "2021", title: "First VSLA and Poultry Distribution", desc: "Inception of the first 50-bird layer coop and 3 women microcredit groups in Block 3." },
                    { year: "2023", title: "Second Chance Education launches", desc: "Building the class centers to deliver free english and reading books for adults and out-of-school dropouts." },
                    { year: "2026", title: "Integrated Digital Hub", desc: "Empowering 1,250+ unique camp residents, launching remote partnership applications, and implementing real-time data tracking." }
                  ].map((time, idx) => (
                    <div key={idx} className="relative pl-12 space-y-1">
                      <div className="absolute left-2.5 top-1.5 w-3.5 h-3.5 rounded-full bg-[#2E7D32] ring-4 ring-emerald-50 shrink-0" />
                      <span className="font-mono font-extrabold text-[#2E7D32] text-sm">{time.year}</span>
                      <h4 className="font-display font-bold text-sm text-slate-800">{time.title}</h4>
                      <p className="text-xs text-slate-500 leading-normal max-w-2xl font-sans">{time.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQ Section */}
              <div className="pt-8 border-t border-gray-100">
                <FAQ />
              </div>
            </motion.div>
          )}

          {/* 3. WHAT WE DO PAGE VIEW */}
          {currentView === "what-we-do" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-16"
            >
              {/* Header */}
              <div className="max-w-3xl space-y-4">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  What We Invest In
                </span>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 leading-snug">
                  Four Structural Pathways to Autonomy
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed font-sans font-medium">
                  We maintain four robust departments designed to construct household resilience, and adult communications, led directly by on-ground refugee practitioners.
                </p>
              </div>

              {/* Detailed Program Grid Sheets */}
              <div className="space-y-16">
                {programs.map((prog, idx) => (
                  <div
                    key={prog.id}
                    className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-12 border-t border-gray-100 ${
                      idx % 2 === 1 ? "lg:flex-row-reverse" : ""
                    }`}
                  >
                    {/* Program Information Column */}
                    <div className={`lg:col-span-6 space-y-6 ${idx % 2 === 0 ? "lg:order-1" : "lg:order-2"}`}>
                      {/* Program badge */}
                      <span className="text-[9px] font-mono tracking-wider font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-full border border-emerald-100 inline-block uppercase">
                        {prog.category.replace("_", " ")}
                      </span>

                      <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-800 leading-snug">
                        {prog.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed font-sans font-medium">
                        {prog.description}
                      </p>

                      {/* Activities detail list */}
                      <div className="space-y-3.5 pt-4 border-t border-gray-100/60">
                        <h4 className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-[#FF9800]">
                          Active Initiatives Underway:
                        </h4>
                        <div className="grid grid-cols-1 gap-4">
                          {prog.activities?.map((act, actIdx) => (
                            <div key={actIdx} className="flex gap-3 items-start">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] shrink-0 mt-1.5" />
                              <div className="space-y-0.5">
                                <h5 className="font-sans font-extrabold text-xs text-[#263238]">{act.title}</h5>
                                <p className="text-[11px] text-slate-500 leading-normal">{act.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Beneficiaries segment */}
                      <div className="bg-slate-50 p-4 rounded-xl text-xs text-slate-500 border border-slate-100 font-mono">
                        <span className="font-bold text-[#2E7D32]">Impact targets:</span> {prog.beneficiaries}
                      </div>
                    </div>

                    {/* Program Picture column */}
                    <div className={`lg:col-span-6 ${idx % 2 === 0 ? "lg:order-2" : "lg:order-1"}`}>
                      <div className="w-full h-80 sm:h-96 rounded-3xl overflow-hidden relative shadow-md">
                        <img
                          src={prog.imageUrl}
                          alt={prog.title}
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 4. WHERE WE WORK PAGE VIEW */}
          {currentView === "where-we-work" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-12"
            >
              {/* Header */}
              <div className="max-w-2xl space-y-3">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  Geographic Coverage
                </span>
                <h2 className="font-display font-extrabold text-3xl text-slate-800 leading-snug">
                  Operational Sites Inside Kakuma 3
                </h2>
                <p className="text-sm text-slate-500">
                  Explore our localized service circles within Kakuma Refugee Camp Block 3. Click coordinates to visualize exact resources.
                </p>
              </div>

              {/* Map block container */}
              <section className="bg-white border border-gray-100 rounded-[40px] p-6 sm:p-8 shadow-sm">
                <InteractiveMap />
              </section>
            </motion.div>
          )}

          {/* 5. OUR IMPACT PAGE VIEW */}
          {currentView === "impact" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-16"
            >
              {/* Header */}
              <div className="max-w-3xl space-y-3">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  Documented Change
                </span>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 leading-snug">
                  Metrics of Community Elevation
                </h2>
                <p className="text-sm text-slate-500 font-medium">
                  We translate funds on quantifiable results: birds delivered, females coached, orphans outfitted, and lessons conducted. Here is our live ledger.
                </p>
              </div>

              {/* Large Metric Counters section */}
              <StatsSection />

              {/* Before and After Stories Case study */}
              <div className="space-y-8 pt-8 border-t border-gray-150">
                <h3 className="font-display font-extrabold text-xl text-slate-800">Ground Outcomes: Before & After</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Case study 1 */}
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <span className="text-[9px] font-mono uppercase tracking-wider font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                      Women-Led VSLA Program Impact
                    </span>
                    <h4 className="font-display font-bold text-base text-slate-800">Breaking Informal Debt Cycles in Block 3</h4>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="bg-red-50/50 p-4 rounded-xl border border-red-100 space-y-1">
                        <span className="font-bold text-red-700 font-mono text-[9px] uppercase">Before SUHACO</span>
                        <p className="text-slate-600 leading-relaxed font-sans font-medium">Mothers relied on high-interest informal cash brokers, trapping micro-stalls in heavy debt and stalling home nutrition support.</p>
                      </div>
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 space-y-1">
                        <span className="font-bold text-[#2E7D32] font-mono text-[9px] uppercase">Today's Result</span>
                        <p className="text-slate-600 leading-relaxed font-sans font-medium">Through 18 organized pool networks, 420+ ladies share resources and savings, supporting stalls and securing family health supplies.</p>
                      </div>
                    </div>
                  </div>

                  {/* Case study 2 */}
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <span className="text-[9px] font-mono uppercase tracking-wider font-bold text-[#FF9800] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                      Poultry Livelihood Impact
                    </span>
                    <h4 className="font-display font-bold text-base text-slate-800 font-sans">Combating Child Micro-nutrient Gaps</h4>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="bg-red-50/50 p-4 rounded-xl border border-red-100 space-y-1">
                        <span className="font-bold text-red-700 font-mono text-[9px] uppercase">Before SUHACO</span>
                        <p className="text-slate-600 leading-relaxed font-sans font-medium">Families experienced severe vitamin and protein gaps under standard camp dry rations, affecting child growth metrics.</p>
                      </div>
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 space-y-1">
                        <span className="font-bold text-[#2E7D32] font-mono text-[9px] uppercase">Today's Result</span>
                        <p className="text-slate-600 leading-relaxed font-sans font-medium">By gifting 110 disease-resistant multi-layers packs, households harvest fresh eggs daily, improving child growth and creating local income.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* CATEGORIZED PHOTOS IMPACT GALLERY */}
              <div className="space-y-8 pt-8 border-t border-gray-150">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display font-extrabold text-xl text-slate-800">Ground Impact Gallery</h3>
                    <p className="text-xs text-slate-500 font-medium">Visualizing our active services. Live photos updated instantly by the administration panel.</p>
                  </div>

                  {/* Filter chips */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: "all", label: "All Photos" },
                      { id: "women_empowerment", label: "Women" },
                      { id: "livelihood", label: "Livelihoods" },
                      { id: "education", label: "Education" }
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setActiveGalleryCat(btn.id)}
                        className={`text-[11px] font-sans font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          activeGalleryCat === btn.id
                            ? "bg-[#2E7D32] border-[#2E7D32] text-white"
                            : "bg-white border-gray-200 text-slate-500"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                  {gallery
                    .filter((p) => activeGalleryCat === "all" || p.category === activeGalleryCat)
                    .map((p) => (
                      <div key={p.id} className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm space-y-3 group hover:shadow-md transition-shadow">
                        <div className="w-full h-52 rounded-2xl overflow-hidden relative">
                          <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                          <span className="absolute bottom-3 right-3 bg-slate-900/80 text-white font-mono text-[9px] uppercase px-2.5 py-1 rounded-full font-bold">
                            {p.category.replace("_", " ")}
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="font-display font-bold text-sm text-[#263238]">{p.title}</h4>
                          <p className="text-xs text-slate-500 leading-normal">{p.description}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 6. GET INVOLVED PAGE VIEW */}
          {currentView === "involved" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-16"
            >
              {/* Header */}
              <div className="max-w-3xl space-y-3">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  Support Our Mission
                </span>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 leading-snug">
                  Ways to Participate
                </h2>
                <p className="text-sm text-slate-500 font-medium">
                  We invite individual donors, global volunteers, and organizations to coalesce. You can sponsor materials, offer skills, or build formal partnerships.
                </p>
              </div>

              {/* Sponsoring Tiers Sub-Cards Display */}
              <div className="space-y-6">
                <h3 className="font-display font-bold text-lg text-slate-800">Support Education / Livelihood Pockets</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
                  
                  {/* Tier 1 school */}
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between items-start space-y-5">
                    <div className="space-y-3">
                      <div className="p-3 bg-emerald-50 text-[#2E7D32] rounded-2xl w-fit">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-slate-800">Sponsor School Stationery Pack</h4>
                      <p className="text-xs text-slate-500 leading-normal">
                        Provides uniforms, pens, writing portfolios, exercise pads, and textbooks for orphan children who lack access under standard settlement funding.
                      </p>
                    </div>
                    <div>
                      <span className="font-display font-extrabold text-[#2E7D32] text-xl">$10 / child</span>
                      <button
                        onClick={() => handleNavigate("donate")}
                        className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans font-semibold text-xs py-2 px-3.5 rounded-lg ml-4 cursor-pointer"
                      >
                        Sponsor Pack
                      </button>
                    </div>
                  </div>

                  {/* Tier 2 Poultry */}
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between items-start space-y-5">
                    <div className="space-y-3">
                      <div className="p-3 bg-amber-50 text-amber-700 rounded-2xl w-fit">
                        <Sprout className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-slate-800">Sponsor Family Poultry Flock</h4>
                      <p className="text-xs text-slate-500 leading-normal">
                        Outfits a widow or single-mother household with resilient laying chickens, starter grain coops, feeding booklets, and veterinarian vaccination.
                      </p>
                    </div>
                    <div>
                      <span className="font-display font-extrabold text-[#2E7D32] text-xl">$50 / family</span>
                      <button
                        onClick={() => handleNavigate("donate")}
                        className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans font-semibold text-xs py-2 px-3.5 rounded-lg ml-4 cursor-pointer"
                      >
                        Sponsor Flock
                      </button>
                    </div>
                  </div>

                  {/* Tier 3 Classrooms */}
                  <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between items-start space-y-5">
                    <div className="space-y-3">
                      <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-slate-800">Sponsor Language Literacy Classroom</h4>
                      <p className="text-xs text-slate-500 leading-normal">
                        Allocates compensation for local refugee coordinators, English dialogue pamphlets, and reading books for 2nd chance adult classes.
                      </p>
                    </div>
                    <div>
                      <span className="font-display font-extrabold text-[#2E7D32] text-xl">$100 / class module</span>
                      <button
                        onClick={() => handleNavigate("donate")}
                        className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans font-semibold text-xs py-2 px-3.5 rounded-lg ml-4 cursor-pointer"
                      >
                        Sponsor Classroom
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* Form entries row: Volunteer Application & Partnership submission */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-gray-150">
                {/* Volunteer Form */}
                <div className="lg:col-span-6 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-3 border-b border-slate-100">
                    <div className="space-y-1">
                      <h3 className="font-display font-bold text-lg text-slate-800">Volunteer Registration Form</h3>
                      <p className="text-xs text-slate-500 font-medium">Become a virtual mentor, digital coordinator, or on-site facilitator.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate("volunteer-portal")}
                      className="bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-sans font-bold text-[10px] uppercase tracking-wider px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-800 cursor-pointer whitespace-nowrap self-start sm:self-center"
                    >
                      Already registered? Login here
                    </button>
                  </div>

                  {volSuccess ? (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 flex gap-2 text-xs font-medium animate-fade-in">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Application successfully submitted!</p>
                        <p className="mt-1 text-[11px] text-emerald-700 leading-relaxed">A confirmation dispatch has been sent using Nodemailer. You can now log into your specialized dashboard using the **Volunteer Portal** menu option above with your email and chosen password!</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleVolunteerSubmit} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Your Name</label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={volName}
                            onChange={(e) => {
                              setVolName(e.target.value);
                              if (volErrors.name) setVolErrors(prev => ({ ...prev, name: "" }));
                            }}
                            placeholder="Amina Almaroof"
                            className={`w-full bg-slate-50 border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                              volErrors.name ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {volErrors.name && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {volErrors.name}</span>
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Your Email</label>
                          <input
                            type="email"
                            required
                            maxLength={100}
                            value={volEmail}
                            onChange={(e) => {
                              setVolEmail(e.target.value);
                              if (volErrors.email) setVolErrors(prev => ({ ...prev, email: "" }));
                            }}
                            placeholder="amina@example.com"
                            className={`w-full bg-slate-50 border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                              volErrors.email ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {volErrors.email && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {volErrors.email}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Phone Number (Optional)</label>
                          <input
                            type="text"
                            maxLength={20}
                            value={volPhone}
                            onChange={(e) => {
                              setVolPhone(e.target.value);
                              if (volErrors.phone) setVolErrors(prev => ({ ...prev, phone: "" }));
                            }}
                            placeholder="+254 XXX XXX XXX"
                            className={`w-full bg-slate-50 border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                              volErrors.phone ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {volErrors.phone && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {volErrors.phone}</span>
                            </p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Portal Password Setup</label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={volPassword}
                            onChange={(e) => setVolPassword(e.target.value)}
                            placeholder="Set secure password keys"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32]"
                          />
                        </div>
                      </div>

                      {/* Checkboxes interests */}
                      <div className="space-y-1.5 pt-2">
                        <label className="font-mono text-[9px] text-slate-400 uppercase font-bold block">Interests Area (Multiple selection allowed)</label>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                          {[
                            "Women Empowerment Support",
                            "Poultry Curriculum Advice",
                            "Second Chance Adult Classes",
                            "Local Peace Forums Help",
                            "Global Campaign Coordinator",
                            "Finance & Business Mentor"
                          ].map((item, idx) => (
                            <label key={idx} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={volInterests.includes(item)}
                                onChange={(e) => {
                                  let updated;
                                  if (e.target.checked) {
                                    updated = [...volInterests, item];
                                  } else {
                                    updated = volInterests.filter(i => i !== item);
                                  }
                                  setVolInterests(updated);
                                  if (updated.length > 0 && volErrors.interests) {
                                    setVolErrors(prev => ({ ...prev, interests: "" }));
                                  }
                                }}
                                className="rounded text-[#2E7D32] focus:ring-[#2E7D32]"
                              />
                              <span>{item}</span>
                            </label>
                          ))}
                        </div>
                        {volErrors.interests && (
                          <p className="text-[10px] text-red-500 font-mono mt-1 flex items-center gap-1">
                            <span>⚠️ {volErrors.interests}</span>
                          </p>
                        )}
                      </div>

                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Skills Summary / Qualifications</label>
                          <span className={`text-[9px] font-mono ${volSkills.length < 20 || volSkills.length > 1000 ? "text-red-400 font-semibold" : "text-slate-400"}`}>
                            {volSkills.length}/1000
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          required
                          maxLength={1000}
                          value={volSkills}
                          onChange={(e) => {
                            setVolSkills(e.target.value);
                            if (volErrors.skills) setVolErrors(prev => ({ ...prev, skills: "" }));
                          }}
                          placeholder="Briefly state your education background, agronomist/class experience, or community skills..."
                          className={`w-full bg-slate-50 border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                            volErrors.skills ? "border-red-400 focus:border-red-500" : "border-slate-200"
                          }`}
                        />
                        {volErrors.skills && (
                          <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                            <span>⚠️ {volErrors.skills}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white py-2.5 rounded-xl font-sans font-semibold shadow-sm cursor-pointer border border-[#2E7D32]"
                      >
                        Submit Application
                      </button>
                    </form>
                  )}
                </div>

                {/* Partnership Form */}
                <div className="lg:col-span-6 bg-slate-50 border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-lg text-[#263238]">Formal Partnership Inquiry</h3>
                    <p className="text-xs text-slate-500 font-medium">For corporate, global foundations, and allied NGOs looking to coordinate or fund larger scale blocks.</p>
                  </div>

                  {partnerSuccess ? (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 flex gap-2 text-xs font-medium animate-fade-in">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <p>{partnerSuccess}</p>
                    </div>
                  ) : (
                    <form onSubmit={handlePartnerSubmit} className="space-y-4 text-xs font-sans">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Contact Person</label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={partnerName}
                            onChange={(e) => {
                              setPartnerName(e.target.value);
                              if (partnerErrors.name) setPartnerErrors(prev => ({ ...prev, name: "" }));
                            }}
                            placeholder="Jane Shauri"
                            className={`w-full bg-white border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                              partnerErrors.name ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {partnerErrors.name && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {partnerErrors.name}</span>
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">E-mail Address</label>
                          <input
                            type="email"
                            required
                            maxLength={100}
                            value={partnerEmail}
                            onChange={(e) => {
                              setPartnerEmail(e.target.value);
                              if (partnerErrors.email) setPartnerErrors(prev => ({ ...prev, email: "" }));
                            }}
                            placeholder="jane@organization.org"
                            className={`w-full bg-white border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                              partnerErrors.email ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {partnerErrors.email && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {partnerErrors.email}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Organization / NGO / Foundation Name</label>
                        <input
                          type="text"
                          required
                          maxLength={150}
                          value={partnerOrg}
                          onChange={(e) => {
                            setPartnerOrg(e.target.value);
                            if (partnerErrors.org) setPartnerErrors(prev => ({ ...prev, org: "" }));
                          }}
                          placeholder="Shauri Livelihood Foundation"
                          className={`w-full bg-white border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                            partnerErrors.org ? "border-red-400 focus:border-red-500" : "border-slate-200"
                          }`}
                        />
                        {partnerErrors.org && (
                          <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                            <span>⚠️ {partnerErrors.org}</span>
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <label className="font-mono text-[9px] text-slate-400 uppercase font-bold">Partnership proposal / scope</label>
                          <span className={`text-[9px] font-mono ${partnerMsg.length < 30 || partnerMsg.length > 2000 ? "text-red-400 font-semibold" : "text-slate-400"}`}>
                            {partnerMsg.length}/2000
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          required
                          maxLength={2000}
                          value={partnerMsg}
                          onChange={(e) => {
                            setPartnerMsg(e.target.value);
                            if (partnerErrors.message) setPartnerErrors(prev => ({ ...prev, message: "" }));
                          }}
                          placeholder="State how you would like to collaborate, coordinate funds allocations, or supply expertise..."
                          className={`w-full bg-white border rounded-xl px-3 py-2 outline-none focus:border-[#2E7D32] ${
                            partnerErrors.message ? "border-red-400 focus:border-red-500" : "border-slate-200"
                          }`}
                        />
                        {partnerErrors.message && (
                          <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                            <span>⚠️ {partnerErrors.message}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#263238] hover:bg-slate-800 text-white py-2.5 rounded-xl font-semibold shadow-sm cursor-pointer border border-[#263238] font-sans"
                      >
                        Submit Inquire Proposal
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* 7. DONATE PAGE VIEW */}
          {currentView === "donate" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-12 animate-fade-in"
            >
              {/* Header */}
              <div className="max-w-2xl space-y-3">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  Cooperative Giving
                </span>
                <h2 className="font-display font-extrabold text-3xl text-slate-800 leading-snug">
                  Sponsor Sustainable Progress
                </h2>
                <p className="text-sm text-slate-500">
                  Select a targeted cash tier or input a custom donation. You will see instantly how your dollars buy grain bags, custom back uniform, or books.
                </p>
              </div>

              {/* Secure Checkout form */}
              <DonateForm />
            </motion.div>
          )}

          {/* 8. CONTACT PAGE VIEW */}
          {currentView === "contact" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 space-y-12"
            >
              {/* Header */}
              <div className="max-w-2xl space-y-3">
                <span className="text-[10px] uppercase font-mono text-[#2E7D32] tracking-widest font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                  Direct Correspondence
                </span>
                <h2 className="font-display font-bold text-3xl text-slate-800 leading-snug">
                  Inquire and Connect With Us
                </h2>
                <p className="text-sm text-slate-500 font-sans font-medium">
                  We answer every letter. Mail our administrative coordinators, telephone directly, or drop message forms below.
                </p>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-4">
                
                {/* Contact information details */}
                <div className="lg:col-span-5 bg-[#263238] text-white p-8 rounded-3xl flex flex-col justify-between space-y-8 relative overflow-hidden border border-slate-850">
                  <div className="space-y-6 relative z-10">
                    <h3 className="font-display font-black text-xl text-[#81C784]">SUHACO Head Office</h3>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
                      Our coordinators are situated directly inside Kakuma 3. We maintain daily operations to secure family coops and adult literal classrooms.
                    </p>

                    <div className="space-y-4 text-xs font-sans font-medium">
                      <div className="flex items-start gap-4">
                        <MapPin className="w-5 h-5 text-[#81C784] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-200">Our Address</p>
                          <p className="text-slate-400 mt-1">Kakuma 3, zone3, Block3.</p>
                          <p className="text-slate-400">Turkana County, Kenya</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <Mail className="w-5 h-5 text-[#81C784] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-200">Email Correspondence</p>
                          <a href="mailto:suhacohaverd@gmail.com" className="text-slate-400 hover:text-white mt-1 block">suhacohaverd@gmail.com</a>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <PhoneCall className="w-5 h-5 text-[#81C784] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-200">Telephone Line</p>
                          <a href="tel:+254756120172" className="text-slate-400 hover:text-white mt-1 block">+254 756 120172</a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational map guide representation */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2 relative z-10">
                    <Compass className="w-5 h-5 text-[#81C784] animate-spin-slow" />
                    <h4 className="font-display font-medium text-xs">Direct coordinates:</h4>
                    <p className="text-[10px] text-gray-400 font-mono">Location: Lat 3.7194° N, Lng 34.8631° E | Central Block 3 Hub</p>
                  </div>
                </div>

                {/* Message input fields Form */}
                <div className="lg:col-span-7 bg-white border border-gray-150 rounded-3xl p-6 sm:p-8 shadow-sm">
                  {contactSuccess ? (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-6 text-center space-y-4 max-w-md mx-auto my-8 animate-fade-in">
                      <CheckCircle2 className="w-12 h-12 text-[#2E7D32] mx-auto shrink-0" />
                      <div>
                        <h4 className="font-display font-bold text-lg text-slate-800">Inquiry Delivered</h4>
                        <p className="text-xs text-slate-500 leading-normal mt-1.5">{contactSuccess}</p>
                      </div>
                      <button
                        onClick={() => setContactSuccess(null)}
                        className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans font-semibold text-xs px-4 py-2 rounded-xl cursor-pointer"
                      >
                        Send another dispatch
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4 text-xs font-sans font-medium">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase font-bold">Your Name</label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={contactName}
                            onChange={(e) => {
                              setContactName(e.target.value);
                              if (contactErrors.name) setContactErrors(prev => ({ ...prev, name: "" }));
                            }}
                            placeholder="e.g. Halima Almaroof"
                            className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 outline-none font-sans focus:border-[#2E7D32] ${
                              contactErrors.name ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {contactErrors.name && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {contactErrors.name}</span>
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase font-bold">Email Address</label>
                          <input
                            type="email"
                            required
                            maxLength={100}
                            value={contactEmail}
                            onChange={(e) => {
                              setContactEmail(e.target.value);
                              if (contactErrors.email) setContactErrors(prev => ({ ...prev, email: "" }));
                            }}
                            placeholder="e.g. halima@example.com"
                            className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 outline-none font-sans focus:border-[#2E7D32] ${
                              contactErrors.email ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {contactErrors.email && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {contactErrors.email}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase font-bold">Phone (Optional)</label>
                          <input
                            type="text"
                            maxLength={20}
                            value={contactPhone}
                            onChange={(e) => {
                              setContactPhone(e.target.value);
                              if (contactErrors.phone) setContactErrors(prev => ({ ...prev, phone: "" }));
                            }}
                            placeholder="e.g. +254 756 120172"
                            className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 outline-none font-sans focus:border-[#2E7D32] ${
                              contactErrors.phone ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {contactErrors.phone && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {contactErrors.phone}</span>
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase font-bold">Subject Theme</label>
                          <input
                            type="text"
                            required
                            maxLength={150}
                            value={contactSubject}
                            onChange={(e) => {
                              setContactSubject(e.target.value);
                              if (contactErrors.subject) setContactErrors(prev => ({ ...prev, subject: "" }));
                            }}
                            placeholder="e.g. Inquiring on VSLA methods"
                            className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 outline-none font-sans focus:border-[#2E7D32] ${
                              contactErrors.subject ? "border-red-400 focus:border-red-500" : "border-slate-200"
                            }`}
                          />
                          {contactErrors.subject && (
                            <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                              <span>⚠️ {contactErrors.subject}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase font-bold">Detailed Mail Message</label>
                          <span className={`text-[9px] font-mono ${contactMsg.length < 20 || contactMsg.length > 1500 ? "text-red-400 font-semibold" : "text-slate-400"}`}>
                            {contactMsg.length}/1500
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          required
                          maxLength={1500}
                          value={contactMsg}
                          onChange={(e) => {
                            setContactMsg(e.target.value);
                            if (contactErrors.message) setContactErrors(prev => ({ ...prev, message: "" }));
                          }}
                          placeholder="Your message details here..."
                          className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 outline-none font-sans focus:border-[#2E7D32] ${
                            contactErrors.message ? "border-red-400 focus:border-red-500" : "border-slate-200"
                          }`}
                        />
                        {contactErrors.message && (
                          <p className="text-[10px] text-red-500 font-mono mt-0.5 flex items-center gap-1">
                            <span>⚠️ {contactErrors.message}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white py-3 border border-[#2E7D32] rounded-xl font-sans font-bold text-xs shadow-md transition-colors cursor-pointer"
                      >
                        Submit Dispatch message
                      </button>
                    </form>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {/* 9. ADMIN PANEL STAGE VIEW */}
          {currentView === "admin" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 animate-fade-in"
            >
              <AdminPanel />
            </motion.div>
          )}

          {/* 10. VOLUNTEER PORTAL */}
          {currentView === "volunteer-portal" && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="max-w-7xl mx-auto px-6 py-12 animate-fade-in"
            >
              <VolunteerPortal />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Floating Server-Side Gemini AI Chatbot assistant */}
      <GeminiAssistant />

      {/* Active page footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
