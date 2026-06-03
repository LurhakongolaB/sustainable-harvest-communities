import React, { useState } from "react";
import { 
  Heart, Mail, Phone, MapPin, Facebook, Linkedin, Twitter, Instagram, Youtube, Send, CheckCircle2 
} from "lucide-react";
import { api } from "../utils/api";

interface FooterProps {
  onNavigate: (view: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setLoading(true);
    setMessage(null);
    try {
      const res = await api.submitNewsletter(email);
      setMessage(res.message || "Thank you for subscribing!");
      setEmail("");
    } catch (err: any) {
      setMessage(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#263238] text-gray-300 pt-16 pb-8 border-t border-slate-800 font-sans">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-slate-800">
        
        {/* SUHACO Vision intro column */}
        <div className="space-y-5">
          <div 
            onClick={() => onNavigate("home")} 
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="bg-white/10 p-2 rounded-xl border border-white/5">
              <svg viewBox="0 0 100 60" className="w-10 h-7 text-white fill-white stroke-none">
                <ellipse cx="50" cy="30" rx="42" ry="24" fill="none" stroke="#FFFFFF" strokeWidth="5" />
                <circle cx="50" cy="22" r="10" fill="#FFFFFF" />
                <text x="50" y="52" textAnchor="middle" fontFamily="sans-serif" fontSize="16" fontWeight="900" fill="#FFFFFF">SUHACO</text>
              </svg>
            </div>
            <div>
              <h4 className="font-display font-black text-lg text-white leading-none tracking-tight">SUHACO</h4>
              <span className="text-[8px] font-mono tracking-wider font-bold text-gray-400">COMMUNITIES</span>
            </div>
          </div>
          
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
            SUHACO is a community-owned, humanitarian organization dedicated to driving self-reliance, gender equality, peace circles, and educational horizons inside Kakuma Refugee Camp.
          </p>

          {/* Social Channels Coordinates */}
          <div className="flex items-center gap-3">
            {[
              { icon: Facebook, link: "https://facebook.com" },
              { icon: Twitter, link: "https://twitter.com" },
              { icon: Linkedin, link: "https://linkedin.com" },
              { icon: Instagram, link: "https://instagram.com" },
              { icon: Youtube, link: "https://youtube.com" }
            ].map((soc, idx) => {
              const Icon = soc.icon;
              return (
                <a
                  key={idx}
                  href={soc.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/5 hover:bg-white/10 hover:text-[#81C784] p-2 rounded-xl transition-all border border-white/5"
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="space-y-4">
          <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
            Quick Navigation
          </h4>
          <ul className="space-y-2 text-xs font-medium">
            {[
              { id: "home", label: "Home Base" },
              { id: "about", label: "About Who We Are" },
              { id: "where-we-work", label: "Where We Work" },
              { id: "impact", label: "Current Ground Impact" },
              { id: "involved", label: "Ways to Volunteer" },
              { id: "admin", label: "Staff Operational Board" }
            ].map((lnk) => (
              <li key={lnk.id}>
                <button
                  onClick={() => onNavigate(lnk.id)}
                  className="hover:text-white hover:underline cursor-pointer flex items-center gap-1 text-slate-400"
                >
                  <span>›</span> {lnk.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Programs Column */}
        <div className="space-y-4">
          <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
            Sectors & Pillars
          </h4>
          <ul className="space-y-2 text-xs text-slate-400 font-medium">
            {[
              { label: "Women Micro-Business & VSLA" },
              { label: "High-Nutrient Poultry Farming" },
              { label: "Climate-Smart Eco Agriculture" },
              { label: "Peacebuilding & Mediation" },
              { label: "Uniforms & School Stationeries" },
              { label: "Second Chance English Literacy" }
            ].map((prog, idx) => (
              <li key={idx}>
                <button
                  onClick={() => onNavigate("what-we-do")}
                  className="hover:text-white text-left hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>›</span> {prog.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter Signup Column */}
        <div className="space-y-4">
          <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
            Stay Mobilized
          </h4>
          <p className="text-xs text-slate-400 leading-normal">
            Subscribe to our weekly dispatch directly from Kakuma to follow families’ agricultural successes.
          </p>

          <form onSubmit={handleSubscribe} className="space-y-2.5">
            <div className="relative">
              <input
                type="email"
                placeholder="Enter email address..."
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-[#81C784] rounded-xl py-2.5 pl-4 pr-10 text-xs outline-none text-white font-sans"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-2 bg-[#2E7D32] hover:bg-[#1B5E20] text-white p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            {message && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-start gap-1.5 text-[10px] text-[#81C784] font-sans leading-normal animate-fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <p>{message}</p>
              </div>
            )}
          </form>

          {/* Quick Donate CTA */}
          <button
            onClick={() => onNavigate("donate")}
            className="w-full bg-[#FF9800] hover:bg-[#F57C00] text-white text-xs font-bold font-sans py-2.5 rounded-xl cursor-pointer flex justify-center items-center gap-1 bg-gradient-to-r from-orange-400 to-[#FF9800]"
          >
            <Heart className="w-4 h-4 fill-white text-white" /> Sponsor Our Work Now
          </button>
        </div>
      </div>

      {/* Bottom Legal bar */}
      <div className="max-w-7xl mx-auto px-6 mt-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
        
        {/* Physical coordinates and email details */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 flex-wrap text-center sm:text-left">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#81C784]" />
            <span>Kakuma 3, zone 3, Block 3. Turkana County, Kenya</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#81C784]" />
            <a href="mailto:suhacohaverd@gmail.com" className="hover:text-white">suhacohaverd@gmail.com</a>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#81C784]" />
            <a href="tel:+254756120172" className="hover:text-white">+254 756 120172</a>
          </div>
        </div>

        <div className="text-center sm:text-right font-mono text-[10px] text-slate-500">
          <p>© {new Date().getFullYear()} Sustainable Harvest Communities (SUHACO). All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
