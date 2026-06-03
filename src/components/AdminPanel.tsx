import { useState, useEffect, FormEvent } from "react";
import { 
  Lock, User, LogOut, Sliders, LayoutGrid, CheckCircle2, 
  XCircle, Clock, Trash2, Plus, Edit2, ShieldAlert, BadgeHelp, Check, Eye, ClipboardList
} from "lucide-react";
import { motion } from "motion/react";
import { Program, VolunteerApplication, DonationRecord, ContactMessage, Testimonial, ImpactStats } from "../types";
import { api, getAdminUser, getAuthToken } from "../utils/api";

export default function AdminPanel() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "stats" | "programs" | "volunteers" | "donations" | "testimonials" | "contacts" | "gallery">("overview");

  // Volunteer custom task managing states
  const [selectedVolunteerForTasks, setSelectedVolunteerForTasks] = useState<VolunteerApplication | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Special Duty");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  // Logged-in administrator details
  const [adminUser, setAdminUser] = useState<any | null>(null);

  // States for live operational datasets
  const [stats, setStats] = useState<ImpactStats>({
    beneficiariesReached: 0,
    womenEmpowered: 0,
    studentsSupported: 0,
    communityLeadersTrained: 0,
    poultryProjectsEstablished: 0,
    vslaGroupsFormed: 0,
    updatedAt: ""
  });
  const [programs, setPrograms] = useState<Program[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerApplication[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);

  // Editing forms state definitions
  const [statsForm, setStatsForm] = useState<any>({});
  const [programForm, setProgramForm] = useState<Partial<Program>>({
    title: "",
    description: "",
    category: "education",
    beneficiaries: "",
    iconName: "Activity",
    imageUrl: "",
    activities: [{ title: "", description: "" }]
  });
  const [isEditingProgramId, setIsEditingProgramId] = useState<string | null>(null);
  const [isAddingProgram, setIsAddingProgram] = useState(false);

  // New Gallery form
  const [newPhoto, setNewPhoto] = useState({
    title: "",
    description: "",
    imageUrl: "",
    category: "general"
  });

  const [notifMessage, setNotifMessage] = useState<string | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    const user = getAdminUser();
    if (token && user) {
      setIsLoggedIn(true);
      setAdminUser(user);
      loadDashboardData();
    }
  }, []);

  const loadDashboardData = async () => {
    try {
      const liveStats = await api.getStats();
      setStats(liveStats);
      setStatsForm({ ...liveStats });

      const liveProgs = await api.getPrograms();
      setPrograms(liveProgs);

      const liveVolunteers = await api.getVolunteers();
      setVolunteers(liveVolunteers);

      const liveDonations = await api.getDonations();
      setDonations(liveDonations);

      const liveTestimonials = await api.getTestimonials();
      setTestimonials(liveTestimonials);

      const liveContacts = await api.getContacts();
      setContacts(liveContacts);

      const liveGal = await api.getGallery();
      setGallery(liveGal);
    } catch (err) {
      console.error("Failed to sync some dashboard databases:", err);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const data = await api.login(email, password);
      setIsLoggedIn(true);
      setAdminUser(data.user);
      loadDashboardData();
      triggerToast("Welcome back! Dashboard session activated.");
    } catch (err: any) {
      setAuthError(err.message || "Invalid coordinator login credentials.");
    }
  };

  const handleLogout = () => {
    api.logout();
    setIsLoggedIn(false);
    setAdminUser(null);
  };

  const triggerToast = (msg: string) => {
    setNotifMessage(msg);
    setTimeout(() => setNotifMessage(null), 3000);
  };

  // --- STATISTICS ACTION ---
  const handleUpdateStats = async (e: FormEvent) => {
    e.preventDefault();
    if (adminUser?.role === 'Content Manager') {
      alert("Permission Denied: Content Managers are not authorized to edit high-level metrics.");
      return;
    }
    try {
      await api.updateStats(statsForm);
      setStats({ ...stats, ...statsForm, updatedAt: new Date().toISOString() });
      triggerToast("Impact indicators saved successfully.");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // --- PROGRAM ACTIONS ---
  const handleAddActivityField = () => {
    setProgramForm(prev => ({
      ...prev,
      activities: [...(prev.activities || []), { title: "", description: "" }]
    }));
  };

  const handleActivityChange = (index: number, field: "title" | "description", val: string) => {
    const acts = [...(programForm.activities || [])];
    acts[index][field] = val;
    setProgramForm(prev => ({ ...prev, activities: acts }));
  };

  const handleSaveProgram = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (isEditingProgramId) {
        await api.updateProgram(isEditingProgramId, programForm);
        triggerToast("Program updated cleanly.");
      } else {
        await api.createProgram(programForm);
        triggerToast("New program successfully created.");
      }
      setIsEditingProgramId(null);
      setIsAddingProgram(false);
      setProgramForm({
        title: "",
        description: "",
        category: "education",
        beneficiaries: "",
        iconName: "Activity",
        imageUrl: "",
        activities: [{ title: "", description: "" }]
      });
      const updated = await api.getPrograms();
      setPrograms(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEditProgramTrigger = (prog: Program) => {
    setIsEditingProgramId(prog.id);
    setIsAddingProgram(true);
    setProgramForm({
      title: prog.title,
      description: prog.description,
      category: prog.category,
      beneficiaries: prog.beneficiaries,
      iconName: prog.iconName,
      imageUrl: prog.imageUrl,
      activities: prog.activities && prog.activities.length > 0 ? prog.activities : [{ title: "", description: "" }]
    });
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm("Are you sure you want to delete this program?")) return;
    try {
      await api.deleteProgram(id);
      triggerToast("Program removed from catalog.");
      const updated = await api.getPrograms();
      setPrograms(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // --- VOLUNTEER ACTIONS ---
  const handleVolunteerStatus = async (id: string, newStatus: string) => {
    try {
      await api.updateVolunteerStatus(id, newStatus);
      triggerToast("Applicant status updated.");
      const updated = await api.getVolunteers();
      setVolunteers(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAssignCustomTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedVolunteerForTasks) return;
    if (!newTaskTitle || !newTaskDescription) {
      alert("Please enter a task title and description.");
      return;
    }
    try {
      const res = await api.assignCustomTask(selectedVolunteerForTasks.id, {
        title: newTaskTitle,
        description: newTaskDescription,
        category: newTaskCategory,
        dueDate: newTaskDueDate || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
        assignedBy: adminUser?.name || "Admin Coordinator"
      });
      triggerToast("Custom community task assigned successfully.");
      
      // Update selected volunteer object in state to show latest task
      setSelectedVolunteerForTasks(res.volunteer);
      
      // Refresh volunteer database lists
      const updated = await api.getVolunteers();
      setVolunteers(updated);

      // Clear form inputs
      setNewTaskTitle("");
      setNewTaskDescription("");
      setNewTaskCategory("Special Duty");
      setNewTaskDueDate("");
    } catch (err: any) {
      alert(err.message || "Failed to assign task");
    }
  };

  const handleDeleteVolunteerTask = async (taskId: string) => {
    if (!selectedVolunteerForTasks) return;
    if (!confirm("Are you sure you want to delete this volunteer task?")) return;
    try {
      const res = await api.deleteVolunteerTask(selectedVolunteerForTasks.id, taskId);
      triggerToast("Task removed successfully.");
      setSelectedVolunteerForTasks(res.volunteer);
      
      const updated = await api.getVolunteers();
      setVolunteers(updated);
    } catch (err: any) {
      alert(err.message || "Failed to delete task");
    }
  };

  // --- TESTIMONIAL ACTIONS ---
  const handleToggleTestimonialApprove = async (testi: Testimonial) => {
    try {
      await api.updateTestimonial(testi.id, { approved: !testi.approved });
      triggerToast(testi.approved ? "Testimonial is now hidden." : "Testimonial is now approved and live!");
      const updated = await api.getTestimonials();
      setTestimonials(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("Remove this testimony permanently?")) return;
    try {
      await api.deleteTestimonial(id);
      triggerToast("Testimony deleted successfully.");
      const updated = await api.getTestimonials();
      setTestimonials(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // --- CONTACT ACTIONS ---
  const handleContactStatus = async (id: string, newStatus: string) => {
    try {
      await api.updateContactStatus(id, newStatus);
      triggerToast(`Message marked as ${newStatus}.`);
      const updated = await api.getContacts();
      setContacts(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // --- GALLERY ACTIONS ---
  const handleAddPhoto = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPhoto.title || !newPhoto.imageUrl) {
      alert("Please provide the photo title and valid image path URL.");
      return;
    }
    try {
      await api.uploadGalleryPhoto(newPhoto);
      triggerToast("Gallery asset updated successfully.");
      setNewPhoto({ title: "", description: "", imageUrl: "", category: "general" });
      const updated = await api.getGallery();
      setGallery(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };


  // UN-AUTHENTICATED LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white border border-gray-100 p-8 rounded-3xl shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 bg-emerald-50 text-[#2E7D32] rounded-2xl">
            <Lock className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-slate-800">
            SUHACO Core Portal
          </h2>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            Welcome to the secure administrative system. Please supply standard coordinator security keys below.
          </p>
        </div>

        {authError && (
          <div className="bg-red-50 border border-red-100 text-red-600 rounded-2xl p-4 flex gap-2.5 items-start text-xs font-sans">
            <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p>{authError}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-slate-500 uppercase">
              Staff Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alfredbalazirelurhakongola@gmail.com"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2E7D32] font-sans"
              />
              <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-slate-500 uppercase">
              Coordinator Passkey
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2E7D32]"
              />
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white py-3 rounded-xl font-sans font-semibold text-sm transition-all shadow-md cursor-pointer mt-2"
          >
            Authenticate Coordinator
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 font-sans text-center space-y-1">
          <p>Super Admin: <span className="font-mono text-slate-600 font-semibold">alfredbalazirelurhakongola@gmail.com</span></p>
          <p>Passkey: <span className="font-mono text-slate-600 font-semibold">suhacofiles2026</span> or <span className="font-mono text-slate-600 font-semibold">suhaco2026</span></p>
        </div>
      </div>
    );
  }

  // CALCULATION SUMS FOR OVERVIEW TAB
  const totalSimulatedDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  const pendingVolunteersCount = volunteers.filter(v => v.status === "pending").length;
  const unreadMailsCount = contacts.filter(c => c.status === "unread").length;

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-md space-y-6">
      {/* Toast Notification */}
      {notifMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#2E7D32] text-white px-5 py-3 rounded-2xl shadow-2xl font-sans font-semibold text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          {notifMessage}
        </div>
      )}

      {/* Admin Top Headbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-5 border-b border-gray-100 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-extrabold text-2xl text-[#263238]">
              SUHACO Mission Control
            </h2>
            <span className="text-[10px] uppercase font-mono bg-pink-50 border border-pink-100 text-pink-700 px-2.5 py-1 rounded-full font-bold">
              {adminUser?.role}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-sans font-medium">
            Signed in as: <span className="text-[#2E7D32] font-semibold">{adminUser?.name}</span> ({adminUser?.email})
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-xs font-sans font-semibold cursor-pointer border border-red-100"
        >
          <LogOut className="w-3.5 h-3.5" /> Stop Session
        </button>
      </div>

      {/* Horizontal Tab Selection (Full responsive scroll) */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-none border-b border-gray-50">
        {[
          { id: "overview", label: "Overview" },
          { id: "stats", label: "Impact Stats" },
          { id: "programs", label: "Programs List" },
          { id: "volunteers", label: `Volunteers (${volunteers.length})` },
          { id: "donations", label: `Donations ($${totalSimulatedDonations})` },
          { id: "testimonials", label: `Testimonials (${testimonials.length})` },
          { id: "contacts", label: `Inquiries (${unreadMailsCount})` },
          { id: "gallery", label: "Gallery" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as any);
              setIsAddingProgram(false);
              setIsEditingProgramId(null);
            }}
            className={`text-xs font-sans tracking-tight font-semibold px-4 py-2.5 rounded-xl cursor-pointer shrink-0 transition-all ${
              activeTab === tab.id
                ? "bg-[#2E7D32] text-white shadow-sm"
                : "text-slate-500 hover:text-[#263238] hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ACTIVE TAB CONTENT RENDER */}

      {/* A. OVERVIEW DASHBOARD */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Simulated Funding</span>
              <p className="font-display font-extrabold text-3xl text-slate-800">${totalSimulatedDonations}</p>
              <p className="text-[11px] text-slate-500 font-sans">Contributed from online secure simulated cards</p>
            </div>
            <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Unreviewed Volunteers</span>
              <p className="font-display font-extrabold text-3xl text-slate-800">{pendingVolunteersCount}</p>
              <p className="text-[11px] text-[#FF9800] font-sans font-medium">Pending structural evaluation</p>
            </div>
            <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Unread Inquiries</span>
              <p className="font-display font-extrabold text-3xl text-slate-800">{unreadMailsCount}</p>
              <p className="text-[11px] text-red-500 font-sans font-medium">Require responses</p>
            </div>
            <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Active Programs</span>
              <p className="font-display font-extrabold text-3xl text-slate-800">{programs.length}</p>
              <p className="text-[11px] text-[#2E7D32] font-sans font-medium">Community impact programs active</p>
            </div>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 flex flex-col md:flex-row items-center gap-4 text-emerald-800">
            <LayoutGrid className="w-10 h-10 text-[#2E7D32] shrink-0" />
            <div className="space-y-1">
              <p className="font-display font-bold text-base">You are signed in as a secure administrative manager.</p>
              <p className="text-xs text-emerald-700 leading-relaxed max-w-2xl font-sans font-medium">
                You possess full authorization to modify live programs on the public website, approve testimonials, and update humanitarian impact metrics. Make sure all edits are verified and respect real ground data.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* B. IMPACT STATS CONTROL */}
      {activeTab === "stats" && (
        <form onSubmit={handleUpdateStats} className="space-y-6 max-w-2xl">
          <div className="space-y-2">
            <h3 className="font-display font-semibold text-lg text-[#263238]">Modify Website Indicators</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-sans font-medium">
              Updating these fields instantly modifies the rolling indicators in the public Dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Total Beneficiaries reached</label>
              <input
                type="number"
                value={statsForm.beneficiariesReached || 0}
                onChange={(e) => setStatsForm({ ...statsForm, beneficiariesReached: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#2E7D32]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Women empowered</label>
              <input
                type="number"
                value={statsForm.womenEmpowered || 0}
                onChange={(e) => setStatsForm({ ...statsForm, womenEmpowered: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#2E7D32]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Students supported</label>
              <input
                type="number"
                value={statsForm.studentsSupported || 0}
                onChange={(e) => setStatsForm({ ...statsForm, studentsSupported: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#2E7D32]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Community Leaders Trained</label>
              <input
                type="number"
                value={statsForm.communityLeadersTrained || 0}
                onChange={(e) => setStatsForm({ ...statsForm, communityLeadersTrained: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#2E7D32]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Poultry projects established</label>
              <input
                type="number"
                value={statsForm.poultryProjectsEstablished || 0}
                onChange={(e) => setStatsForm({ ...statsForm, poultryProjectsEstablished: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#2E7D32]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Active VSLA groups</label>
              <input
                type="number"
                value={statsForm.vslaGroupsFormed || 0}
                onChange={(e) => setStatsForm({ ...statsForm, vslaGroupsFormed: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={adminUser?.role === 'Content Manager'}
            className="bg-[#2E7D32] hover:bg-[#1B5E20] disabled:opacity-50 text-white font-sans font-semibold text-xs px-6 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
          >
            <Check className="w-4 h-4" /> Save Metric Adjustments
          </button>
        </form>
      )}

      {/* C. PROGRAMS MANAGER */}
      {activeTab === "programs" && (
        <div className="space-y-6">
          {!isAddingProgram ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                  <h3 className="font-display font-bold text-lg text-slate-800">Operational Programs Catalog</h3>
                  <p className="text-xs text-slate-500 font-sans">Manage detailed activities, image assets, and descriptions.</p>
                </div>
                <button
                  onClick={() => {
                    setIsAddingProgram(true);
                    setIsEditingProgramId(null);
                    setProgramForm({
                      title: "",
                      description: "",
                      category: "education",
                      beneficiaries: "",
                      iconName: "Activity",
                      imageUrl: "",
                      activities: [{ title: "", description: "" }]
                    });
                  }}
                  className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-4 py-2.5 rounded-xl font-sans font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add Program
                </button>
              </div>

              <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-inner bg-slate-50/50">
                <table className="w-full text-left text-xs text-slate-600 font-sans">
                  <thead className="bg-slate-100/80 font-mono text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3">Program Title</th>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3">Target Beneficiaries</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {programs.map((prog) => (
                      <tr key={prog.id} className="hover:bg-white transition-colors">
                        <td className="px-5 py-3.5 font-bold text-[#263238] max-w-xs truncate">{prog.title}</td>
                        <td className="px-5 py-3.5 capitalize font-mono text-emerald-800 font-medium">
                          {prog.category.replace("_", " ")}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500">{prog.beneficiaries}</td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          <button
                            onClick={() => handleEditProgramTrigger(prog)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-lg cursor-pointer inline-flex items-center"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProgram(prog.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-lg cursor-pointer inline-flex items-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            // Form Add / Edit
            <form onSubmit={handleSaveProgram} className="space-y-5 max-w-3xl bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <h3 className="font-display font-bold text-base text-slate-800">
                  {isEditingProgramId ? `Edit Program Details: "${programForm.title}"` : "Create New Program Module"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddingProgram(false)}
                  className="text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Program Title</label>
                  <input
                    type="text"
                    required
                    value={programForm.title || ""}
                    onChange={(e) => setProgramForm({ ...programForm, title: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                    placeholder="e.g. Clean Water and WASH Campaign"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Category Core</label>
                  <select
                    value={programForm.category || "education"}
                    onChange={(e) => setProgramForm({ ...programForm, category: e.target.value as any })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                  >
                    <option value="education">Education</option>
                    <option value="livelihood">Livelihood & Agriculture</option>
                    <option value="leadership">Leadership & Peace</option>
                    <option value="women_empowerment">Women Empowerment</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Beneficiary Segment Target</label>
                  <input
                    type="text"
                    value={programForm.beneficiaries || ""}
                    onChange={(e) => setProgramForm({ ...programForm, beneficiaries: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                    placeholder="Refugee youth, orphans under 12..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Image Asset URL</label>
                  <input
                    type="text"
                    value={programForm.imageUrl || ""}
                    onChange={(e) => setProgramForm({ ...programForm, imageUrl: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                    placeholder="Provide image link..."
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Main Program Description</label>
                <textarea
                  rows={3}
                  value={programForm.description || ""}
                  onChange={(e) => setProgramForm({ ...programForm, description: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                  placeholder="Summarize the core impact..."
                />
              </div>

              {/* Activities embedded forms */}
              <div className="space-y-3 pt-3 border-t border-slate-200">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-mono font-bold text-slate-600 uppercase">Active Curriculums / Sub-Activities</h4>
                  <button
                    type="button"
                    onClick={handleAddActivityField}
                    className="text-xs text-[#2E7D32] border border-emerald-100 bg-emerald-50 px-2 py-1 rounded hover:bg-emerald-100 cursor-pointer"
                  >
                    + Add Sub-Activity
                  </button>
                </div>

                <div className="space-y-3">
                  {programForm.activities?.map((act, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start bg-white p-3.5 rounded-xl border border-gray-150">
                      <div className="md:col-span-4 space-y-1">
                        <input
                          type="text"
                          required
                          value={act.title || ""}
                          onChange={(e) => handleActivityChange(idx, "title", e.target.value)}
                          placeholder="Activity Title (e.g. Budget Class)"
                          className="w-full bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 text-xs outline-none"
                        />
                      </div>
                      <div className="md:col-span-7 space-y-1">
                        <input
                          type="text"
                          required
                          value={act.description || ""}
                          onChange={(e) => handleActivityChange(idx, "description", e.target.value)}
                          placeholder="What does it involve?"
                          className="w-full bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 text-xs outline-none"
                        />
                      </div>
                      <div className="md:col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const filtered = (programForm.activities || []).filter((_, i) => i !== idx);
                            setProgramForm(prev => ({ ...prev, activities: filtered }));
                          }}
                          className="text-red-500 hover:text-red-700 text-xs py-1.5 px-2 font-semibold"
                        >
                          Cut
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="submit"
                  className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-5 py-2.5 rounded-xl font-sans font-semibold text-xs cursor-pointer shadow-sm"
                >
                  Save Module Changes
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingProgram(false)}
                  className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-5 py-2.5 rounded-xl font-sans font-semibold text-xs cursor-pointer"
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* D. VOLUNTEER LIST */}
      {activeTab === "volunteers" && (
        <div className="space-y-6">
          {selectedVolunteerForTasks ? (
            <div className="bg-slate-50 border border-slate-250 rounded-3xl p-6 space-y-6 animate-fade-in text-xs font-sans">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 gap-4">
                <div className="space-y-1">
                  <h3 className="font-display font-extrabold text-lg text-slate-800">
                    Community Task Manager: {selectedVolunteerForTasks.name}
                  </h3>
                  <p className="text-slate-500 font-medium">
                    Assign, track, or revoke active community projects assigned to email: <span className="text-[#2E7D32] font-semibold">{selectedVolunteerForTasks.email}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVolunteerForTasks(null)}
                  className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-xl font-semibold cursor-pointer whitespace-nowrap"
                >
                  Back to Volunteers List
                </button>
              </div>

              {/* Grid: Form (left) + Table of current (right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left: Assign New Task Form */}
                <div className="lg:col-span-5 bg-white border border-slate-150 rounded-2xl p-5 space-y-4 shadow-sm">
                  <h4 className="font-display font-bold text-sm text-slate-700 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-[#2E7D32]" />
                    Assign Custom Project Task
                  </h4>

                  <form onSubmit={handleAssignCustomTask} className="space-y-3">
                    <div className="space-y-1">
                      <label className="font-mono text-[9px] uppercase font-bold text-slate-400">Task Title</label>
                      <input
                        type="text"
                        required
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="e.g. VSLA Digital Audit Check-in"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#2E7D32]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-mono text-[9px] uppercase font-bold text-slate-400">Description</label>
                      <textarea
                        required
                        value={newTaskDescription}
                        onChange={(e) => setNewTaskDescription(e.target.value)}
                        placeholder="Describe the actionable target steps involved..."
                        rows={3}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#2E7D32] resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-mono text-[9px] uppercase font-bold text-slate-400">Category Tag</label>
                        <select
                          value={newTaskCategory}
                          onChange={(e) => setNewTaskCategory(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#2E7D32]"
                        >
                          <option value="Orientation">Orientation</option>
                          <option value="Empowerment Program">Empowerment Program</option>
                          <option value="Education Program">Education Program</option>
                          <option value="Livelihood Poultry">Livelihood Poultry</option>
                          <option value="Local Leadership">Local Leadership</option>
                          <option value="Campaign Dev">Campaign Dev</option>
                          <option value="Special Duty">Special Duty</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-mono text-[9px] uppercase font-bold text-slate-400">Due Date</label>
                        <input
                          type="date"
                          value={newTaskDueDate}
                          onChange={(e) => setNewTaskDueDate(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-[#2E7D32]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white py-2.5 rounded-xl font-sans font-semibold transition-all mt-2 cursor-pointer shadow-sm"
                    >
                      Publish Custom Task
                    </button>
                  </form>
                </div>

                {/* Right: Current Active Tasks */}
                <div className="lg:col-span-7 bg-white border border-slate-150 rounded-2xl p-5 space-y-4 shadow-sm overflow-hidden flex flex-col">
                  <h4 className="font-display font-bold text-sm text-slate-700 pb-2 border-b border-slate-100">
                    Currently Assigned Duties ({(selectedVolunteerForTasks.tasks || []).length})
                  </h4>

                  <div className="overflow-y-auto max-h-[360px] divide-y divide-slate-100 pr-1 select-none">
                    {(selectedVolunteerForTasks.tasks || []).length === 0 ? (
                      <p className="text-center text-slate-400 text-xs italic py-10">No tasks currently published under this user.</p>
                    ) : (
                      (selectedVolunteerForTasks.tasks || []).map((t: any) => (
                        <div key={t.id} className="py-3.5 flex justify-between items-start gap-4 animate-fade-in">
                          <div className="space-y-1.5 flex-1 min-w-0 text-left">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[9px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded">
                                {t.category}
                              </span>
                              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                                t.status === 'completed' ? 'bg-emerald-50 text-[#2E7D32] border-emerald-100' :
                                t.status === 'in_progress' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                'bg-slate-100 text-slate-500 border-slate-200'
                              }`}>
                                {t.status.replace('_', ' ')}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">Due: {t.dueDate}</span>
                            </div>
                            <h5 className="font-bold text-slate-800 text-xs">{t.title}</h5>
                            <p className="text-[11px] text-slate-500 font-sans leading-relaxed">{t.description}</p>
                            <p className="text-[9px] text-slate-400 font-sans italic">Assigned by: {t.assignedBy || "Admin"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteVolunteerTask(t.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-all cursor-pointer"
                            title="Revoke Task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-0.5">
                <h3 className="font-display font-medium text-lg text-slate-800">Support Volunteers Submissions</h3>
                <p className="text-xs text-slate-500">Track, assess, and assign community project tasks to skilled coordinators supporting Kakuma sectors.</p>
              </div>

              <div className="overflow-x-auto border border-gray-100 rounded-2xl bg-slate-50/50">
                <table className="w-full text-left text-xs text-slate-600 font-sans">
                  <thead className="bg-slate-100/80 font-mono text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3">Volunteer / Contact</th>
                      <th className="px-5 py-3">Interests Area</th>
                      <th className="px-5 py-3">Core Skills Summary</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Status Badge</th>
                      <th className="px-5 py-3 text-right">Action Tools</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {volunteers.map((vol) => (
                      <tr key={vol.id} className="hover:bg-white transition-colors">
                        <td className="px-5 py-3.5 space-y-0.5">
                          <p className="font-bold text-slate-800">{vol.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{vol.email}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{vol.phone}</p>
                        </td>
                        <td className="px-5 py-3.5 max-w-xs block truncate mt-3 font-medium text-emerald-800">
                          {vol.interests.join(", ")}
                        </td>
                        <td className="px-5 py-3.5 max-w-xs truncate text-slate-500">{vol.skills}</td>
                        <td className="px-5 py-3.5 font-mono text-slate-400">{vol.date}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-block border px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono font-bold rounded-full ${
                            vol.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            vol.status === 'rejected' ? 'bg-red-50 text-red-600 border-red-100' :
                            vol.status === 'reviewed' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                            'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            {vol.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => handleVolunteerStatus(vol.id, "approved")}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 p-2 rounded-lg cursor-pointer inline-flex"
                            title="Approve Alignment"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleVolunteerStatus(vol.id, "reviewed")}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-800 p-2 rounded-lg cursor-pointer inline-flex"
                            title="Mark Evaluated"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleVolunteerStatus(vol.id, "rejected")}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-lg cursor-pointer inline-flex"
                            title="Reject alignment"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setSelectedVolunteerForTasks(vol)}
                            className="bg-purple-50 hover:bg-purple-100 text-purple-800 p-2 rounded-lg cursor-pointer inline-flex"
                            title="Manage Assigned Tasks"
                          >
                            <ClipboardList className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {volunteers.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center font-medium font-sans text-slate-400 py-12">
                          No volunteer enlistment submissions found in queue.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* E. DONATION LEDGER */}
      {activeTab === "donations" && (
        <div className="space-y-4">
          <div className="space-y-0.5">
            <h3 className="font-display font-medium text-lg text-slate-800">Secure Donors Ledger</h3>
            <p className="text-xs text-slate-500">List of active financial packets simulated by web visitors. Every dollar contributes directly to refugee nutrition, uniforms, and adult classrooms.</p>
          </div>

          <div className="overflow-x-auto border border-gray-100 rounded-2xl bg-slate-50/50">
            <table className="w-full text-left text-xs text-slate-600 font-sans animate-fade-in">
              <thead className="bg-slate-100/80 font-mono text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Donor Partner</th>
                  <th className="px-5 py-3">Simulated Gift Block</th>
                  <th className="px-5 py-3">Pledge Frequency</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Impact Sector Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {donations.map((don) => (
                  <tr key={don.id} className="hover:bg-white transition-colors">
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="font-bold text-slate-800">{don.donorName}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{don.donorEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 font-display font-extrabold text-[#2E7D32] text-sm">${don.amount}</td>
                    <td className="px-5 py-3.5 capitalize font-mono text-emerald-700 font-medium">{don.frequency}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-400">{don.date}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs italic">
                      {don.comments || "Allocated for greatest immediate crop/feed need"}
                    </td>
                  </tr>
                ))}
                {donations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center font-sans font-medium text-slate-400 py-12">
                      No gift simulation lines exist in the live database yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* F. TESTIMONIALS APPROVER */}
      {activeTab === "testimonials" && (
        <div className="space-y-4">
          <div className="space-y-0.5">
            <h3 className="font-display font-medium text-lg text-slate-800">Testimonials Moderation</h3>
            <p className="text-xs text-slate-500">Verify and authorize community comments before showing them on the home feed.</p>
          </div>

          <div className="overflow-x-auto border border-gray-100 rounded-2xl bg-slate-50/50">
            <table className="w-full text-left text-xs text-slate-600 font-sans">
              <thead className="bg-slate-100/80 font-mono text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Advocate Name / Context</th>
                  <th className="px-5 py-3">Quote Content Message</th>
                  <th className="px-5 py-3">Placement Date</th>
                  <th className="px-5 py-3">Moderation Feed State</th>
                  <th className="px-5 py-3 text-right">Moderations Panel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {testimonials.map((testi) => (
                  <tr key={testi.id} className="hover:bg-white transition-colors">
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="font-bold text-slate-800">{testi.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{testi.context}</p>
                    </td>
                    <td className="px-5 py-3.5 max-w-sm text-slate-600 leading-normal italic text-xs">
                      "{testi.quote}"
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-400">{testi.date}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block border px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono font-bold rounded-full ${
                        testi.approved ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {testi.approved ? "Live on Site" : "Hidden / Offline"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5">
                      <button
                        onClick={() => handleToggleTestimonialApprove(testi)}
                        className={`p-2 rounded-lg cursor-pointer inline-flex items-center text-xs font-semibold ${
                          testi.approved ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {testi.approved ? "Hide Feed" : "Approve & Show"}
                      </button>
                      <button
                        onClick={() => handleDeleteTestimonial(testi.id)}
                        className="bg-slate-50 hover:bg-slate-150 border border-slate-200 text-slate-700 p-2 rounded-lg cursor-pointer inline-flex items-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* G. INBOX MESSAGES */}
      {activeTab === "contacts" && (
        <div className="space-y-4">
          <div className="space-y-0.5">
            <h3 className="font-display font-medium text-lg text-slate-800">Humanitarian Inquiry inbox</h3>
            <p className="text-xs text-slate-500">Read and manage general contact form submissions delivered to suhacohaverd@gmail.com.</p>
          </div>

          <div className="overflow-x-auto border border-gray-100 rounded-2xl bg-slate-50/50">
            <table className="w-full text-left text-xs text-slate-600 font-sans">
              <thead className="bg-slate-100/80 font-mono text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Inquirer Details</th>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Message Content Details</th>
                  <th className="px-5 py-3">Receipt Chrono</th>
                  <th className="px-5 py-3">Mail State</th>
                  <th className="px-5 py-3 text-right">Interactive Checks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {contacts.map((c) => (
                  <tr key={c.id} className="hover:bg-white transition-colors">
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="font-bold text-slate-800">{c.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{c.email}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{c.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#263238] max-w-xs block truncate mt-3">{c.subject}</td>
                    <td className="px-5 py-3.5 max-w-xs text-slate-500 text-xs text-wrap leading-relaxed">{c.message}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-400">{c.date ? new Date(c.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : ""}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block border px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono font-bold rounded-full ${
                        c.status === 'read' ? 'bg-slate-55 text-slate-700 border-slate-200' :
                        c.status === 'answered' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' :
                        'bg-red-50 text-red-600 border-red-100 font-semibold animate-pulse'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5">
                      <button
                        onClick={() => handleContactStatus(c.id, "read")}
                        className="bg-slate-100 hover:bg-slate-250 text-slate-800 font-sans font-semibold text-[10px] px-2.5 py-1 rounded cursor-pointer border border-slate-200"
                      >
                        Mark Read
                      </button>
                      <button
                        onClick={() => handleContactStatus(c.id, "answered")}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-sans font-semibold text-[10px] px-2.5 py-1 rounded cursor-pointer border border-emerald-100"
                      >
                        Mark Answered
                      </button>
                    </td>
                  </tr>
                ))}
                {contacts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center font-medium font-sans text-slate-400 py-12">
                      Inbox queue is currently empty.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* H. GALLERY MANAGER */}
      {activeTab === "gallery" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl space-y-4">
            <h3 className="font-display font-bold text-base text-slate-800">Publish Gallery Asset</h3>
            <p className="text-xs text-slate-500 leading-normal">Instantly append community activity images to the public Impact Gallery stream.</p>
            
            <form onSubmit={handleAddPhoto} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Image Title</label>
                <input
                  type="text"
                  required
                  value={newPhoto.title}
                  onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                  placeholder="e.g. VSLA Training Circle"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Description</label>
                <input
                  type="text"
                  value={newPhoto.description}
                  onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
                  placeholder="What is happening in the picture?"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Operational Sector Category</label>
                <select
                  value={newPhoto.category}
                  onChange={(e) => setNewPhoto({ ...newPhoto, category: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#2E7D32] capitalize"
                >
                  <option value="women_empowerment">Women Empowerment</option>
                  <option value="livelihood">Livelihoods & Crops</option>
                  <option value="education">School Support & Adults</option>
                  <option value="leadership">Mediators & Forums</option>
                  <option value="general">General / Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-500 uppercase">Unsplash/Direct Image URL Path</label>
                <input
                  type="text"
                  required
                  value={newPhoto.imageUrl}
                  onChange={(e) => setNewPhoto({ ...newPhoto, imageUrl: e.target.value })}
                  placeholder="Paste direct https link..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer shadow-sm"
              >
                Upload Public Asset
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-3">
            <h4 className="font-mono text-xs font-bold text-slate-500 uppercase">Active Photos ({gallery.length})</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {gallery.map((p) => (
                <div key={p.id} className="relative rounded-xl overflow-hidden group shadow-sm bg-white border border-gray-100 flex flex-col justify-between p-2">
                  <div className="w-full h-24 rounded-lg overflow-hidden relative">
                    <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 right-1 font-mono text-[8px] bg-slate-900/80 text-white px-1.5 py-0.5 rounded uppercase">
                      {p.category.split("_")[0]}
                    </span>
                  </div>
                  <div className="pt-2 text-[10px] text-slate-700">
                    <p className="font-bold truncate">{p.title}</p>
                    <p className="text-slate-400 font-mono mt-0.5">{p.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
