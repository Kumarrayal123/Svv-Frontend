// import { useState, useEffect, useCallback } from "react";
// import { ArrowRight, Briefcase, Calendar, Clock, Eye, GraduationCap, HeartPulse, Leaf, MapPin, MessageCircle, Phone, RefreshCw, ShieldCheck, Star, X, AlertCircle, } from "lucide-react";
// import { CLINIC, DOCTORS } from "./clinic-info";
// import { useContent } from "@/lib/content-context";
// import { DEFAULT_CLIENT_ID, getTimelyDoctorsApiUrl } from "@/lib/api";
// import drKarunakar from "@/assets/dr-karunakar.jpg";
// import drAbhigna from "@/assets/dr-abhigna.jpg";
// import drVamshi from "@/assets/dr-vamshi.jpg";
// import heroDoctor from "@/assets/hero-doctor.jpg";
// const KNOWN_IMAGES = {
//     "dr-s-karunakar": drKarunakar,
//     "dr-abhigna-jupaka": drAbhigna,
//     "dr-vamshi-krishna": drVamshi,
// };
// /**
//  * Resolve clientId from localStorage (set at login) or fallback to default
//  */
// function getClientId() {
//     try {
//         const fromStorage = localStorage.getItem("clientId") ||
//             localStorage.getItem("clientID") ||
//             localStorage.getItem("clinicId");
//         if (fromStorage && fromStorage.trim())
//             return fromStorage.trim();
//     }
//     catch {
//         // localStorage unavailable
//     }
//     return DEFAULT_CLIENT_ID;
// }
// /**
//  * Standardize doctor names to respectful Title Case with Dr. prefix
//  */
// function formatDoctorName(raw) {
//     if (!raw)
//         return "Doctor";
//     let clean = raw.trim();
//     clean = clean.replace(/^dr[\.\s_]*/i, "").trim();
//     const titleCased = clean
//         .split(/\s+/)
//         .map((part) => {
//         if (part.length === 1)
//             return part.toUpperCase() + ".";
//         if (/^[a-zA-Z]\.$/.test(part))
//             return part.toUpperCase();
//         return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
//     })
//         .join(" ")
//         .replace(/\s+/g, " ");
//     return `Dr. ${titleCased}`;
// }
// /**
//  * Map doctor photo using known files or graceful fallbacks
//  */
// function resolveDoctorPhoto(name, id) {
//     const lower = name.toLowerCase();
//     if (lower.includes("karunakar"))
//         return drKarunakar;
//     if (lower.includes("abhigna"))
//         return drAbhigna;
//     if (lower.includes("vamshi") || lower.includes("vamsi"))
//         return drVamshi;
//     if (lower.includes("satyavedam"))
//         return heroDoctor;
//     if (KNOWN_IMAGES[id])
//         return KNOWN_IMAGES[id];
//     return heroDoctor;
// }
// function formatExperience(exp) {
//     if (typeof exp === "number") {
//         if (exp <= 0)
//             return "Clinical Practitioner";
//         return `${exp}+ Years Experience`;
//     }
//     if (typeof exp === "string" && exp.trim()) {
//         if (/^\d+$/.test(exp.trim())) {
//             const n = parseInt(exp.trim(), 10);
//             return n > 0 ? `${n}+ Years Experience` : "Clinical Practitioner";
//         }
//         return exp;
//     }
//     return "Experienced Doctor";
// }
// function formatAvailableDays(days) {
//     if (!days || days.length === 0)
//         return "Mon - Sat (By Appointment)";
//     if (days.length === 7)
//         return "Mon - Sun (All 7 Days)";
//     if (days.length === 6 && !days.includes("Sunday"))
//         return "Mon - Sat";
//     return days.map((d) => d.slice(0, 3)).join(", ");
// }
// function deriveDepartment(spec) {
//     const lower = (spec || "").toLowerCase();
//     if (lower.includes("gynec"))
//         return "Obstetrics & Gynecology";
//     if (lower.includes("surg"))
//         return "General Surgery";
//     if (lower.includes("pediat"))
//         return "Pediatrics";
//     if (lower.includes("ortho"))
//         return "Orthopedics";
//     if (lower.includes("cardio"))
//         return "Cardiology";
//     if (lower.includes("physician") || lower.includes("medicine"))
//         return "General Medicine";
//     return spec || "General Healthcare";
// }
// function deriveBioAndFocus(doc) {
//     const lower = (doc.specialization || "").toLowerCase();
//     const name = doc.name;
//     if (lower.includes("gynec")) {
//         return {
//             bio: `${name} is an experienced specialist dedicated to comprehensive women's health, prenatal & antenatal care, reproductive wellness, and compassionate family healthcare.`,
//             focusAreas: ["Women's Health", "Obstetric Care", "Reproductive Wellness"],
//         };
//     }
//     if (lower.includes("surg")) {
//         return {
//             bio: `${name} provides specialist surgical consultations, comprehensive diagnostic assessments, wound management, and pre/post-operative patient guidance.`,
//             focusAreas: ["Surgical Assessment", "Pre/Post-Op Care", "Clinical Diagnostics"],
//         };
//     }
//     if (name.toLowerCase().includes("abhigna")) {
//         return {
//             bio: `${name} specializes in patient-centered primary care, preventive screenings, women's wellness, and personalized lifestyle counseling for all age groups.`,
//             focusAreas: ["Preventive Care", "Lifestyle Guidance", "Family Wellness"],
//         };
//     }
//     return {
//         bio: `${name} provides dedicated clinical evaluations, acute and chronic disease management, preventive health checkups, and holistic patient-centered primary care.`,
//         focusAreas: ["Primary Care", "Chronic Disease Management", "Preventive Health"],
//     };
// }
// function mapTimelyDoctorToDoctor(item) {
//     const formattedName = formatDoctorName(item.name);
//     const dept = deriveDepartment(item.specialization);
//     const qual = item.qualification && item.qualification.trim().length > 0
//         ? item.qualification.trim()
//         : "MBBS / Qualified Practitioner";
//     const expStr = formatExperience(item.experience);
//     const daysStr = formatAvailableDays(item.availableDays);
//     const timeStr = item.availableTime && item.availableTime.trim()
//         ? item.availableTime.trim()
//         : "10:00 AM – 8:00 PM";
//     const { bio, focusAreas } = deriveBioAndFocus({
//         name: formattedName,
//         specialization: item.specialization,
//         qualification: qual,
//         experience: item.experience,
//     });
//     return {
//         id: item._id,
//         name: formattedName,
//         designation: item.specialization || "Consultant Physician",
//         department: dept,
//         qualification: qual,
//         specialization: item.specialization || "General Medicine",
//         experience: expStr,
//         availability: `${daysStr} • ${timeStr}`,
//         bio,
//         focusAreas,
//         image: resolveDoctorPhoto(formattedName, item._id),
//         consultationFee: item.consultationFee,
//         phone: item.phone,
//         email: item.email,
//         availableDays: item.availableDays,
//         availableTime: item.availableTime,
//     };
// }
// export function Doctors() {
//     const { content } = useContent();
//     const clinic = content.clinicInfo || CLINIC;
//     const [doctorsList, setDoctorsList] = useState(() => {
//         return (content.doctors?.length ? content.doctors : DOCTORS).map((d) => ({
//             ...d,
//             image: d.image || resolveDoctorPhoto(d.name, d.id),
//         }));
//     });
//     const [isLoading, setIsLoading] = useState(true);
//     const [apiError, setApiError] = useState(null);
//     const [selectedDoctor, setSelectedDoctor] = useState(null);
//     const loadDoctors = useCallback(async () => {
//         setIsLoading(true);
//         setApiError(null);
//         try {
//             const clientId = getClientId();
//             const url = getTimelyDoctorsApiUrl(clientId);
//             console.log("[Doctors] fetch by clientId:", url);
//             const res = await fetch(url, {
//                 method: "GET",
//                 headers: { Accept: "application/json" },
//                 cache: "no-store",
//             });
//             console.log("[Doctors] status:", res.status);
//             if (!res.ok) {
//                 throw new Error(`API returned ${res.status}`);
//             }
//             const json = await res.json();
//             console.log("[Doctors] raw JSON:", json);
//             // Support { data: [...] } or plain array or { doctors: [...] }
//             const list = Array.isArray(json)
//                 ? json
//                 : Array.isArray(json?.data)
//                     ? json.data
//                     : Array.isArray(json?.doctors)
//                         ? json.doctors
//                         : [];
//             console.log("[Doctors] parsed count:", list.length);
//             if (list.length > 0) {
//                 //  NO active filter — show exactly what API returns
//                 const mapped = list.map(mapTimelyDoctorToDoctor);
//                 setDoctorsList(mapped);
//             }
//             else {
//                 setDoctorsList([]);
//                 setApiError("No doctors returned by the API for this client.");
//             }
//         }
//         catch (err) {
//             console.error("[Doctors] fetch error:", err);
//             setApiError(`Failed to load doctors: ${err?.message || "unknown error"}. Check console.`);
//             // Do NOT silently fall back — keep list empty so you see the real problem
//             setDoctorsList([]);
//         }
//         finally {
//             setIsLoading(false);
//         }
//     }, []);
//     useEffect(() => {
//         loadDoctors();
//     }, [loadDoctors]);
//     // Close modal on Escape key press and manage body scroll
//     useEffect(() => {
//         const handleKeyDown = (e) => {
//             if (e.key === "Escape")
//                 setSelectedDoctor(null);
//         };
//         if (selectedDoctor) {
//             document.body.style.overflow = "hidden";
//             window.addEventListener("keydown", handleKeyDown);
//         }
//         else {
//             document.body.style.overflow = "";
//         }
//         return () => {
//             document.body.style.overflow = "";
//             window.removeEventListener("keydown", handleKeyDown);
//         };
//     }, [selectedDoctor]);
//     const doctorCount = doctorsList.length;
//     return (<section id="doctors" className="scroll-mt-20 bg-muted/30 py-6 sm:py-8 lg:py-10">
//       <div className="section-shell">
//         <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
//           <div className="max-w-2xl">
//             <p className="section-eyebrow">Our Doctors</p>
//             <h2 className="section-title mt-2 sm:mt-3">
//               Experienced Physicians{" "}
//               <span className="text-primary">Dedicated to Your Care</span>
//             </h2>
//             <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
//               Meet the qualified medical team at {clinic.name}. With decades of
//               combined clinical experience, our doctors provide compassionate,
//               evidence-based care for you and your family.
//             </p>
//           </div>

//           {/* Quick Refresh / Status Indicator */}
//           <div className="shrink-0 flex items-center gap-2">
//             <span className="hidden sm:inline-flex items-center rounded-full border border-gray-200 dark:border-border bg-white dark:bg-card px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 shadow-2xs">
//               {isLoading
//             ? "Loading..."
//             : `${doctorCount} Doctor${doctorCount !== 1 ? "s" : ""}`}
//             </span>
//             <button type="button" onClick={loadDoctors} disabled={isLoading} title="Refresh doctor schedules" className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-border bg-white dark:bg-card px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 shadow-2xs hover:border-[#0D9488] hover:text-[#0D6E5C] transition-all disabled:opacity-50">
//               <RefreshCw className={`h-3.5 w-3.5 text-[#0D9488] ${isLoading ? "animate-spin" : ""}`}/>
//               <span>{isLoading ? "Updating..." : "Refresh"}</span>
//             </button>
//           </div>
//         </div>

//         {apiError && (<div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/90 dark:border-amber-900/60 dark:bg-amber-950/40 p-3 text-xs text-amber-800 dark:text-amber-200">
//             <div className="flex items-center gap-2">
//               <AlertCircle className="h-4 w-4 shrink-0 text-amber-600"/>
//               <span>{apiError}</span>
//             </div>
//             <button onClick={loadDoctors} className="ml-3 shrink-0 font-bold underline hover:text-amber-950 dark:hover:text-amber-100">
//               Retry
//             </button>
//           </div>)}

//         {/* Doctor Cards Grid */}
//         <div className="mt-6 sm:mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
//           {isLoading && doctorsList.length === 0 ? (Array.from({ length: 6 }).map((_, i) => (<div key={i} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs animate-pulse">
//                 <div>
//                   <div className="aspect-[1.3/1] w-full rounded-xl bg-gray-200"/>
//                   <div className="mt-3.5 space-y-2">
//                     <div className="h-5 w-3/4 rounded bg-gray-200"/>
//                     <div className="h-4 w-1/2 rounded bg-gray-200"/>
//                     <div className="mt-3 space-y-2">
//                       <div className="h-3 w-4/5 rounded bg-gray-200"/>
//                       <div className="h-3 w-3/5 rounded bg-gray-200"/>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="mt-4 pt-3.5 border-t border-gray-100 flex gap-2">
//                   <div className="h-8 flex-1 rounded-full bg-gray-200"/>
//                   <div className="h-8 flex-[1.8] rounded-full bg-gray-200"/>
//                 </div>
//               </div>))) : doctorCount === 0 ? (<div className="col-span-full rounded-2xl border border-dashed border-gray-300 bg-white/60 p-8 text-center">
//               <p className="text-sm font-semibold text-gray-700">
//                 No doctors available right now.
//               </p>
//               <p className="mt-1 text-xs text-gray-500">
//                 Please refresh or contact the clinic for assistance.
//               </p>
//             </div>) : (doctorsList.map((doc) => {
//             const photoSrc = doc.image || resolveDoctorPhoto(doc.name, doc.id);
//             const fee = doc.consultationFee;
//             return (<article key={doc.id} className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 dark:border-border/70 bg-white dark:bg-card p-4 sm:p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#0D9488]/40 hover:shadow-lg">
//                   <div>
//                     <div onClick={() => setSelectedDoctor(doc)} className="relative aspect-[1.3/1] w-full cursor-pointer overflow-hidden rounded-xl bg-muted">
//                       <img src={photoSrc} alt={`${doc.name} - ${doc.designation}`} className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" loading="lazy"/>
//                       <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"/>

//                       <span className="absolute top-2.5 right-2.5 rounded-full bg-[#E8F8F5] dark:bg-teal-950/90 text-[#0D9488] dark:text-[#14B8A6] px-2.5 py-0.5 text-xs font-semibold border border-[#0D9488]/20 shadow-2xs backdrop-blur-xs">
//                         {doc.department}
//                       </span>

//                       {typeof fee === "number" && fee > 0 && (<span className="absolute top-2.5 left-2.5 rounded-full bg-[#132A44]/90 backdrop-blur-xs text-white px-2.5 py-0.5 text-xs font-bold shadow-xs">
//                           ₹{fee} Fee
//                         </span>)}
//                     </div>

//                     <div className="mt-3.5">
//                       <h3 onClick={() => setSelectedDoctor(doc)} className="cursor-pointer text-base sm:text-lg font-bold text-gray-900 dark:text-white transition-colors hover:text-[#0D9488]">
//                         {doc.name}
//                       </h3>
//                       <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#0D9488]">
//                         {doc.designation}
//                       </p>

//                       <div className="mt-3 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
//                         <div className="flex items-center gap-2">
//                           <GraduationCap className="h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true"/>
//                           <span className="font-medium truncate">
//                             {doc.qualification}
//                           </span>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <Briefcase className="h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true"/>
//                           <span className="font-medium">{doc.experience}</span>
//                         </div>
//                         {doc.availability && (<div className="flex items-center gap-2">
//                             <Clock className="h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true"/>
//                             <span className="font-medium truncate">
//                               {doc.availability}
//                             </span>
//                           </div>)}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="mt-4 pt-3.5 border-t border-gray-100 dark:border-border/60 flex items-center gap-2">
//                     <button type="button" onClick={() => setSelectedDoctor(doc)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-200 dark:border-border bg-gray-50/80 dark:bg-muted/40 py-2 px-3 text-xs font-bold text-gray-700 dark:text-gray-200 transition-all hover:border-[#0D9488] hover:bg-[#E8F8F5] hover:text-[#0D6E5C]" aria-label={`View details of ${doc.name}`}>
//                       <Eye className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true"/>
//                       <span>View</span>
//                     </button>

//                     <a href="#appointment" onClick={() => {
//                     window.dispatchEvent(new CustomEvent("select-doctor", {
//                         detail: { doctorName: doc.name },
//                     }));
//                 }} className="flex-[1.8] inline-flex items-center justify-between rounded-full border border-[#0D9488] bg-white dark:bg-card px-3.5 py-2 text-xs font-bold text-[#0D6E5C] dark:text-[#14B8A6] transition-all hover:bg-[#0D6E5C] hover:text-white group/btn shadow-2xs" aria-label={`Book appointment with ${doc.name}`}>
//                       <span>Book Appointment</span>
//                       <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0D6E5C] text-white text-[11px] transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:bg-white group-hover/btn:text-[#0D6E5C]">
//                         →
//                       </span>
//                     </a>
//                   </div>
//                 </article>);
//         }))}
//         </div>
//       </div>

//       {/* Doctor Profile Modal */}
//       {selectedDoctor && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="doctor-modal-name" onClick={() => setSelectedDoctor(null)}>
//           <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#EBF7F5] dark:bg-card border border-[#BCE8DE] dark:border-teal-900/60 shadow-2xl p-5 sm:p-6 lg:p-7 animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
//             <button type="button" onClick={() => setSelectedDoctor(null)} className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-muted text-gray-500 hover:text-gray-900 hover:bg-white shadow-2xs transition-all" aria-label="Close modal">
//               <X className="h-4 w-4"/>
//             </button>

//             <div className="grid gap-6 md:grid-cols-[auto_1fr_auto] lg:gap-7 items-start">
//               <div className="relative mx-auto md:mx-0 w-56 sm:w-60 md:w-52 lg:w-60 h-[220px] sm:h-[240px] shrink-0 overflow-hidden rounded-2xl bg-muted shadow-sm">
//                 <img src={selectedDoctor.image ||
//                 resolveDoctorPhoto(selectedDoctor.name, selectedDoctor.id)} alt={selectedDoctor.name} className="h-full w-full object-cover object-top"/>
//                 <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60"/>

//                 <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-[#D4F4EC]/95 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-[#0D6E5C] shadow-2xs">
//                   <Star className="h-3 w-3 fill-current text-[#0D6E5C]"/>
//                   <span>Featured Doctor</span>
//                 </div>

//                 <div className="absolute bottom-3 left-3 rounded-full bg-[#132A44] px-3 py-1 text-xs font-semibold text-white shadow-xs">
//                   {selectedDoctor.experience}
//                 </div>
//               </div>

//               <div className="flex flex-col justify-between">
//                 <div>
//                   <h3 id="doctor-modal-name" className="text-2xl sm:text-3xl font-extrabold text-[#0F2A4A] dark:text-white leading-tight">
//                     {selectedDoctor.name}
//                   </h3>
//                   <p className="mt-1 text-sm sm:text-base font-bold text-[#0D9488]">
//                     {selectedDoctor.designation} • {selectedDoctor.department}
//                   </p>

//                   <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 dark:text-gray-300 font-medium">
//                     <div className="flex items-center gap-1.5">
//                       <GraduationCap className="h-4 w-4 text-[#0D9488]"/>
//                       <span>{selectedDoctor.qualification}</span>
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                       <Briefcase className="h-4 w-4 text-[#0D9488]"/>
//                       <span>{selectedDoctor.experience}</span>
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                       <MapPin className="h-4 w-4 text-[#0D9488]"/>
//                       <span>Consultation at SVV Poly Clinic</span>
//                     </div>
//                     {typeof selectedDoctor.consultationFee === "number" &&
//                 selectedDoctor.consultationFee > 0 && (<div className="flex items-center gap-1.5 font-bold text-[#0D6E5C] dark:text-[#14B8A6]">
//                           <span>
//                             Consultation Fee: ₹{selectedDoctor.consultationFee}
//                           </span>
//                         </div>)}
//                   </div>

//                   <p className="mt-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-xl">
//                     {selectedDoctor.bio}
//                   </p>
//                 </div>

//                 <div className="mt-5 flex flex-wrap items-center gap-2">
//                   {selectedDoctor.focusAreas.map((area, idx) => (<span key={area} className="inline-flex items-center gap-1.5 rounded-full bg-[#D4F4EC] dark:bg-teal-950/80 px-3 py-1.5 text-xs font-semibold text-[#0D6E5C] dark:text-[#14B8A6]">
//                       {idx === 0 && (<ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]"/>)}
//                       {idx === 1 && (<Leaf className="h-3.5 w-3.5 text-[#0D9488]"/>)}
//                       {idx >= 2 && (<HeartPulse className="h-3.5 w-3.5 text-[#0D9488]"/>)}
//                       <span>{area}</span>
//                     </span>))}
//                 </div>
//               </div>

//               <div className="w-full md:w-56 shrink-0 border-t md:border-t-0 md:border-l border-[#BCE8DE]/80 dark:border-border/60 pt-5 md:pt-0 md:pl-6 flex flex-col justify-between">
//                 <div>
//                   <a href="#appointment" onClick={() => {
//                 const docName = selectedDoctor.name;
//                 setSelectedDoctor(null);
//                 window.dispatchEvent(new CustomEvent("select-doctor", {
//                     detail: { doctorName: docName },
//                 }));
//             }} className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0D6E5C] hover:bg-[#074A3E] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all active:scale-[0.99]">
//                     <Calendar className="h-4 w-4"/>
//                     <span>Book Appointment</span>
//                     <ArrowRight className="h-3.5 w-3.5"/>
//                   </a>

//                   <a href={`https://wa.me/919518312766?text=${encodeURIComponent(`Hello SVV Clinic, I would like to consult with ${selectedDoctor.name}.`)}`} target="_blank" rel="noopener noreferrer" className="mt-2.5 w-full flex items-center justify-center gap-2 rounded-xl border border-[#0D6E5C] bg-white dark:bg-card px-4 py-2 text-xs sm:text-sm font-bold text-[#0D6E5C] dark:text-[#14B8A6] shadow-2xs transition-all hover:bg-[#E8F8F5]">
//                     <MessageCircle className="h-4 w-4 text-[#25D366]"/>
//                     <span>Chat on WhatsApp</span>
//                   </a>

//                   <a href={selectedDoctor.phone
//                 ? `tel:${selectedDoctor.phone}`
//                 : "tel:+919518312766"} className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 dark:border-border bg-gray-50/80 dark:bg-muted/40 px-4 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 transition-all hover:bg-gray-100">
//                     <Phone className="h-3.5 w-3.5 text-[#0D9488]"/>
//                     <span>
//                       Call: {selectedDoctor.phone || "+91 95183 12766"}
//                     </span>
//                   </a>
//                 </div>

//                 <div className="mt-4 border-t border-[#BCE8DE]/80 dark:border-border/60 pt-3.5">
//                   <div className="flex items-center gap-1.5 text-xs font-bold text-[#0D6E5C] dark:text-[#14B8A6]">
//                     <Clock className="h-4 w-4 text-[#0D9488]"/>
//                     <span>Timings</span>
//                   </div>
//                   <p className="mt-1 text-xs font-semibold text-gray-800 dark:text-gray-200">
//                     {selectedDoctor.availability}
//                   </p>
//                   <p className="text-[11px] text-gray-500 mt-0.5">
//                     (By Appointment Only)
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>)}
//     </section>);
// }




// Doctors.jsx — STRICT clientId scoping. Records without matching clientId are HIDDEN.
import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight, Briefcase, Calendar, Clock, Eye, GraduationCap, HeartPulse,
  Leaf, MapPin, MessageCircle, Phone, RefreshCw, ShieldCheck, Star, X,
  AlertCircle, Filter,
} from "lucide-react";
import { CLINIC, DOCTORS } from "./clinic-info";
import { useContent } from "@/lib/content-context";
import { DEFAULT_CLIENT_ID, getTimelyDoctorsApiUrl } from "@/lib/api";
import drKarunakar from "@/assets/dr-karunakar.jpg";
import drAbhigna from "@/assets/dr-abhigna.jpg";
import drVamshi from "@/assets/dr-vamshi.jpg";
import heroDoctor from "@/assets/hero-doctor.jpg";

const KNOWN_IMAGES = {
  "dr-s-karunakar": drKarunakar,
  "dr-abhigna-jupaka": drAbhigna,
  "dr-vamshi-krishna": drVamshi,
};

// ---------- clientId helpers ----------
function getClientIdStrict() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("clientId");
    if (fromUrl && fromUrl.trim()) return fromUrl.trim();
    const fromStorage =
      localStorage.getItem("clientId") ||
      localStorage.getItem("clientID") ||
      localStorage.getItem("clinicId");
    if (fromStorage && fromStorage.trim()) return fromStorage.trim();
  } catch {}
  return DEFAULT_CLIENT_ID;
}

function buildDoctorsUrl(clientId) {
  return getTimelyDoctorsApiUrl(clientId);
}

// ---------- formatting helpers ----------
function formatDoctorName(raw) {
  if (!raw) return "Doctor";
  let clean = raw.trim().replace(/^dr[\.\s_]*/i, "").trim();
  return "Dr. " + clean
    .split(/\s+/)
    .map((p) => (p.length === 1 ? p.toUpperCase() + "." : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()))
    .join(" ");
}

function resolveDoctorPhoto(name, id) {
  const lower = (name || "").toLowerCase();
  if (lower.includes("karunakar")) return drKarunakar;
  if (lower.includes("abhigna")) return drAbhigna;
  if (lower.includes("vamshi") || lower.includes("vamsi")) return drVamshi;
  if (KNOWN_IMAGES[id]) return KNOWN_IMAGES[id];
  return heroDoctor;
}

function formatExperience(exp) {
  if (typeof exp === "number") return exp <= 0 ? "Clinical Practitioner" : `${exp}+ Years Experience`;
  if (typeof exp === "string" && exp.trim()) {
    if (/^\d+$/.test(exp.trim())) {
      const n = parseInt(exp.trim(), 10);
      return n > 0 ? `${n}+ Years Experience` : "Clinical Practitioner";
    }
    return exp;
  }
  return "Experienced Doctor";
}

function formatAvailableDays(days) {
  if (!days || days.length === 0) return "Mon - Sat (By Appointment)";
  if (days.length === 7) return "Mon - Sun (All 7 Days)";
  if (days.length === 6 && !days.includes("Sunday")) return "Mon - Sat";
  return days.map((d) => d.slice(0, 3)).join(", ");
}

function deriveDepartment(spec) {
  const lower = (spec || "").toLowerCase();
  if (lower.includes("gynec")) return "Obstetrics & Gynecology";
  if (lower.includes("surg")) return "General Surgery";
  if (lower.includes("pediat")) return "Pediatrics";
  if (lower.includes("ortho")) return "Orthopedics";
  if (lower.includes("cardio")) return "Cardiology";
  if (lower.includes("physician") || lower.includes("medicine")) return "General Medicine";
  return spec || "General Healthcare";
}

function deriveBioAndFocus(doc) {
  const lower = (doc.specialization || "").toLowerCase();
  const name = doc.name || "This doctor";
  if (lower.includes("gynec")) return {
    bio: `${name} is an experienced specialist dedicated to comprehensive women's health, prenatal & antenatal care, reproductive wellness, and compassionate family healthcare.`,
    focusAreas: ["Women's Health", "Obstetric Care", "Reproductive Wellness"],
  };
  if (lower.includes("surg")) return {
    bio: `${name} provides specialist surgical consultations, comprehensive diagnostic assessments, wound management, and pre/post-operative patient guidance.`,
    focusAreas: ["Surgical Assessment", "Pre/Post-Op Care", "Clinical Diagnostics"],
  };
  return {
    bio: `${name} provides dedicated clinical evaluations, acute and chronic disease management, preventive health checkups, and holistic patient-centered primary care.`,
    focusAreas: ["Primary Care", "Chronic Disease Management", "Preventive Health"],
  };
}

function mapDoctor(item) {
  const name = formatDoctorName(item.name);
  const qual = item.qualification?.trim() || "MBBS / Qualified Practitioner";
  const days = formatAvailableDays(item.availableDays);
  const time = item.availableTime?.trim() || "10:00 AM – 8:00 PM";
  const { bio, focusAreas } = deriveBioAndFocus({
    name, specialization: item.specialization, qualification: qual, experience: item.experience,
  });
  return {
    id: item._id,
    name,
    designation: item.specialization || "Consultant Physician",
    department: deriveDepartment(item.specialization),
    qualification: qual,
    specialization: item.specialization || "General Medicine",
    experience: formatExperience(item.experience),
    availability: `${days} • ${time}`,
    bio,
    focusAreas,
    image: resolveDoctorPhoto(name, item._id),
    consultationFee: item.consultationFee,
    phone: item.phone,
    email: item.email,
    address: item.address,
    availableDays: item.availableDays,
    availableTime: item.availableTime,
    validity: item.validity,
    status: item.status,
    clientId: item.clientId,
  };
}

function parseDoctorsResponse(json) {
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(json?.doctors)) return json.doctors;
  return [];
}

// ============================================================
// COMPONENT
// ============================================================
export function Doctors() {
  const { content } = useContent();
  const clinic = content.clinicInfo || CLINIC;

  const [allDoctors, setAllDoctors] = useState([]);       // raw from API
  const [doctorsList, setDoctorsList] = useState([]);     // filtered for current client
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showOnlyMine, setShowOnlyMine] = useState(true);
  const [debug, setDebug] = useState({ clientId: null, url: null, raw: 0, mine: 0, others: 0 });

  const loadDoctors = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);

    const clientId = getClientIdStrict();
    if (!clientId) {
      setDebug({ clientId: null, url: null, raw: 0, mine: 0, others: 0 });
      setApiError(
        "No clientId in localStorage. Please log in again. " +
          "Refusing to show any doctors to avoid cross-client data leakage."
      );
      setAllDoctors([]);
      setDoctorsList([]);
      setIsLoading(false);
      return;
    }

    const url = buildDoctorsUrl(clientId);
    console.log("[Doctors] GET", url);

    try {
      const res = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json = await res.json();
      const raw = parseDoctorsResponse(json);

      const mine = raw.filter((d) => String(d.clientId || "") === String(clientId));
      const others = raw.filter((d) => String(d.clientId || "") !== String(clientId));

      console.log("[Doctors] raw:", raw.length, "mine:", mine.length, "others:", others.length);

      setAllDoctors(raw);
      setDebug({ clientId, url, raw: raw.length, mine: mine.length, others: others.length });

      // STRICT: only show doctors that match clientId
      setDoctorsList(mine.map(mapDoctor));

      if (mine.length === 0) {
        setApiError(
          raw.length === 0
            ? `Backend returned 0 doctors for client "${clientId}".`
            : `Backend returned ${raw.length} doctor(s) but none have clientId="${clientId}". ` +
              `The other ${others.length} doctor(s) belong to different/missing clientIds and are hidden.`
        );
      }
    } catch (err) {
      console.error("[Doctors] fetch error:", err);
      setApiError(`Failed to load doctors: ${err?.message || "unknown error"}`);
      setAllDoctors([]);
      setDoctorsList([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadDoctors(); }, [loadDoctors]);

  // Re-filter when toggle changes
  useEffect(() => {
    if (showOnlyMine) {
      const clientId = debug.clientId;
      setDoctorsList(allDoctors.filter((d) => String(d.clientId || "") === String(clientId)).map(mapDoctor));
    } else {
      setDoctorsList(allDoctors.map(mapDoctor));
    }
  }, [showOnlyMine, allDoctors, debug.clientId]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setSelectedDoctor(null); };
    if (selectedDoctor) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
    } else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [selectedDoctor]);

  const doctorCount = doctorsList.length;

  return (
    <section id="doctors" className="scroll-mt-20 bg-muted/30 py-6 sm:py-8 lg:py-10">
      <div className="section-shell">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Our Doctors</p>
            <h2 className="section-title mt-2 sm:mt-3">
              Experienced Physicians <span className="text-primary">Dedicated to Your Care</span>
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
              Meet the qualified medical team at {clinic.name}.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 shadow-2xs">
              {isLoading ? "Loading..." : `${doctorCount} Doctor${doctorCount !== 1 ? "s" : ""}`}
            </span>
            <button type="button" onClick={loadDoctors} disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs hover:border-[#0D9488] hover:text-[#0D6E5C] disabled:opacity-50">
              <RefreshCw className={`h-3.5 w-3.5 text-[#0D9488] ${isLoading ? "animate-spin" : ""}`} />
              <span>{isLoading ? "Updating..." : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* ===== DEBUG + TOGGLE BANNER ===== */}
        <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-[11px] font-mono text-blue-900 space-y-1">
          <div><b>clientId:</b> {debug.clientId ?? "❌ MISSING — log in again"}</div>
          <div className="break-all"><b>URL:</b> {debug.url ?? "—"}</div>
          <div>
            <b>raw:</b> {debug.raw} | <b>mine:</b> {debug.mine} | <b>others:</b> {debug.others}
          </div>
          {debug.others > 0 && (
            <button
              onClick={() => setShowOnlyMine((v) => !v)}
              className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-white border border-blue-300 px-2 py-1 text-[11px] font-semibold text-blue-800 hover:bg-blue-100"
            >
              <Filter className="h-3 w-3" />
              {showOnlyMine
                ? `Showing only my client (hide ${debug.others} other)`
                : `Showing ALL (incl. ${debug.others} other) — click to filter to my client`}
            </button>
          )}
        </div>
        {/* ================================= */}

        {apiError && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{apiError}</span>
            </div>
            <button onClick={loadDoctors} className="ml-3 shrink-0 font-bold underline">Retry</button>
          </div>
        )}

        <div className="mt-6 sm:mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && doctorsList.length === 0 ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs animate-pulse">
                <div className="aspect-[1.3/1] w-full rounded-xl bg-gray-200" />
                <div className="mt-3.5 space-y-2">
                  <div className="h-5 w-3/4 rounded bg-gray-200" />
                  <div className="h-4 w-1/2 rounded bg-gray-200" />
                </div>
              </div>
            ))
          ) : doctorCount === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-gray-300 bg-white/60 p-8 text-center">
              <p className="text-sm font-semibold text-gray-700">No doctors available for this client.</p>
              <p className="mt-1 text-xs text-gray-500">
                Client: <span className="font-mono">{debug.clientId || "—"}</span>
              </p>
            </div>
          ) : (
            doctorsList.map((doc) => {
              const photoSrc = doc.image || resolveDoctorPhoto(doc.name, doc.id);
              const fee = doc.consultationFee;
              return (
                <article key={doc.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#0D9488]/40 hover:shadow-lg">
                  <div>
                    <div onClick={() => setSelectedDoctor(doc)} className="relative aspect-[1.3/1] w-full cursor-pointer overflow-hidden rounded-xl bg-muted">
                      <img src={photoSrc} alt={`${doc.name} - ${doc.designation}`}
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-[#E8F8F5] text-[#0D9488] px-2.5 py-0.5 text-xs font-semibold border border-[#0D9488]/20 shadow-2xs backdrop-blur-xs">
                        {doc.department}
                      </span>
                      {typeof fee === "number" && fee > 0 && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#132A44]/90 backdrop-blur-xs text-white px-2.5 py-0.5 text-xs font-bold shadow-xs">
                          ₹{fee} Fee
                        </span>
                      )}
                    </div>
                    <div className="mt-3.5">
                      <h3 onClick={() => setSelectedDoctor(doc)} className="cursor-pointer text-base sm:text-lg font-bold text-gray-900 transition-colors hover:text-[#0D9488]">
                        {doc.name}
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#0D9488]">{doc.designation}</p>
                      <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                        <div className="flex items-center gap-2"><GraduationCap className="h-4 w-4 shrink-0 text-[#0D9488]" /><span className="font-medium truncate">{doc.qualification}</span></div>
                        <div className="flex items-center gap-2"><Briefcase className="h-4 w-4 shrink-0 text-[#0D9488]" /><span className="font-medium">{doc.experience}</span></div>
                        {doc.availability && (
                          <div className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-[#0D9488]" /><span className="font-medium truncate">{doc.availability}</span></div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center gap-2">
                    <button type="button" onClick={() => setSelectedDoctor(doc)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-200 bg-gray-50/80 py-2 px-3 text-xs font-bold text-gray-700 transition-all hover:border-[#0D9488] hover:bg-[#E8F8F5] hover:text-[#0D6E5C]">
                      <Eye className="h-3.5 w-3.5 text-[#0D9488]" /><span>View</span>
                    </button>
                    <a href="#appointment"
                      onClick={() => window.dispatchEvent(new CustomEvent("select-doctor", { detail: { doctorName: doc.name } }))}
                      className="flex-[1.8] inline-flex items-center justify-between rounded-full border border-[#0D9488] bg-white px-3.5 py-2 text-xs font-bold text-[#0D6E5C] transition-all hover:bg-[#0D6E5C] hover:text-white group/btn shadow-2xs">
                      <span>Book Appointment</span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0D6E5C] text-white text-[11px] transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:bg-white group-hover/btn:text-[#0D6E5C]">→</span>
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* ===== DOCTOR PROFILE MODAL (same as before) ===== */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" onClick={() => setSelectedDoctor(null)}>
          <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#EBF7F5] border border-[#BCE8DE] shadow-2xl p-5 sm:p-6 lg:p-7" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setSelectedDoctor(null)} className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-500 hover:text-gray-900 shadow-2xs">
              <X className="h-4 w-4" />
            </button>
            <div className="grid gap-6 md:grid-cols-[auto_1fr_auto] lg:gap-7 items-start">
              <div className="relative mx-auto md:mx-0 w-56 sm:w-60 md:w-52 lg:w-60 h-[220px] sm:h-[240px] shrink-0 overflow-hidden rounded-2xl bg-muted shadow-sm">
                <img src={selectedDoctor.image || resolveDoctorPhoto(selectedDoctor.name, selectedDoctor.id)} alt={selectedDoctor.name} className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60" />
                <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-[#D4F4EC]/95 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-[#0D6E5C]">
                  <Star className="h-3 w-3 fill-current text-[#0D6E5C]" /><span>Featured Doctor</span>
                </div>
                <div className="absolute bottom-3 left-3 rounded-full bg-[#132A44] px-3 py-1 text-xs font-semibold text-white">{selectedDoctor.experience}</div>
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F2A4A] leading-tight">{selectedDoctor.name}</h3>
                  <p className="mt-1 text-sm sm:text-base font-bold text-[#0D9488]">{selectedDoctor.designation} • {selectedDoctor.department}</p>
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 font-medium">
                    <div className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-[#0D9488]" /><span>{selectedDoctor.qualification}</span></div>
                    <div className="flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-[#0D9488]" /><span>{selectedDoctor.experience}</span></div>
                    <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#0D9488]" /><span>{selectedDoctor.address || `Consultation at ${clinic.name}`}</span></div>
                    {typeof selectedDoctor.consultationFee === "number" && selectedDoctor.consultationFee > 0 && (
                      <div className="flex items-center gap-1.5 font-bold text-[#0D6E5C]"><span>Consultation Fee: ₹{selectedDoctor.consultationFee}</span></div>
                    )}
                  </div>
                  {(selectedDoctor.phone || selectedDoctor.email) && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-600 font-medium">
                      {selectedDoctor.phone && (<div className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-[#0D9488]" /><span>{selectedDoctor.phone}</span></div>)}
                      {selectedDoctor.email && (<div className="flex items-center gap-1.5"><span className="text-[#0D9488]">✉</span><span className="truncate">{selectedDoctor.email}</span></div>)}
                    </div>
                  )}
                  <p className="mt-4 text-xs sm:text-sm text-gray-600 leading-relaxed max-w-xl">{selectedDoctor.bio}</p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {(selectedDoctor.focusAreas || []).map((area, idx) => (
                    <span key={area} className="inline-flex items-center gap-1.5 rounded-full bg-[#D4F4EC] px-3 py-1.5 text-xs font-semibold text-[#0D6E5C]">
                      {idx === 0 && <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />}
                      {idx === 1 && <Leaf className="h-3.5 w-3.5 text-[#0D9488]" />}
                      {idx >= 2 && <HeartPulse className="h-3.5 w-3.5 text-[#0D9488]" />}
                      <span>{area}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="w-full md:w-56 shrink-0 border-t md:border-t-0 md:border-l border-[#BCE8DE]/80 pt-5 md:pt-0 md:pl-6 flex flex-col justify-between">
                <div>
                  <a href="#appointment" onClick={() => { const docName = selectedDoctor.name; setSelectedDoctor(null); window.dispatchEvent(new CustomEvent("select-doctor", { detail: { doctorName: docName } })); }} className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0D6E5C] hover:bg-[#074A3E] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all">
                    <Calendar className="h-4 w-4" /><span>Book Appointment</span><ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <a href={`https://wa.me/919518312766?text=${encodeURIComponent(`Hello ${clinic.name}, I would like to consult with ${selectedDoctor.name}.`)}`} target="_blank" rel="noopener noreferrer" className="mt-2.5 w-full flex items-center justify-center gap-2 rounded-xl border border-[#0D6E5C] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#0D6E5C] shadow-2xs transition-all hover:bg-[#E8F8F5]">
                    <MessageCircle className="h-4 w-4 text-[#25D366]" /><span>Chat on WhatsApp</span>
                  </a>
                  <a href={selectedDoctor.phone ? `tel:${selectedDoctor.phone}` : "tel:+919518312766"} className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-1.5 text-xs font-semibold text-gray-700 transition-all hover:bg-gray-100">
                    <Phone className="h-3.5 w-3.5 text-[#0D9488]" /><span>Call: {selectedDoctor.phone || "+91 95183 12766"}</span>
                  </a>
                </div>
                <div className="mt-4 border-t border-[#BCE8DE]/80 pt-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0D6E5C]"><Clock className="h-4 w-4 text-[#0D9488]" /><span>Timings</span></div>
                  <p className="mt-1 text-xs font-semibold text-gray-800">{selectedDoctor.availability}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">(By Appointment Only)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}