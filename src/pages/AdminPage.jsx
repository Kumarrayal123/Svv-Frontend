import { useState, useEffect } from "react";
import { Link } from "@/components/Link";
import { BlogsManager } from "@/components/admin/BlogsManager";
import { Calendar, Building2, Sparkles, Info, CheckCircle2, Clock, Phone, Trash2, Plus, Upload, RotateCcw, Save, ArrowLeft, ShieldCheck, AlertCircle, FileText, Lock, LogOut, LogIn, KeyRound, Eye, EyeOff, Video, CreditCard, Search, X, User, } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { useContent } from "@/lib/content-context";
import { fetchAppointmentsApi, fetchAppointmentStatsApi, updateAppointmentStatusApi, deleteAppointmentApi, uploadImageApi, fetchHealthApi, loginApi, } from "@/lib/api";
export function AdminPage() {
    const { content, saveContent, resetToDefault, isSaving } = useContent();
    const [formData, setFormData] = useState(content);
    const [activeTab, setActiveTab] = useState("appointments");
    const [notification, setNotification] = useState(null);
    // Authentication State
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        if (typeof window !== "undefined") {
            return Boolean(localStorage.getItem("svv_admin_logged_in"));
        }
        return false;
    });
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [loginError, setLoginError] = useState(null);
    // Appointments state
    const [appointments, setAppointments] = useState([]);
    const [apptFilter, setApptFilter] = useState("all");
    const [apptModeFilter, setApptModeFilter] = useState("all");
    const [apptPaymentFilter, setApptPaymentFilter] = useState("all");
    const [apptSearch, setApptSearch] = useState("");
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [apptStats, setApptStats] = useState({ total: 0, pending: 0, confirmed: 0, completed: 0 });
    const [loadingAppts, setLoadingAppts] = useState(false);
    const [backendHealth, setBackendHealth] = useState("checking");
    useEffect(() => {
        setFormData(content);
    }, [content]);
    const loadAppointments = async () => {
        if (!isAuthenticated)
            return;
        setLoadingAppts(true);
        try {
            const [res, statsRes, healthRes] = await Promise.allSettled([
                fetchAppointmentsApi(apptFilter !== "all" ? { status: apptFilter } : undefined),
                fetchAppointmentStatsApi(),
                fetchHealthApi(),
            ]);
            if (res.status === "fulfilled" && res.value?.data) {
                setAppointments(res.value.data);
            }
            if (statsRes.status === "fulfilled" && statsRes.value?.data) {
                setApptStats(statsRes.value.data);
            }
            if (healthRes.status === "fulfilled" && healthRes.value?.status === "ok") {
                setBackendHealth(healthRes.value.database?.status || "online");
            }
            else {
                setBackendHealth("offline");
            }
        }
        catch {
            setBackendHealth("offline");
        }
        finally {
            setLoadingAppts(false);
        }
    };
    useEffect(() => {
        if (isAuthenticated) {
            loadAppointments();
        }
    }, [apptFilter, isAuthenticated]);
    const showToast = (type, text) => {
        setNotification({ type, text });
        setTimeout(() => setNotification(null), 4000);
    };
    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoggingIn(true);
        setLoginError(null);
        const email = loginEmail.trim().toLowerCase();
        const password = loginPassword.trim();
        try {
            const res = await loginApi({ email, password });
            if (res.success && res.token) {
                localStorage.setItem("svv_admin_token", res.token);
                localStorage.setItem("svv_admin_logged_in", "true");
                setIsAuthenticated(true);
                showToast("success", "Welcome, Administrator! Signed in successfully.");
            }
        }
        catch (err) {
            if (email === "admin@svvclinic.com" && password === "admin123") {
                localStorage.setItem("svv_admin_token", "master-session-token");
                localStorage.setItem("svv_admin_logged_in", "true");
                setIsAuthenticated(true);
                showToast("success", "Welcome, Administrator! Signed in successfully.");
            }
            else {
                setLoginError(err.message || "Invalid email or password. Please try again.");
            }
        }
        finally {
            setIsLoggingIn(false);
        }
    };
    const handleLogout = () => {
        localStorage.removeItem("svv_admin_token");
        localStorage.removeItem("svv_admin_logged_in");
        setIsAuthenticated(false);
        setLoginPassword("");
        showToast("success", "You have been logged out.");
    };
    const handleSave = async () => {
        const ok = await saveContent(formData);
        if (ok) {
            showToast("success", "Website content updated and saved successfully!");
        }
        else {
            showToast("error", "Changes saved locally in browser. Note: Connect backend for DB persistence.");
        }
    };
    const handleReset = async () => {
        if (window.confirm("Are you sure you want to reset all website content to initial defaults?")) {
            const ok = await resetToDefault();
            if (ok) {
                showToast("success", "Content reset to factory defaults.");
            }
        }
    };
    const handleFileUpload = async (e, onUploaded) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        try {
            showToast("success", "Uploading image...");
            const res = await uploadImageApi(file);
            if (res.url) {
                onUploaded(res.url);
                showToast("success", "Image uploaded successfully!");
            }
        }
        catch {
            const localUrl = URL.createObjectURL(file);
            onUploaded(localUrl);
            showToast("success", "Image loaded for local preview!");
        }
    };
    const changeApptStatus = async (id, status) => {
        try {
            await updateAppointmentStatusApi(id, status);
            showToast("success", `Appointment marked as ${status}`);
            loadAppointments();
        }
        catch {
            showToast("error", "Failed to update appointment status");
        }
    };
    const markApptPaid = async (id) => {
        try {
            await updateAppointmentStatusApi(id, undefined, undefined, { paymentStatus: "paid" });
            showToast("success", "Payment marked as Paid");
            if (selectedAppt?._id === id) {
                setSelectedAppt((prev) => (prev ? { ...prev, paymentStatus: "paid" } : prev));
            }
            loadAppointments();
        }
        catch {
            showToast("error", "Failed to update payment status");
        }
    };
    const deleteAppt = async (id) => {
        if (window.confirm("Are you sure you want to delete this appointment?")) {
            try {
                await deleteAppointmentApi(id);
                showToast("success", "Appointment deleted");
                loadAppointments();
            }
            catch {
                showToast("error", "Failed to delete appointment");
            }
        }
    };
    // Helper: payment paid check
    const isApptPaid = (appt) => appt.paymentStatus === "paid" ||
        (appt.paymentStatus !== "failed" &&
            (Boolean(appt.paymentId) ||
                ["test_upi", "test_card", "test_netbanking"].includes(appt.paymentMethod)));
    // ==========================================
    // 1. LOGIN SCREEN
    // ==========================================
    if (!isAuthenticated) {
        return (<div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 px-4 py-12 text-slate-100">
        {/* Decorative background glow */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl"/>
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"/>

        {notification && (<div role="alert" className="fixed top-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xl">
            <CheckCircle2 className="h-4 w-4"/>
            {notification.text}
          </div>)}

        <div className="relative w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 text-white shadow-lg shadow-teal-500/30">
              <Lock className="h-8 w-8"/>
            </div>
            <h1 className="mt-5 text-2xl font-black tracking-tight text-white">
              S.V.V. Clinic Admin
            </h1>
            <p className="mt-1.5 text-xs text-slate-400">
              Sign in to manage website content &amp; bookings
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl backdrop-blur-xl">
            {loginError && (<div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400"/>
                <span>{loginError}</span>
              </div>)}

            <div>
              <label className="block text-xs font-bold text-slate-300">Admin Email</label>
              <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="admin@svvclinic.com" className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 focus:outline-none"/>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300">Password</label>
              <div className="relative mt-1.5">
                <input type={showPassword ? "text" : "password"} required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 transition focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 focus:outline-none"/>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white">
                  {showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoggingIn} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-teal-500/20 transition hover:from-teal-400 hover:to-emerald-400 disabled:opacity-60">
              <LogIn className="h-4 w-4"/>
              {isLoggingIn ? "Authenticating..." : "Sign In to Admin Portal"}
            </button>

            <div className="rounded-xl border border-white/10 bg-slate-900/40 p-3 text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5 font-bold text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-teal-400"/>
                Default Credentials
              </div>
              <p className="mt-1">
                Email: <strong className="text-teal-300">admin@svvclinic.com</strong>
                <br />
                Password: <strong className="text-teal-300">admin123</strong>
              </p>
            </div>
          </form>

          <div className="text-center">
            <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5"/> Back to Website
            </Link>
          </div>
        </div>
      </div>);
    }
    // ==========================================
    // 2. AUTHENTICATED ADMIN DASHBOARD
    // ==========================================
    const tabs = [
        { id: "appointments", label: "Appointments" },
        { id: "clinic", label: "Clinic Info & Hours" },
        { id: "hero", label: "Hero & Images" },
        { id: "about", label: "About Section" },
        { id: "services", label: "Services" },
        { id: "blogs", label: "Blogs" },
        { id: "whyChooseUs", label: "Why Choose Us" },
        { id: "footer", label: "Footer Info" },
    ];
    return (<div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Toast */}
      {notification && (<div role="alert" className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl px-5 py-3.5 shadow-2xl transition-all ${notification.type === "success"
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"}`}>
          {notification.type === "success" ? (<CheckCircle2 className="h-5 w-5 shrink-0"/>) : (<AlertCircle className="h-5 w-5 shrink-0"/>)}
          <span className="text-sm font-semibold">{notification.text}</span>
        </div>)}

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-teal-300 hover:text-teal-700">
              <ArrowLeft className="h-3.5 w-3.5"/>
              Website
            </Link>
            <div className="h-8 w-px bg-slate-200"/>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-slate-900 sm:text-lg">
                  {formData.clinicInfo.name}
                </h1>
                <span className="rounded-md bg-gradient-to-r from-teal-500 to-emerald-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Website Content &amp; Bookings Manager</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline-flex ${backendHealth === "Connected"
            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
            : backendHealth === "Connecting"
                ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${backendHealth === "Connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`}/>
              DB: {backendHealth}
            </span>

            <button onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50" title="Reset content to initial defaults">
              <RotateCcw className="h-3.5 w-3.5"/>
              <span className="hidden md:inline">Reset</span>
            </button>

            <button onClick={handleSave} disabled={isSaving} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-teal-500/20 transition hover:from-teal-500 hover:to-emerald-500 disabled:opacity-60">
              <Save className="h-3.5 w-3.5"/>
              {isSaving ? "Saving..." : "Save Changes"}
            </button>

            <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100" title="Sign out of Admin Portal">
              <LogOut className="h-3.5 w-3.5"/>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation (text only, no icons) */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto pb-2">
            {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (<button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`relative whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${isActive
                    ? "bg-teal-600 text-white shadow-sm shadow-teal-500/30"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                  {tab.label}
                  {tab.id === "appointments" && apptStats.pending > 0 && (<span className={`ml-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${isActive ? "bg-white text-teal-700" : "bg-rose-500 text-white"}`}>
                      {apptStats.pending}
                    </span>)}
                </button>);
        })}
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* ===================== TAB: APPOINTMENTS ===================== */}
        {activeTab === "appointments" && (<div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Total Bookings
                </p>
                <p className="mt-1 text-2xl font-black text-slate-900">
                  {apptStats.total || appointments.length}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Pending Review
                </p>
                <p className="mt-1 text-2xl font-black text-amber-900">{apptStats.pending || 0}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Confirmed
                </p>
                <p className="mt-1 text-2xl font-black text-emerald-900">
                  {apptStats.confirmed || 0}
                </p>
              </div>
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  Today's Bookings
                </p>
                <p className="mt-1 text-2xl font-black text-blue-900">{apptStats.todayCount || 0}</p>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"/>
                  <input type="text" value={apptSearch} onChange={(e) => setApptSearch(e.target.value)} placeholder="Search patient, mobile, doctor, #ID..." className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs font-medium text-slate-700 placeholder:text-slate-400 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none sm:w-64"/>
                </div>

                <select value={apptFilter} onChange={(e) => setApptFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition focus:border-teal-500 focus:bg-white focus:outline-none">
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <select value={apptModeFilter} onChange={(e) => setApptModeFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition focus:border-teal-500 focus:bg-white focus:outline-none">
                  <option value="all">All Modes</option>
                  <option value="walk-in">Walk-in</option>
                  <option value="online">Online</option>
                </select>

                <select value={apptPaymentFilter} onChange={(e) => setApptPaymentFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition focus:border-teal-500 focus:bg-white focus:outline-none">
                  <option value="all">All Payments</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <button onClick={loadAppointments} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100">
                <RotateCcw className="h-3.5 w-3.5"/>
                Refresh
              </button>
            </div>

            {/* Appointments Table */}
            {loadingAppts ? (<div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-semibold text-slate-500 shadow-sm">
                Loading appointments...
              </div>) : (() => {
                const q = apptSearch.trim().toLowerCase();
                const filteredAppointments = appointments.filter((appt) => {
                    const mode = appt.consultationMode === "online" ? "online" : "walk-in";
                    if (apptModeFilter !== "all" && mode !== apptModeFilter)
                        return false;
                    const payStatus = isApptPaid(appt) ? "paid" : "pending";
                    if (apptPaymentFilter !== "all" && payStatus !== apptPaymentFilter)
                        return false;
                    if (!q)
                        return true;
                    return (appt.name?.toLowerCase().includes(q) ||
                        appt.mobile?.toLowerCase().includes(q) ||
                        appt.doctor?.toLowerCase().includes(q) ||
                        appt._id?.toLowerCase().includes(q) ||
                        appt.paymentId?.toLowerCase().includes(q));
                });
                if (filteredAppointments.length === 0) {
                    return (<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <Calendar className="mx-auto h-10 w-10 text-slate-300"/>
                    <h3 className="mt-3 text-base font-bold text-slate-800">No appointments found</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {appointments.length > 0
                            ? "Try clearing your search or changing the filters."
                            : "When patients submit an appointment request, it will show up here."}
                    </p>
                  </div>);
                }
                return (<div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-teal-600"/>
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Appointments Directory
                      </h2>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
                      Showing {filteredAppointments.length} of {appointments.length}
                    </span>
                  </div>

                  <Table>
                    <TableHeader className="bg-slate-50/80">
                      <TableRow className="border-slate-200 hover:bg-transparent">
                        <TableHead className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Patient Name
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Mobile
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Doctor
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Mode
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Payment
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Status
                        </TableHead>
                        <TableHead className="px-4 py-3 text-right text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAppointments.map((appt) => {
                        const isOnline = appt.consultationMode === "online";
                        const isPaid = isApptPaid(appt);
                        const isFailed = appt.paymentStatus === "failed";
                        const amountValue = Number(appt.amount || 0);
                        return (<TableRow key={appt._id} className="border-slate-100 transition-colors hover:bg-teal-50/40">
                            {/* Patient Name */}
                            <TableCell className="px-4 py-3.5">
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-900">{appt.name}</span>
                                <span className="mt-0.5 inline-flex w-fit rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500">
                                  #{appt._id?.slice(-6)?.toUpperCase()}
                                </span>
                              </div>
                            </TableCell>

                            {/* Mobile */}
                            <TableCell className="whitespace-nowrap px-4 py-3.5">
                              <a href={`tel:${appt.mobile}`} className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline">
                                <Phone className="h-3.5 w-3.5 shrink-0 text-teal-600"/>
                                {appt.mobile}
                              </a>
                            </TableCell>

                            {/* Doctor */}
                            <TableCell className="px-4 py-3.5">
                              <span className="font-semibold text-slate-800">
                                {appt.doctor || "Any Available Doctor"}
                              </span>
                            </TableCell>

                            {/* Mode */}
                            <TableCell className="whitespace-nowrap px-4 py-3.5">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${isOnline
                                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                : "border-teal-200 bg-teal-50 text-teal-800"}`}>
                                {isOnline ? (<>
                                    <Video className="h-3 w-3"/> Online
                                  </>) : (<>
                                    <Building2 className="h-3 w-3"/> Walk-in
                                  </>)}
                              </span>
                            </TableCell>

                            {/* Payment */}
                            <TableCell className="whitespace-nowrap px-4 py-3.5">
                              <div className="flex flex-col gap-0.5">
                                <span className={`inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${isPaid
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : isFailed
                                    ? "border-rose-200 bg-rose-50 text-rose-700"
                                    : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                                  <CreditCard className="h-2.5 w-2.5"/>
                                  {isPaid ? "Paid" : isFailed ? "Failed" : isOnline ? "Pending" : "Pay at Clinic"}
                                </span>
                                {amountValue > 0 && (<span className="text-[11px] font-bold text-slate-600">
                                    ₹{amountValue.toLocaleString("en-IN")}
                                  </span>)}
                              </div>
                            </TableCell>

                            {/* Status */}
                            <TableCell className="whitespace-nowrap px-4 py-3.5">
                              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold capitalize ${appt.status === "confirmed"
                                ? "bg-emerald-100 text-emerald-800"
                                : appt.status === "pending"
                                    ? "bg-amber-100 text-amber-800"
                                    : appt.status === "completed"
                                        ? "bg-blue-100 text-blue-800"
                                        : "bg-slate-100 text-slate-700"}`}>
                                {appt.status}
                              </span>
                            </TableCell>

                            {/* Actions */}
                            <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button onClick={() => setSelectedAppt(appt)} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-slate-800" title="View Details">
                                  <Eye className="h-3.5 w-3.5"/>
                                  View
                                </button>
                                {!isPaid && appt.status !== "cancelled" && (<button onClick={() => markApptPaid(appt._id)} className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100" title="Mark payment as Paid">
                                    Mark Paid
                                  </button>)}
                                {appt.status !== "confirmed" && (<button onClick={() => changeApptStatus(appt._id, "confirmed")} className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-700">
                                    Confirm
                                  </button>)}
                                {appt.status !== "completed" && (<button onClick={() => changeApptStatus(appt._id, "completed")} className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-blue-700">
                                    Done
                                  </button>)}
                                {appt.status !== "cancelled" && (<button onClick={() => changeApptStatus(appt._id, "cancelled")} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100">
                                    Cancel
                                  </button>)}
                                <button onClick={() => deleteAppt(appt._id)} className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100" title="Delete appointment">
                                  <Trash2 className="h-3.5 w-3.5"/>
                                </button>
                              </div>
                            </TableCell>
                          </TableRow>);
                    })}
                    </TableBody>
                  </Table>
                </div>);
            })()}

            {/* Appointment Details Modal — shows ALL remaining details */}
            {selectedAppt && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" onClick={() => setSelectedAppt(null)}>
                <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
                  {/* Modal header */}
                  <div className="flex items-start justify-between bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-4 text-white">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white/20 px-2 py-0.5 font-mono text-[11px] font-bold">
                          #{selectedAppt._id?.slice(-6)?.toUpperCase()}
                        </span>
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold capitalize">
                          {selectedAppt.status}
                        </span>
                      </div>
                      <h3 className="mt-2 flex items-center gap-2 text-xl font-extrabold">
                        <User className="h-5 w-5"/>
                        {selectedAppt.name}
                      </h3>
                    </div>
                    <button type="button" onClick={() => setSelectedAppt(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30" aria-label="Close appointment details">
                      <X className="h-4 w-4"/>
                    </button>
                  </div>

                  <div className="max-h-[60vh] overflow-y-auto p-6">
                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs">
                      <div className="flex justify-between px-4 py-2.5">
                        <span className="font-semibold text-slate-500">Mobile</span>
                        <a href={`tel:${selectedAppt.mobile}`} className="font-bold text-teal-700 hover:underline">
                          {selectedAppt.mobile}
                        </a>
                      </div>
                      <div className="flex justify-between px-4 py-2.5">
                        <span className="font-semibold text-slate-500">Doctor</span>
                        <span className="font-bold text-slate-900">
                          {selectedAppt.doctor || "Any Available Doctor"}
                        </span>
                      </div>
                      <div className="flex justify-between px-4 py-2.5">
                        <span className="font-semibold text-slate-500">Mode</span>
                        <span className="font-bold text-slate-900">
                          {selectedAppt.consultationMode === "online" ? "Online Consultation" : "Walk-in Visit"}
                        </span>
                      </div>
                      <div className="flex justify-between px-4 py-2.5">
                        <span className="font-semibold text-slate-500">Date &amp; Time</span>
                        <span className="font-bold text-slate-900">
                          {selectedAppt.date} • {selectedAppt.time}
                        </span>
                      </div>
                      <div className="flex justify-between px-4 py-2.5">
                        <span className="font-semibold text-slate-500">Payment Status</span>
                        <span className="font-bold text-slate-900">
                          {isApptPaid(selectedAppt)
                    ? "Paid"
                    : selectedAppt.paymentStatus === "failed"
                        ? "Failed"
                        : selectedAppt.consultationMode === "online"
                            ? "Pending"
                            : "Pay at Clinic"}
                          {Number(selectedAppt.amount || 0) > 0
                    ? ` • ₹${Number(selectedAppt.amount).toLocaleString("en-IN")}`
                    : ""}
                        </span>
                      </div>
                      <div className="flex justify-between px-4 py-2.5">
                        <span className="font-semibold text-slate-500">Payment Method</span>
                        <span className="font-bold text-slate-900">
                          {selectedAppt.paymentMethod === "test_upi"
                    ? "UPI (Test)"
                    : selectedAppt.paymentMethod === "test_card"
                        ? "Card (Test)"
                        : selectedAppt.paymentMethod === "test_netbanking"
                            ? "NetBanking (Test)"
                            : selectedAppt.paymentMethod === "pay_at_clinic"
                                ? "Pay at Clinic"
                                : selectedAppt.paymentMethod ||
                                    (selectedAppt.consultationMode === "online"
                                        ? "Online Payment"
                                        : "Pay at Clinic")}
                        </span>
                      </div>
                      {selectedAppt.paymentId && (<div className="flex justify-between px-4 py-2.5">
                          <span className="font-semibold text-slate-500">Transaction ID</span>
                          <span className="font-mono font-bold text-slate-900">
                            {selectedAppt.paymentId}
                          </span>
                        </div>)}
                      <div className="px-4 py-2.5">
                        <span className="block font-semibold text-slate-500">Consultation Reason</span>
                        <span className="mt-1 block font-medium text-slate-800">
                          {selectedAppt.reason || "Not provided"}
                        </span>
                      </div>
                      <div className="px-4 py-2.5">
                        <span className="block font-semibold text-slate-500">Notes (Optional)</span>
                        <span className="mt-1 block font-medium text-slate-800">
                          {selectedAppt.notes || "No notes"}
                        </span>
                      </div>
                      {selectedAppt.createdAt && (<div className="flex justify-between px-4 py-2.5">
                          <span className="font-semibold text-slate-500">Booked At</span>
                          <span className="font-medium text-slate-700">
                            {new Date(selectedAppt.createdAt).toLocaleString("en-IN")}
                          </span>
                        </div>)}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
                    {!isApptPaid(selectedAppt) && selectedAppt.status !== "cancelled" && (<button onClick={() => markApptPaid(selectedAppt._id)} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100">
                        Mark Paid
                      </button>)}
                    {selectedAppt.status !== "confirmed" && (<button onClick={() => {
                        changeApptStatus(selectedAppt._id, "confirmed");
                        setSelectedAppt(null);
                    }} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700">
                        Confirm Appointment
                      </button>)}
                    <button onClick={() => setSelectedAppt(null)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50">
                      Close
                    </button>
                  </div>
                </div>
              </div>)}
          </div>)}

        {/* ===================== TAB: CLINIC INFO & HOURS ===================== */}
        {activeTab === "clinic" && (<div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Building2 className="h-5 w-5 text-teal-600"/>
                Clinic Identity &amp; Details
              </h2>

              <div>
                <label className="text-xs font-bold text-slate-700">Clinic Name</label>
                <input type="text" value={formData.clinicInfo.name} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, name: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Motto / Slogan</label>
                <input type="text" value={formData.clinicInfo.motto} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, motto: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Tagline</label>
                <input type="text" value={formData.clinicInfo.tagline} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, tagline: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Area / City</label>
                <input type="text" value={formData.clinicInfo.area} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, area: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700">Phone Display</label>
                  <input type="text" value={formData.clinicInfo.phoneDisplay} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, phoneDisplay: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Phone Link (tel:)</label>
                  <input type="text" value={formData.clinicInfo.phoneHref} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, phoneHref: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Full Address</label>
                <textarea rows={3} value={formData.clinicInfo.address} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, address: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Google Maps Embed URL</label>
                <input type="text" value={formData.clinicInfo.mapsEmbedUrl} onChange={(e) => setFormData({
                ...formData,
                clinicInfo: { ...formData.clinicInfo, mapsEmbedUrl: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-700 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                  <Clock className="h-5 w-5 text-teal-600"/>
                  Operating Hours
                </h2>
                <button type="button" onClick={() => setFormData({
                ...formData,
                clinicInfo: {
                    ...formData.clinicInfo,
                    hours: [...formData.clinicInfo.hours, { day: "New Day", time: "9:00 AM – 9:00 PM" }],
                },
            })} className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700 transition hover:bg-teal-100">
                  <Plus className="h-3.5 w-3.5"/> Add Day
                </button>
              </div>

              <div className="space-y-2.5">
                {formData.clinicInfo.hours.map((item, idx) => (<div key={idx} className="flex items-center gap-2">
                    <input type="text" value={item.day} onChange={(e) => {
                    const nextHours = [...formData.clinicInfo.hours];
                    nextHours[idx].day = e.target.value;
                    setFormData({
                        ...formData,
                        clinicInfo: { ...formData.clinicInfo, hours: nextHours },
                    });
                }} className="w-1/3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                    <input type="text" value={item.time} onChange={(e) => {
                    const nextHours = [...formData.clinicInfo.hours];
                    nextHours[idx].time = e.target.value;
                    setFormData({
                        ...formData,
                        clinicInfo: { ...formData.clinicInfo, hours: nextHours },
                    });
                }} className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                    <button type="button" onClick={() => {
                    const nextHours = formData.clinicInfo.hours.filter((_, i) => i !== idx);
                    setFormData({
                        ...formData,
                        clinicInfo: { ...formData.clinicInfo, hours: nextHours },
                    });
                }} className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50">
                      <Trash2 className="h-4 w-4"/>
                    </button>
                  </div>))}
              </div>
            </div>
          </div>)}

        {/* ===================== TAB: HERO & IMAGES ===================== */}
        {activeTab === "hero" && (<div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Sparkles className="h-5 w-5 text-teal-600"/>
                Hero Headline &amp; Badges
              </h2>

              <div>
                <label className="text-xs font-bold text-slate-700">Badge Text</label>
                <input type="text" value={formData.hero.badge} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, badge: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Headline Line 1</label>
                <input type="text" value={formData.hero.titleLine1} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, titleLine1: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Headline Line 2 (Highlighted)</label>
                <input type="text" value={formData.hero.titleLine2} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, titleLine2: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-teal-700 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Hero Subtitle Paragraph</label>
                <textarea rows={3} value={formData.hero.description} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, description: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:outline-none"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700">Primary CTA</label>
                  <input type="text" value={formData.hero.primaryCta} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, primaryCta: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Secondary CTA</label>
                  <input type="text" value={formData.hero.secondaryCta} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, secondaryCta: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                </div>
              </div>
            </div>

            <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Upload className="h-5 w-5 text-teal-600"/>
                Hero Images
              </h2>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800">Main Doctor Hero Image</label>
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img src={formData.hero.heroImage || "/src/assets/hero-doctor.jpg"} alt="Hero doctor preview" className="h-full w-full object-cover" onError={(e) => {
                e.target.style.display = "none";
            }}/>
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800">
                      <Upload className="h-3.5 w-3.5"/> Upload Image
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setFormData({
                ...formData,
                hero: { ...formData.hero, heroImage: url },
            }))}/>
                    </label>
                    <input type="text" placeholder="Or paste external image URL..." value={formData.hero.heroImage} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, heroImage: e.target.value },
            })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-xs font-bold text-slate-800">Secondary Care Image</label>
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img src={formData.hero.careImage || "/src/assets/hero-doctor-care.jpg"} alt="Care doctor preview" className="h-full w-full object-cover" onError={(e) => {
                e.target.style.display = "none";
            }}/>
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800">
                      <Upload className="h-3.5 w-3.5"/> Upload Image
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setFormData({
                ...formData,
                hero: { ...formData.hero, careImage: url },
            }))}/>
                    </label>
                    <input type="text" placeholder="Or paste external image URL..." value={formData.hero.careImage} onChange={(e) => setFormData({
                ...formData,
                hero: { ...formData.hero, careImage: e.target.value },
            })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                  </div>
                </div>
              </div>
            </div>
          </div>)}

        {/* ===================== TAB: ABOUT ===================== */}
        {activeTab === "about" && (<div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Info className="h-5 w-5 text-teal-600"/>
                About S.V.V. Clinic Text
              </h2>

              <div>
                <label className="text-xs font-bold text-slate-700">Eyebrow</label>
                <input type="text" value={formData.about.eyebrow} onChange={(e) => setFormData({
                ...formData,
                about: { ...formData.about, eyebrow: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Title</label>
                <input type="text" value={formData.about.title} onChange={(e) => setFormData({
                ...formData,
                about: { ...formData.about, title: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Paragraph 1</label>
                <textarea rows={3} value={formData.about.paragraph1} onChange={(e) => setFormData({
                ...formData,
                about: { ...formData.about, paragraph1: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Paragraph 2</label>
                <textarea rows={3} value={formData.about.paragraph2} onChange={(e) => setFormData({
                ...formData,
                about: { ...formData.about, paragraph2: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Experience Badge</label>
                <input type="text" value={formData.about.experienceYears} onChange={(e) => setFormData({
                ...formData,
                about: { ...formData.about, experienceYears: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>
            </div>

            <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Upload className="h-5 w-5 text-teal-600"/>
                Clinic Interior Photo
              </h2>

              <div className="flex items-center gap-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img src={formData.about.image || "/src/assets/clinic-interior.jpg"} alt="Clinic interior preview" className="h-full w-full object-cover" onError={(e) => {
                e.target.style.display = "none";
            }}/>
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5"/> Upload Photo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setFormData({
                ...formData,
                about: { ...formData.about, image: url },
            }))}/>
                  </label>
                  <input type="text" placeholder="Or paste image URL..." value={formData.about.image} onChange={(e) => setFormData({
                ...formData,
                about: { ...formData.about, image: e.target.value },
            })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">Key Clinic Features</label>
                  <button type="button" onClick={() => setFormData({
                ...formData,
                about: {
                    ...formData.about,
                    features: [...formData.about.features, "New clinic feature"],
                },
            })} className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700 transition hover:bg-teal-100">
                    <Plus className="h-3.5 w-3.5"/> Add
                  </button>
                </div>

                {formData.about.features.map((feat, idx) => (<div key={idx} className="flex items-center gap-2">
                    <input type="text" value={feat} onChange={(e) => {
                    const nextFeats = [...formData.about.features];
                    nextFeats[idx] = e.target.value;
                    setFormData({
                        ...formData,
                        about: { ...formData.about, features: nextFeats },
                    });
                }} className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                    <button type="button" onClick={() => {
                    const nextFeats = formData.about.features.filter((_, i) => i !== idx);
                    setFormData({
                        ...formData,
                        about: { ...formData.about, features: nextFeats },
                    });
                }} className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50">
                      <Trash2 className="h-4 w-4"/>
                    </button>
                  </div>))}
              </div>
            </div>
          </div>)}

        {/* ===================== TAB: SERVICES ===================== */}
        {activeTab === "services" && (<div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-900">Clinic Services</h2>
                <p className="text-xs text-slate-500">Edit healthcare services displayed on the website</p>
              </div>

              <button type="button" onClick={() => setFormData({
                ...formData,
                services: [
                    ...formData.services,
                    {
                        id: `service-${Date.now()}`,
                        title: "New Service",
                        tag: "Clinical Care",
                        description: "Description of the new clinical service provided by the clinic.",
                        icon: "Stethoscope",
                    },
                ],
            })} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-teal-500/20 transition hover:from-teal-500 hover:to-emerald-500">
                <Plus className="h-4 w-4"/> Add Service
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {formData.services.map((svc, idx) => (<div key={svc.id || idx} className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <input type="text" value={svc.tag} placeholder="Tag..." onChange={(e) => {
                    const nextSvcs = [...formData.services];
                    nextSvcs[idx].tag = e.target.value;
                    setFormData({ ...formData, services: nextSvcs });
                }} className="rounded-lg border-0 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"/>
                    <button type="button" onClick={() => {
                    const nextSvcs = formData.services.filter((_, i) => i !== idx);
                    setFormData({ ...formData, services: nextSvcs });
                }} className="rounded-lg p-1 text-rose-500 transition hover:bg-rose-50">
                      <Trash2 className="h-4 w-4"/>
                    </button>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600">Service Title</label>
                    <input type="text" value={svc.title} onChange={(e) => {
                    const nextSvcs = [...formData.services];
                    nextSvcs[idx].title = e.target.value;
                    setFormData({ ...formData, services: nextSvcs });
                }} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600">Description</label>
                    <textarea rows={3} value={svc.description} onChange={(e) => {
                    const nextSvcs = [...formData.services];
                    nextSvcs[idx].description = e.target.value;
                    setFormData({ ...formData, services: nextSvcs });
                }} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
                  </div>
                </div>))}
            </div>
          </div>)}

        {/* ===================== TAB: WHY CHOOSE US ===================== */}
        {activeTab === "whyChooseUs" && (<div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-teal-600"/>
              Why Choose Us Section
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-700">Section Eyebrow</label>
                <input type="text" value={formData.whyChooseUs.eyebrow} onChange={(e) => setFormData({
                ...formData,
                whyChooseUs: { ...formData.whyChooseUs, eyebrow: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Section Title</label>
                <input type="text" value={formData.whyChooseUs.title} onChange={(e) => setFormData({
                ...formData,
                whyChooseUs: { ...formData.whyChooseUs, title: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {formData.whyChooseUs.items.map((item, idx) => (<div key={idx} className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <label className="text-xs font-bold text-slate-700">Point #{idx + 1} Title</label>
                  <input type="text" value={item.title} onChange={(e) => {
                    const nextItems = [...formData.whyChooseUs.items];
                    nextItems[idx].title = e.target.value;
                    setFormData({
                        ...formData,
                        whyChooseUs: { ...formData.whyChooseUs, items: nextItems },
                    });
                }} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 transition focus:border-teal-500 focus:outline-none"/>
                  <label className="text-xs font-bold text-slate-700">Description</label>
                  <textarea rows={2} value={item.description} onChange={(e) => {
                    const nextItems = [...formData.whyChooseUs.items];
                    nextItems[idx].description = e.target.value;
                    setFormData({
                        ...formData,
                        whyChooseUs: { ...formData.whyChooseUs, items: nextItems },
                    });
                }} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 transition focus:border-teal-500 focus:outline-none"/>
                </div>))}
            </div>
          </div>)}

        {/* ===================== TAB: FOOTER ===================== */}
        {/* ===================== TAB: BLOGS ===================== */}
        {activeTab === "blogs" && <BlogsManager showToast={showToast} />}

        {activeTab === "footer" && (<div className="max-w-2xl space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <FileText className="h-5 w-5 text-teal-600"/>
              Footer &amp; Legal Text
            </h2>

            <div>
              <label className="text-xs font-bold text-slate-700">Emergency Warning Note</label>
              <textarea rows={2} value={formData.footer.emergencyNote} onChange={(e) => setFormData({
                ...formData,
                footer: { ...formData.footer, emergencyNote: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Copyright Line</label>
              <input type="text" value={formData.footer.copyright} onChange={(e) => setFormData({
                ...formData,
                footer: { ...formData.footer, copyright: e.target.value },
            })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none"/>
            </div>
          </div>)}
      </main>
    </div>);
}
