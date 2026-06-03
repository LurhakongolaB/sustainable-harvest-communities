import { useState, useEffect, FormEvent } from "react";
import { 
  Lock, Mail, CheckCircle2, XCircle, Clock, ClipboardList, 
  Check, Calendar, Award, AlertCircle, ArrowRight, User, 
  Briefcase, LogOut, CheckCircle, Flame
} from "lucide-react";
import { motion } from "motion/react";
import { VolunteerApplication, VolunteerTask } from "../types";
import { api } from "../utils/api";

type PortalState = "login" | "dashboard" | "loading";

export default function VolunteerPortal() {
  const [portalState, setPortalState] = useState<PortalState>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [volunteer, setVolunteer] = useState<VolunteerApplication | null>(null);
  const [notifMessage, setNotifMessage] = useState<string | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

  // Auto-fill logged in volunteer session from localStorage if exists
  useEffect(() => {
    const savedVol = localStorage.getItem("suhaco_volunteer_session");
    if (savedVol) {
      try {
        const parsed = JSON.parse(savedVol);
        // Refresh volunteer details from server to get accurate status & tasks list
        setPortalState("loading");
        api.volunteerLogin(parsed.email, parsed.password || "suhaco2026")
          .then(res => {
            setVolunteer(res.volunteer);
            // Save with password preserved
            localStorage.setItem("suhaco_volunteer_session", JSON.stringify({
              ...res.volunteer,
              password: parsed.password || "suhaco2026"
            }));
            setPortalState("dashboard");
          })
          .catch(() => {
            // If failed, clear stale session
            localStorage.removeItem("suhaco_volunteer_session");
            setPortalState("login");
          });
      } catch (e) {
        localStorage.removeItem("suhaco_volunteer_session");
        setPortalState("login");
      }
    }
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setPortalState("loading");

    try {
      const res = await api.volunteerLogin(email.trim(), password.trim());
      setVolunteer(res.volunteer);
      // Persist volunteer session locally
      localStorage.setItem("suhaco_volunteer_session", JSON.stringify({
        ...res.volunteer,
        password: password.trim()
      }));
      setPortalState("dashboard");
      triggerToast("Access Granted. Portal loaded.");
    } catch (err: any) {
      setAuthError(err.message || "Email address not registered or pin key incorrect.");
      setPortalState("login");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("suhaco_volunteer_session");
    setVolunteer(null);
    setPortalState("login");
    triggerToast("Signed out from Volunteer Portal.");
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: 'to_do' | 'in_progress' | 'completed') => {
    if (!volunteer) return;
    setUpdatingTaskId(taskId);
    try {
      const res = await api.updateVolunteerTaskStatus(volunteer.id, taskId, newStatus);
      // Keep password intact in local object
      const passwordPreserved = volunteer.password;
      const updatedVol = { ...res.volunteer, password: passwordPreserved };
      setVolunteer(updatedVol);
      localStorage.setItem("suhaco_volunteer_session", JSON.stringify(updatedVol));
      triggerToast(`Task moved to ${newStatus.replace('_', ' ').toUpperCase()}`);
    } catch (err: any) {
      alert(err.message || "Failed to edit task state.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const triggerToast = (msg: string) => {
    setNotifMessage(msg);
    setTimeout(() => setNotifMessage(null), 3500);
  };

  if (portalState === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
        <p className="text-sm font-sans font-medium text-slate-500 animate-pulse">Authenticating secure database nodes...</p>
      </div>
    );
  }

  if (portalState === "login") {
    return (
      <div className="max-w-md mx-auto my-8 bg-white border border-slate-100 p-8 rounded-3xl shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100">
            <Award className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-slate-800">
            Volunteer Access Portal
          </h2>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            Registered volunteers can trace their current screening status, review orientation logs, and update live project target steps.
          </p>
        </div>

        {authError && (
          <div className="bg-red-50 border border-red-100 text-red-600 rounded-2xl p-4 flex gap-2.5 items-start text-xs font-sans">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{authError}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs font-sans">
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Registered Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="registered@example.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2E7D32]"
              />
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Security Pin / Passcode
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2E7D32]"
              />
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            </div>
            <p className="text-[10px] text-slate-400 font-sans">
              💡 Registering for the first time? Choose a passcode in the signup form. Pre-existing members default to <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-600 font-bold">suhaco2026</code>.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white py-3 rounded-xl font-sans font-semibold text-sm transition-all shadow-md cursor-pointer flex justify-center items-center gap-1.5"
          >
            Authenticate Portal <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-sans text-center relative">
          <p>Have issues logging in? Contact camp operations desk at <span className="font-semibold text-slate-500 underline">support@suhaco.org</span></p>
        </div>
      </div>
    );
  }

  // Dashboard calculations
  const tasks = volunteer?.tasks || [];
  const todoTasks = tasks.filter(t => t.status === "to_do");
  const inProgressTasks = tasks.filter(t => t.status === "in_progress");
  const completedTasks = tasks.filter(t => t.status === "completed");

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-8 relative">
      
      {/* Toast Notification */}
      {notifMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2E7D32] text-white px-5 py-3 rounded-2xl shadow-xl font-sans font-semibold text-xs flex items-center gap-2 border border-emerald-600 animate-fade-in">
          <Check className="w-4 h-4" />
          {notifMessage}
        </div>
      )}

      {/* Top Banner Details */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-6 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-50 text-[#2E7D32] border border-emerald-100 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl text-slate-800 flex items-center gap-1.5">
                {volunteer?.name}
              </h1>
              <p className="text-xs text-slate-400 font-mono font-medium">Recipient ID: {volunteer?.id}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-sans font-semibold text-slate-500">Registered On</p>
            <p className="text-xs text-slate-400 font-mono font-bold">{volunteer?.date}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 px-3.5 py-1.5 rounded-lg border border-red-100 text-xs font-sans font-semibold cursor-pointer transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Core Profile Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#FAF9F6] border border-slate-150 p-4.5 rounded-2xl space-y-1">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wide text-slate-400 block">Registered Email</span>
          <span className="text-xs font-mono font-semibold text-slate-700 block truncate">{volunteer?.email}</span>
        </div>
        <div className="bg-[#FAF9F6] border border-slate-150 p-4.5 rounded-2xl space-y-1">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wide text-slate-400 block">Assigned Telephone</span>
          <span className="text-xs font-mono font-semibold text-slate-700 block">{volunteer?.phone || "Not provided"}</span>
        </div>
        <div className="bg-[#FAF9F6] border border-slate-150 p-4.5 rounded-2xl space-y-1 col-span-1">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wide text-slate-400 block">Enlisted Credentials</span>
          <p className="text-xs text-slate-600 font-sans leading-snug line-clamp-1 italic" title={volunteer?.skills}>
            "{volunteer?.skills || "N/A"}"
          </p>
        </div>
      </div>

      {/* STAGE STATUS PROGRESS TRACKER */}
      <div className="space-y-4 bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <ClipboardList className="w-56 h-56 text-white stroke-[0.5]" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full inline-block font-semibold">
            Status Watchtower
          </span>
          <h3 className="font-display font-bold text-lg">Application Integrity Audit</h3>
        </div>

        {/* The flow tracker */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-white/5 relative z-10">
          
          {/* Step 1: Pending */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-400/20">
                <Check className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-mono font-extrabold text-white">STEP 01</span>
            </div>
            <div className="border-l-2 border-emerald-500 pl-3 py-1">
              <h4 className="font-display font-semibold text-xs text-slate-100">Application Lodged</h4>
              <p className="text-[10px] text-slate-400 leading-normal">System successfully processed qualifications folder.</p>
            </div>
          </div>

          {/* Step 2: Reviewed */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <div className={`p-1.5 rounded-lg ${
                volunteer?.status !== 'pending' 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-400/20' 
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}>
                {volunteer?.status !== 'pending' ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5 text-slate-500" />}
              </div>
              <span className={`text-[11px] font-mono font-extrabold ${volunteer?.status !== 'pending' ? 'text-white' : 'text-slate-500'}`}>STEP 02</span>
            </div>
            <div className={`border-l-2 pl-3 py-1 ${volunteer?.status !== 'pending' ? 'border-emerald-500' : 'border-white/5'}`}>
              <h4 className={`font-display font-semibold text-xs ${volunteer?.status !== 'pending' ? 'text-slate-100' : 'text-slate-500'}`}>Screening Log</h4>
              <p className="text-[10px] text-slate-400 leading-normal">Operational committees verified skills placement targets.</p>
            </div>
          </div>

          {/* Step 3: Approved */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <div className={`p-1.5 rounded-lg ${
                volunteer?.status === 'approved' 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-400/20' 
                  : volunteer?.status === 'rejected'
                  ? 'bg-red-500/10 text-red-400 border border-red-400/20'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}>
                {volunteer?.status === 'approved' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : volunteer?.status === 'rejected' ? (
                  <XCircle className="w-3.5 h-3.5 text-red-500" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                )}
              </div>
              <span className={`text-[11px] font-mono font-extrabold ${volunteer?.status === 'approved' || volunteer?.status === 'rejected' ? 'text-white' : 'text-slate-500'}`}>STEP 03</span>
            </div>
            <div className={`border-l-2 pl-3 py-1 ${
              volunteer?.status === 'approved' ? 'border-emerald-500' : volunteer?.status === 'rejected' ? 'border-red-500' : 'border-white/5'
            }`}>
              <h4 className={`font-display font-semibold text-xs ${
                volunteer?.status === 'approved' ? 'text-emerald-400' : volunteer?.status === 'rejected' ? 'text-red-400' : 'text-slate-500'
              }`}>
                {volunteer?.status === 'approved' ? "Cooptation Completed" : volunteer?.status === 'rejected' ? "Decline Notification" : "In Review Queue"}
              </h4>
              <p className="text-[10px] text-slate-400 leading-normal">
                {volunteer?.status === 'approved' 
                  ? "Approved volunteer dashboard credentials fully activated." 
                  : volunteer?.status === 'rejected' 
                  ? "Application did not fulfill project parameters."
                  : "Coordination finalizing interview logs."}
              </p>
            </div>
          </div>

          {/* Step 4: Active Duty */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <div className={`p-1.5 rounded-lg ${
                volunteer?.status === 'approved' && completedTasks.length > 0
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-400/20' 
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}>
                {volunteer?.status === 'approved' && completedTasks.length > 0 ? <Check className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
              </div>
              <span className={`text-[11px] font-mono font-extrabold ${volunteer?.status === 'approved' ? 'text-white' : 'text-slate-500'}`}>STEP 04</span>
            </div>
            <div className={`border-l-2 pl-3 py-1 ${volunteer?.status === 'approved' ? 'border-amber-400' : 'border-white/5'}`}>
              <h4 className={`font-display font-semibold text-xs ${volunteer?.status === 'approved' ? 'text-amber-400 font-bold' : 'text-slate-500'}`}>Action Operations</h4>
              <p className="text-[10px] text-slate-400 leading-normal">Participate in community project tasks and track progress below.</p>
            </div>
          </div>

        </div>
      </div>

      {/* CORE ASSIGNED VOLUNTEER TASKS AREA */}
      <div className="space-y-6 pt-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#2E7D32]" />
            <h2 className="font-display font-extrabold text-lg text-slate-800">
              Assigned Community Project Tasks
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Below are standard and custom duties assigned to your record by our Coordinator Desk. Move tasks through state columns in real-time.
          </p>
        </div>

        {tasks.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-3xl p-10 text-center space-y-2">
            <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="font-sans font-bold text-sm text-slate-700">No Target Duties Seeded</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Our administrative deck hasn't published project tasks to this slot yet. Please verify your background with support leads.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
            
            {/* Column 1: TO DO */}
            <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span> To Do
                </span>
                <span className="text-[10px] font-mono bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                  {todoTasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {todoTasks.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onStatusChange={handleUpdateTaskStatus} 
                    isUpdating={updatingTaskId === task.id} 
                  />
                ))}
                {todoTasks.length === 0 && (
                  <div className="text-center py-6 text-slate-400 text-xs italic">
                    No pending tasks in queue.
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: IN PROGRESS */}
            <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-amber-150">
                <span className="text-xs font-bold text-amber-700 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> In Progress
                </span>
                <span className="text-[10px] font-mono bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                  {inProgressTasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {inProgressTasks.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onStatusChange={handleUpdateTaskStatus} 
                    isUpdating={updatingTaskId === task.id} 
                  />
                ))}
                {inProgressTasks.length === 0 && (
                  <div className="text-center py-6 text-amber-600/40 text-xs italic">
                    Drag or set a task to active status.
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: COMPLETED */}
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-emerald-150">
                <span className="text-xs font-bold text-[#2E7D32] uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2E7D32]"></span> Completed
                </span>
                <span className="text-[10px] font-mono bg-emerald-100 text-[#2E7D32] px-2 py-0.5 rounded-full font-bold">
                  {completedTasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {completedTasks.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onStatusChange={handleUpdateTaskStatus} 
                    isUpdating={updatingTaskId === task.id} 
                  />
                ))}
                {completedTasks.length === 0 && (
                  <div className="text-center py-6 text-emerald-500/40 text-xs italic">
                    完成! Keep pushing project targets.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}

// Inner Component for Task Custom Layout Card
interface TaskCardProps {
  key?: any;
  task: VolunteerTask;
  onStatusChange: (id: string, status: 'to_do' | 'in_progress' | 'completed') => void;
  isUpdating: boolean;
}

function TaskCard({ task, onStatusChange, isUpdating }: TaskCardProps) {
  return (
    <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4.5 shadow-sm space-y-3 transition-all">
      <div className="flex justify-between items-start gap-2">
        <span className="text-[9px] font-mono font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2 py-0.5 rounded-full">
          {task.category || "General"}
        </span>
        <span className="text-[9px] text-slate-400 font-mono font-semibold flex items-center gap-1">
          <Calendar className="w-3 h-3 shrink-0" /> Due: {task.dueDate}
        </span>
      </div>

      <div className="space-y-1">
        <h4 className="text-xs font-bold text-slate-800 leading-snug">{task.title}</h4>
        <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{task.description}</p>
      </div>

      <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center gap-2">
        <span className="text-[9px] text-slate-400 font-sans italic">
          Author: {task.assignedBy || "Admin"}
        </span>

        {/* Action States buttons */}
        <div className="flex items-center gap-1 truncate shrink-0">
          {task.status === "to_do" && (
            <button
              onClick={() => onStatusChange(task.id, "in_progress")}
              disabled={isUpdating}
              className="bg-amber-500 hover:bg-amber-600 text-white font-sans font-semibold text-[10px] py-1 px-2 rounded-md transition-all cursor-pointer flex items-center gap-1 border border-amber-600 disabled:opacity-50"
            >
              Start Task
            </button>
          )}

          {task.status === "in_progress" && (
            <div className="flex gap-1">
              <button
                onClick={() => onStatusChange(task.id, "to_do")}
                disabled={isUpdating}
                className="bg-slate-100 hover:bg-slate-250 text-slate-600 font-sans font-medium text-[10px] py-1 px-2 rounded-md transition-all cursor-pointer disabled:opacity-50"
              >
                Reset
              </button>
              <button
                onClick={() => onStatusChange(task.id, "completed")}
                disabled={isUpdating}
                className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans font-semibold text-[10px] py-1 px-2 rounded-md transition-all cursor-pointer flex items-center gap-1 border border-emerald-700 disabled:opacity-50"
              >
                Complete
              </button>
            </div>
          )}

          {task.status === "completed" && (
            <div className="flex gap-1 items-center">
              <span className="text-[10px] text-emerald-600 font-sans font-bold flex items-center gap-0.5">
                <CheckCircle className="w-3.5 h-3.5" /> Done
              </span>
              <button
                onClick={() => onStatusChange(task.id, "in_progress")}
                disabled={isUpdating}
                className="text-slate-440 hover:text-slate-700 text-[10px] font-sans font-medium pl-1.5 border-l border-slate-200 cursor-pointer disabled:opacity-50"
              >
                Reopen
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
