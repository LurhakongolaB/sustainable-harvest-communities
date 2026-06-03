import { useState, useEffect } from "react";
import { Users, Heart, GraduationCap, Award, Egg, PiggyBank } from "lucide-react";
import { motion } from "motion/react";
import { api } from "../utils/api";

interface IncrementCountProps {
  end: number;
  suffix?: string;
  duration?: number;
}

function RollingCounter({ end, suffix = "", duration = 1200 }: IncrementCountProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return <span className="font-display font-extrabold text-4xl text-[#2E7D32]">{count.toLocaleString()}{suffix}</span>;
}

export default function StatsSection() {
  const [stats, setStats] = useState<any | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const raw = await api.getStats();
        setStats(raw);
      } catch (err) {
        console.error("Failed to load live statistics, using defaults:", err);
      }
    }
    fetchStats();
  }, []);

  const items = [
    {
      key: "beneficiariesReached",
      label: "Beneficiaries Reached",
      endVal: stats?.beneficiariesReached ?? 1250,
      suffix: "+",
      description: "Displaced individuals equipped with tools & training inside Kakuma",
      icon: Users,
      bgColor: "bg-emerald-50",
      iconColor: "text-[#2E7D32]"
    },
    {
      key: "womenEmpowered",
      label: "Women Empowered",
      endVal: stats?.womenEmpowered ?? 420,
      suffix: "+",
      description: "Coached in financial self-reliance, leadership, and startup planning",
      icon: Heart,
      bgColor: "bg-pink-50",
      iconColor: "text-pink-600"
    },
    {
      key: "studentsSupported",
      label: "Students Supported",
      endVal: stats?.studentsSupported ?? 350,
      suffix: "+",
      description: "Orphans & vulnerable children supplied with custom uniform packs & books",
      icon: GraduationCap,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600"
    },
    {
      key: "communityLeadersTrained",
      label: "Leaders Developed",
      endVal: stats?.communityLeadersTrained ?? 75,
      suffix: "+",
      description: "Block leaders trained in peaceful dispute mediation & human advocacy",
      icon: Award,
      bgColor: "bg-orange-50",
      iconColor: "text-[#FF9800]"
    },
    {
      key: "poultryProjectsEstablished",
      label: "Poultry Coops",
      endVal: stats?.poultryProjectsEstablished ?? 110,
      suffix: "+",
      description: "Disease-resistant egg layers & starter coop packs successfully gifted",
      icon: Egg,
      bgColor: "bg-amber-50",
      iconColor: "text-amber-700"
    },
    {
      key: "vslaGroupsFormed",
      label: "Active VSLAs",
      endVal: stats?.vslaGroupsFormed ?? 18,
      suffix: "",
      description: "Village Savings groups creating secure, accessible micro-credit loops",
      icon: PiggyBank,
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <motion.div
            key={it.key}
            whileHover={{ y: -4 }}
            viewport={{ once: true }}
            className="bg-white border border-gray-100 rounded-3xl p-6 flex items-start gap-4 shadow-sm transition-all"
          >
            <div className={`p-4 rounded-2xl ${it.bgColor} ${it.iconColor}`}>
              <Icon className="w-6 h-6 shrink-0" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] tracking-widest uppercase font-mono text-slate-400 font-bold">
                {it.label}
              </p>
              <div className="flex items-baseline">
                <RollingCounter end={it.endVal} suffix={it.suffix} />
              </div>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                {it.description}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
