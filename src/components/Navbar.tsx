import { useState, useEffect } from "react";
import { Menu, X, Heart, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export default function Navbar({ currentView, onNavigate, theme, onToggleTheme }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About SUHACO" },
    { id: "what-we-do", label: "What We Do" },
    { id: "where-we-work", label: "Where We Work" },
    { id: "impact", label: "Our Impact" },
    { id: "involved", label: "Get Involved" },
    { id: "contact", label: "Contact Us" }
  ];

  const handleNavClick = (viewId: string) => {
    onNavigate(viewId);
    setIsOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-350 font-sans ${
          scrolled 
            ? "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-md border-b border-gray-100 dark:border-slate-800 py-3" 
            : "bg-white dark:bg-slate-950 py-4 border-b border-slate-150/40 dark:border-slate-800/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          
          {/* Official SUHACO Logo recreation based on input */}
          <div 
            onClick={() => handleNavClick("home")} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            {/* Visual Vector recreation of Logo from image attachments */}
            <svg viewBox="0 0 100 60" className="w-16 h-11 shrink-0">
              {/* Outer green ring orbit */}
              <ellipse 
                cx="50" 
                cy="30" 
                rx="42" 
                ry="24" 
                fill="none" 
                stroke="#2E7D32" 
                strokeWidth="4" 
              />
              {/* World Map Core Circle */}
              <circle cx="50" cy="22" r="10" fill="#2E7D32" />
              {/* Simple stylized continents inside globe overlay */}
              <path d="M 44,22 Q 47,15, 52,19 T 55,25 Q 52,28, 47,25 T 44,22" fill="#FFFFFF" />
              <path d="M 47,25 Q 49,26, 51,26 T 53,24" fill="#FFFFFF" />
              {/* Text mark label matching logo image exactly */}
              <text 
                x="50" 
                y="52" 
                textAnchor="middle" 
                fontFamily="system-ui, sans-serif" 
                fontSize="18" 
                fontWeight="900" 
                fill={theme === "dark" ? "#F8FAFC" : "#263238"} 
                letterSpacing="0.4"
              >
                SUHACO
              </text>
            </svg>

            <div className="hidden sm:block">
              <h1 className="font-display font-extrabold text-base text-slate-800 dark:text-slate-100 tracking-tight leading-none transition-colors">
                SUHACO
              </h1>
              <span className="text-[9px] font-mono tracking-wider font-bold text-slate-400 dark:text-slate-500 block mt-0.5 transition-colors">
                HARVEST COMMUNITIES
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  currentView === item.id || (item.id === "home" && currentView === "")
                    ? "text-[#2E7D32] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 font-bold"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#2E7D32] dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Action buttons */}
          <div className="flex items-center gap-2.5">
            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle visual theme"
              className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all cursor-pointer flex items-center justify-center shrink-0"
            >
              {theme === "dark" ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>

            {/* Volunteer Portal quick link */}
            <button
              onClick={() => handleNavClick("volunteer-portal")}
              className={`hidden md:block text-[10px] font-mono font-bold tracking-wider uppercase border px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors cursor-pointer ${
                currentView === "volunteer-portal"
                  ? "bg-purple-100 dark:bg-purple-950/40 border-purple-500 text-purple-705 dark:text-purple-300 font-bold"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
              }`}
            >
              Volunteer Portal
            </button>

            {/* Staff access portal quick link indicator */}
            <button
              onClick={() => handleNavClick("admin")}
              className={`hidden md:block text-[10px] font-mono font-bold tracking-wider uppercase border px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors cursor-pointer ${
                currentView === "admin"
                  ? "bg-slate-50 dark:bg-slate-800 border-[#2E7D32] dark:border-emerald-500 text-[#2E7D32] dark:text-emerald-400"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
              }`}
            >
              Staff Portal
            </button>

            {/* Bright Accent Orange Heart DONATE trigger */}
            <motion.button
              id="navbar-donate-button"
              onClick={() => handleNavClick("donate")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#FF9800] hover:bg-[#F57C00] text-white px-4 py-2.5 rounded-xl text-xs font-bold leading-none shadow-sm cursor-pointer flex items-center gap-1"
            >
              <Heart className="w-3.5 h-3.5 text-white fill-white animate-pulse" />
              <span>DONATE</span>
            </motion.button>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border border-transparent"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Floating Space padding under Navbar to avoid overlays */}
      <div className="h-20" />

      {/* Mobile Drawer (Framer Motion) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden fixed top-18 left-0 w-full bg-white dark:bg-slate-900 z-30 border-b border-gray-150 dark:border-slate-800 shadow-xl overflow-hidden"
          >
            <div className="p-4 space-y-2 border-t border-gray-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-3 text-sm font-semibold rounded-xl block cursor-pointer transition-all ${
                    currentView === item.id
                      ? "text-[#2E7D32] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                      : "text-slate-600 dark:text-slate-300 hover:text-[#2E7D32] dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                <button
                  onClick={() => {
                    onToggleTheme();
                    setIsOpen(false);
                  }}
                  className="w-full text-center text-xs font-mono font-bold tracking-wider uppercase bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer flex items-center justify-center gap-2"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>Switch to Light Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-slate-500" />
                      <span>Switch to Dark Theme</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleNavClick("volunteer-portal")}
                  className="w-full text-center text-xs font-mono font-bold tracking-wider uppercase bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 py-3 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 cursor-pointer"
                >
                  Volunteer Portal Login
                </button>

                <button
                  onClick={() => handleNavClick("admin")}
                  className="w-full text-center text-xs font-mono font-bold tracking-wider uppercase bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer"
                >
                  Staff Portal login
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
