import { useState, useEffect, useCallback } from "react";
import { CalendarCheck, CheckCircle2, Phone, AlertCircle, Loader2, Clock, Building2, Video, CreditCard, Smartphone, Landmark, ShieldCheck, X, } from "lucide-react";
import { CLINIC, DOCTORS } from "./clinic-info";
import { createAppointmentApi, fetchDoctorsFromTimelyApi, fetchDoctorSlotsApi, } from "@/lib/api";
const DEFAULT_FEE = 300;
const EMPTY = {
    name: "",
    mobile: "",
    doctor: "",
    date: "",
    time: "",
    reason: "",
    notes: "",
    consultationMode: "walk-in",
    paymentOption: "test_payment",
};
const GENERAL_SLOTS = [
    { shift: "Morning Shift", times: ["09:30 AM", "10:30 AM", "11:30 AM"] },
    { shift: "Afternoon Shift", times: ["02:00 PM", "03:30 PM"] },
    { shift: "Evening Shift", times: ["05:00 PM", "06:30 PM", "08:00 PM"] },
];
function validate(values) {
    const errors = {};
    if (values.name.trim().length < 3)
        errors.name = "Please enter your full name.";
    const digits = values.mobile.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits))
        errors.mobile = "Please enter a valid 10-digit mobile number.";
    if (!values.date) {
        errors.date = "Please choose a preferred date.";
    }
    else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (new Date(`${values.date}T00:00:00`) < today)
            errors.date = "Please choose today or a future date.";
    }
    if (!values.time)
        errors.time = "Please select an available time slot.";
    return errors;
}
const SHIFTS = ["Morning Shift", "Afternoon Shift", "Evening Shift"];
export function Appointment() {
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState(null);
    const [doctorOptions, setDoctorOptions] = useState(() => DOCTORS.map((d) => ({
        id: d.id,
        name: d.name,
        specialization: d.specialization,
        consultationFee: d.consultationFee || DEFAULT_FEE,
    })));
    // Slot state
    const [slots, setSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [slotsError, setSlotsError] = useState(null);
    const [selectedSlotId, setSelectedSlotId] = useState(null);
    // Test Payment Modal state
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [testMethod, setTestMethod] = useState("test_upi");
    const [testUpiId, setTestUpiId] = useState("patient@upi");
    const [testBank, setTestBank] = useState("SBI Test Bank");
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState(null);
    // Load doctors from API
    useEffect(() => {
        fetchDoctorsFromTimelyApi()
            .then((data) => {
            if (Array.isArray(data) && data.length > 0) {
                const formatted = data.map((d) => ({
                    id: d._id,
                    name: d.name.replace(/^dr[\.\s_]*/i, "Dr. "),
                    specialization: d.specialization || "General Medicine",
                    consultationFee: d.consultationFee && d.consultationFee > 0 ? d.consultationFee : DEFAULT_FEE,
                }));
                setDoctorOptions(formatted);
            }
        })
            .catch(() => { });
        const onSelectDoctor = (e) => {
            if (e.detail?.doctorName) {
                setValues((v) => ({ ...v, doctor: e.detail.doctorName || "" }));
            }
        };
        window.addEventListener("select-doctor", onSelectDoctor);
        return () => window.removeEventListener("select-doctor", onSelectDoctor);
    }, []);
    // Fetch slots when doctor + date both set
    const loadSlots = useCallback(async (doctorName, date) => {
        const doctorId = doctorOptions.find((d) => d.name === doctorName)?.id;
        if (!doctorId || !date) {
            setSlots([]);
            setSelectedSlotId(null);
            setValues((v) => ({ ...v, time: "" }));
            return;
        }
        setSlotsLoading(true);
        setSlotsError(null);
        setSlots([]);
        setSelectedSlotId(null);
        setValues((v) => ({ ...v, time: "" }));
        try {
            const fetched = await fetchDoctorSlotsApi(doctorId, date);
            setSlots(fetched);
        }
        catch {
            setSlotsError("Could not load slots. Please try again.");
        }
        finally {
            setSlotsLoading(false);
        }
    }, [doctorOptions]);
    // Re-fetch whenever doctor or date changes (and both are set)
    useEffect(() => {
        if (values.doctor && values.date) {
            loadSlots(values.doctor, values.date);
        }
        else {
            setSlots([]);
            setSelectedSlotId(null);
            setValues((v) => ({ ...v, time: "" }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [values.doctor, values.date]);
    const set = (field) => (e) => {
        setValues((v) => ({ ...v, [field]: e.target.value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
        setApiError(null);
    };
    const setConsultationMode = (mode) => {
        setValues((v) => ({
            ...v,
            consultationMode: mode,
            paymentOption: mode === "online" ? "test_payment" : v.paymentOption,
        }));
        setApiError(null);
    };
    const selectSlot = (slot) => {
        setSelectedSlotId(slot._id);
        setValues((v) => ({ ...v, time: slot.startTime }));
        setErrors((prev) => ({ ...prev, time: undefined }));
    };
    const selectGeneralTime = (time) => {
        setSelectedSlotId(null);
        setValues((v) => ({ ...v, time }));
        setErrors((prev) => ({ ...prev, time: undefined }));
    };
    const selectedDoctorObj = doctorOptions.find((d) => d.name === values.doctor);
    const selectedSlotObj = slots.find((s) => s._id === selectedSlotId);
    const consultationFee = (selectedSlotObj?.consultationFee && selectedSlotObj.consultationFee > 0
        ? selectedSlotObj.consultationFee
        : selectedDoctorObj?.consultationFee) || DEFAULT_FEE;
    const submitAppointment = async (paymentDetails) => {
        setIsSubmitting(true);
        setApiError(null);
        try {
            const doctorName = values.doctor || "Any Available Doctor";
            const cleanMobile = values.mobile.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
            const response = await createAppointmentApi({
                name: values.name.trim(),
                mobile: cleanMobile,
                doctor: doctorName,
                date: values.date,
                time: values.time,
                reason: values.reason.trim(),
                notes: values.notes.trim(),
                consultationMode: values.consultationMode,
                paymentStatus: paymentDetails.paymentStatus,
                paymentMethod: paymentDetails.paymentMethod,
                paymentId: paymentDetails.paymentId || "",
                amount: paymentDetails.amount,
            });
            const savedPaymentStatus = response.data?.paymentStatus === "paid" ? "paid" : paymentDetails.paymentStatus;
            const savedAmount = typeof response.data?.amount === "number" && response.data.amount > 0
                ? response.data.amount
                : paymentDetails.amount;
            setSubmitted({
                name: values.name.trim(),
                appointmentId: response.data?._id || null,
                consultationMode: values.consultationMode,
                doctor: doctorName,
                date: values.date,
                time: values.time,
                paymentStatus: savedPaymentStatus,
                paymentId: response.data?.paymentId || paymentDetails.paymentId,
                amount: savedAmount,
            });
            setShowPaymentModal(false);
            setValues(EMPTY);
            setSlots([]);
            setSelectedSlotId(null);
        }
        catch (err) {
            console.error("Appointment booking error:", err);
            const message = err.message || "Failed to submit request. Please call us directly.";
            if (showPaymentModal) {
                setPaymentError(message);
            }
            else {
                setApiError(message);
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    const onSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = validate(values);
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }
        if (values.paymentOption === "test_payment") {
            setPaymentError(null);
            setShowPaymentModal(true);
            return;
        }
        await submitAppointment({
            paymentStatus: "pending",
            paymentMethod: "pay_at_clinic",
            amount: consultationFee,
        });
    };
    const handleSimulateTestPayment = async (shouldSucceed) => {
        setPaymentError(null);
        if (shouldSucceed && testMethod === "test_upi" && !testUpiId.trim()) {
            setPaymentError("Please enter a test UPI ID (e.g. patient@upi).");
            return;
        }
        setPaymentProcessing(true);
        await new Promise((resolve) => setTimeout(resolve, 650));
        if (!shouldSucceed) {
            setPaymentProcessing(false);
            setPaymentError("Simulated test payment failed. Please retry or choose Pay at Clinic.");
            return;
        }
        const generatedPaymentId = `TEST_PAY_${Date.now().toString(36).toUpperCase()}`;
        try {
            await submitAppointment({
                paymentStatus: "paid",
                paymentMethod: testMethod,
                paymentId: generatedPaymentId,
                amount: consultationFee,
            });
        }
        finally {
            setPaymentProcessing(false);
        }
    };
    const today = new Date().toISOString().slice(0, 10);
    // Available slots only, grouped by shift
    const availableSlots = slots.filter((s) => s.isAvailable && !s.isBooked);
    const showSlotSection = !slotsLoading && values.doctor && values.date && !slotsError;
    return (<section id="appointment" className="scroll-mt-20 bg-muted/30 py-4 sm:py-6 lg:py-7">
      <div className="section-shell grid items-start gap-6 lg:gap-8 lg:grid-cols-[1fr_1.15fr]">
        {/* Left column */}
        <div>
          <p className="section-eyebrow">Appointments</p>
          <h2 className="section-title mt-2 sm:mt-3">
            Need Medical Assistance?
            <span className="block text-primary">Book Your Appointment.</span>
          </h2>
          <p className="mt-2.5 max-w-md leading-relaxed text-sm sm:text-base text-muted-foreground">
            Choose Walk-in or Online consultation, pick a doctor and date to see available slots,
            and complete booking with Test Payment or Pay at Clinic.
          </p>

          <a href={CLINIC.phoneHref} className="mt-5 inline-flex items-center gap-4 rounded-2xl border border-border bg-card p-3.5 pr-5 shadow-sm transition-all hover:border-primary/40" aria-label={`Call ${CLINIC.name} at ${CLINIC.phoneDisplay}`}>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Phone className="h-5 w-5" aria-hidden="true"/>
            </span>
            <span className="text-left leading-tight">
              <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Click to call
              </span>
              <span className="block text-lg font-extrabold text-foreground">{CLINIC.phoneDisplay}</span>
            </span>
          </a>
        </div>

        {/* Right column — form */}
        <form noValidate onSubmit={onSubmit} className="rounded-3xl border border-border bg-card p-7 shadow-md sm:p-9" aria-label="Appointment request form">
          {submitted ? (<div role="status" className="flex flex-col items-start gap-4 py-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <CheckCircle2 className="h-6 w-6 text-primary" aria-hidden="true"/>
              </span>
              <div className="w-full">
                <h3 className="text-lg font-extrabold text-foreground">Thank you, {submitted.name}!</h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {submitted.appointmentId && (<span className="text-xs font-mono font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                      Ref: #{submitted.appointmentId.slice(-6).toUpperCase()}
                    </span>)}
                  <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 border border-teal-200">
                    {submitted.consultationMode === "online" ? (<>
                        <Video className="h-3.5 w-3.5"/> Online Consultation
                      </>) : (<>
                        <Building2 className="h-3.5 w-3.5"/> Walk-in Visit
                      </>)}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold ${submitted.paymentStatus === "paid"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"}`}>
                    {submitted.paymentStatus === "paid"
                ? `Paid (Test) • ₹${submitted.amount}`
                : `Pay at Clinic • ₹${submitted.amount}`}
                  </span>
                </div>

                <div className="mt-3 rounded-xl border border-border bg-muted/30 p-3.5 text-xs text-muted-foreground space-y-1">
                  <p>
                    <strong className="text-foreground">Doctor:</strong> {submitted.doctor}
                  </p>
                  <p>
                    <strong className="text-foreground">Date & Time:</strong> {submitted.date} at{" "}
                    {submitted.time}
                  </p>
                  {submitted.paymentId && (<p>
                      <strong className="text-foreground">Test Payment ID:</strong>{" "}
                      <span className="font-mono">{submitted.paymentId}</span>
                    </p>)}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Your request has been received. To confirm your slot right away, please call{" "}
                  <a href={CLINIC.phoneHref} className="font-bold text-primary underline underline-offset-2">
                    {CLINIC.phoneDisplay}
                  </a>{" "}
                  during clinic hours.
                </p>
              </div>
              <button type="button" className="btn-secondary mt-1" onClick={() => {
                setSubmitted(null);
                setErrors({});
                setSlots([]);
                setSelectedSlotId(null);
            }}>
                <CalendarCheck className="h-4 w-4 text-primary" aria-hidden="true"/>
                Book another appointment
              </button>
            </div>) : (<>
              {apiError && (<div className="mb-5 flex items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-xs font-semibold text-destructive">
                  <AlertCircle className="h-5 w-5 shrink-0"/>
                  <div>
                    <p className="font-bold">Notice</p>
                    <p className="mt-0.5">{apiError}</p>
                  </div>
                </div>)}

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Consultation Mode: Walk-in or Online */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-foreground">
                    Consultation Mode <span className="text-destructive">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Consultation Mode">
                    <button type="button" role="radio" aria-checked={values.consultationMode === "walk-in"} onClick={() => setConsultationMode("walk-in")} className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${values.consultationMode === "walk-in"
                ? "border-[#0D6E5C] bg-[#E8F8F5] text-[#0D6E5C] ring-2 ring-[#0D9488]/25"
                : "border-input bg-background text-foreground hover:border-[#0D9488]/50"}`}>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${values.consultationMode === "walk-in"
                ? "bg-[#0D6E5C] text-white"
                : "bg-muted text-muted-foreground"}`}>
                        <Building2 className="h-4 w-4" aria-hidden="true"/>
                      </span>
                      <span>
                        <span className="block text-sm font-bold leading-tight">Walk-in</span>
                        <span className="block text-[11px] text-muted-foreground">In-clinic visit</span>
                      </span>
                    </button>

                    <button type="button" role="radio" aria-checked={values.consultationMode === "online"} onClick={() => setConsultationMode("online")} className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${values.consultationMode === "online"
                ? "border-[#0D6E5C] bg-[#E8F8F5] text-[#0D6E5C] ring-2 ring-[#0D9488]/25"
                : "border-input bg-background text-foreground hover:border-[#0D9488]/50"}`}>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${values.consultationMode === "online"
                ? "bg-[#0D6E5C] text-white"
                : "bg-muted text-muted-foreground"}`}>
                        <Video className="h-4 w-4" aria-hidden="true"/>
                      </span>
                      <span>
                        <span className="block text-sm font-bold leading-tight">Online</span>
                        <span className="block text-[11px] text-muted-foreground">Video consultation</span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* Name */}
                <Field id="appt-name" label="Full Name" value={values.name} onChange={set("name")} error={errors.name} placeholder="Your full name" autoComplete="name" required/>
                {/* Mobile */}
                <Field id="appt-mobile" label="Mobile Number" type="tel" inputMode="tel" value={values.mobile} onChange={set("mobile")} error={errors.mobile} placeholder="10-digit mobile number" autoComplete="tel" required/>

                {/* Doctor */}
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="appt-doctor" className="block text-xs font-bold text-foreground">
                      Select Doctor (optional)
                    </label>
                    <span className="text-xs font-bold text-[#0D6E5C]">
                      Fee: ₹{consultationFee}
                    </span>
                  </div>
                  <select id="appt-doctor" value={values.doctor} onChange={set("doctor")} className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-semibold text-foreground transition-all focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-ring/20">
                    <option value="">Any Available Doctor / General Consultation (₹{DEFAULT_FEE})</option>
                    {doctorOptions.map((d) => (<option key={d.id} value={d.name}>
                        {d.name} — {d.specialization} (₹{d.consultationFee})
                      </option>))}
                  </select>
                </div>

                {/* Date */}
                <div className="sm:col-span-2">
                  <Field id="appt-date" label="Preferred Date" type="date" value={values.date} onChange={set("date")} error={errors.date} min={today} required/>
                </div>

                {/* Slot Picker — Doctor Selected */}
                {values.doctor && values.date && (<div className="sm:col-span-2">
                    <label className="mb-2 block text-xs font-bold text-foreground">
                      Available Slots{" "}
                      <span aria-hidden="true" className="text-destructive">*</span>
                    </label>

                    {/* Loading */}
                    {slotsLoading && (<div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs font-semibold text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin text-primary"/>
                        Loading available slots…
                      </div>)}

                    {/* Error */}
                    {slotsError && !slotsLoading && (<div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs font-semibold text-destructive">
                        <AlertCircle className="h-4 w-4 shrink-0"/>
                        {slotsError}
                        <button type="button" className="ml-auto underline underline-offset-2 hover:no-underline" onClick={() => loadSlots(values.doctor, values.date)}>
                          Retry
                        </button>
                      </div>)}

                    {/* No slots */}
                    {showSlotSection && availableSlots.length === 0 && (<div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs font-semibold text-muted-foreground">
                        <Clock className="h-4 w-4 shrink-0 text-primary"/>
                        No slots available for this date. Please try a different date.
                      </div>)}

                    {/* Slots grouped by shift */}
                    {showSlotSection && availableSlots.length > 0 && (<div className="space-y-4 rounded-2xl border border-[#0D9488]/20 bg-[#E8F8F5]/40 p-4">
                        {SHIFTS.map((shift) => {
                        const shiftSlots = availableSlots.filter((s) => s.shift === shift);
                        if (!shiftSlots.length)
                            return null;
                        return (<div key={shift}>
                              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#0D6E5C]">
                                {shift}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {shiftSlots.map((slot) => {
                                const isSelected = selectedSlotId === slot._id;
                                return (<button key={slot._id} type="button" onClick={() => selectSlot(slot)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 ${isSelected
                                        ? "border-[#0D6E5C] bg-[#0D6E5C] text-white shadow-sm"
                                        : "border-[#0D9488]/30 bg-white text-gray-700 hover:border-[#0D9488] hover:text-[#0D6E5C] hover:bg-[#D4F4EC]/50"}`} aria-pressed={isSelected}>
                                      {slot.startTime}
                                    </button>);
                            })}
                              </div>
                            </div>);
                    })}
                        {/* Selected slot badge */}
                        {selectedSlotId && (<p className="mt-1 text-xs font-semibold text-[#0D6E5C]">
                            ✓ Selected:{" "}
                            {slots.find((s) => s._id === selectedSlotId)?.startTime} —{" "}
                            {slots.find((s) => s._id === selectedSlotId)?.endTime}
                          </p>)}
                      </div>)}
                    {errors.time && (<p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
                        {errors.time}
                      </p>)}
                  </div>)}

                {/* General Slots — Any Available Doctor + Date */}
                {!values.doctor && values.date && (<div className="sm:col-span-2">
                    <label className="mb-2 block text-xs font-bold text-foreground">
                      Preferred Time Slot <span aria-hidden="true" className="text-destructive">*</span>
                    </label>
                    <div className="space-y-3 rounded-2xl border border-[#0D9488]/20 bg-[#E8F8F5]/40 p-4">
                      {GENERAL_SLOTS.map((group) => (<div key={group.shift}>
                          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#0D6E5C]">
                            {group.shift}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {group.times.map((time) => {
                        const isSelected = values.time === time;
                        return (<button key={time} type="button" onClick={() => selectGeneralTime(time)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 ${isSelected
                                ? "border-[#0D6E5C] bg-[#0D6E5C] text-white shadow-sm"
                                : "border-[#0D9488]/30 bg-white text-gray-700 hover:border-[#0D9488] hover:text-[#0D6E5C] hover:bg-[#D4F4EC]/50"}`} aria-pressed={isSelected}>
                                  {time}
                                </button>);
                    })}
                          </div>
                        </div>))}
                    </div>
                    {errors.time && (<p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
                        {errors.time}
                      </p>)}
                  </div>)}

                {/* Consultation Reason */}
                <div className="sm:col-span-2">
                  <Field id="appt-reason" label="Consultation Reason" value={values.reason} onChange={set("reason")} placeholder="e.g. fever and cold since 2 days"/>
                </div>

                {/* Notes (Optional) */}
                <div className="sm:col-span-2">
                  <label htmlFor="appt-notes" className="mb-1.5 block text-sm font-bold text-foreground">
                    Notes (Optional)
                  </label>
                  <textarea id="appt-notes" name="appt-notes" rows={2} value={values.notes} onChange={set("notes")} placeholder="Any additional symptoms, allergies, or preferred call time..." className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"/>
                </div>

                {/* Payment Section (Test Payment / Pay at Clinic) */}
                <div className="sm:col-span-2 rounded-2xl border border-border bg-muted/25 p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[#0D6E5C]"/>
                      <span className="text-sm font-bold text-foreground">Payment Option</span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                        Test Mode
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-[#0D6E5C]">₹{consultationFee}</span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <button type="button" onClick={() => setValues((v) => ({ ...v, paymentOption: "test_payment" }))} className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${values.paymentOption === "test_payment"
                ? "border-[#0D6E5C] bg-[#E8F8F5] ring-2 ring-[#0D9488]/20"
                : "border-input bg-background hover:border-[#0D9488]/50"}`}>
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D6E5C]"/>
                      <span>
                        <span className="block text-xs font-bold text-foreground">
                          Test Payment (Pay Now)
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          Simulate UPI / Card / NetBanking
                        </span>
                      </span>
                    </button>

                    {values.consultationMode === "walk-in" && (<button type="button" onClick={() => setValues((v) => ({ ...v, paymentOption: "pay_at_clinic" }))} className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${values.paymentOption === "pay_at_clinic"
                    ? "border-[#0D6E5C] bg-[#E8F8F5] ring-2 ring-[#0D9488]/20"
                    : "border-input bg-background hover:border-[#0D9488]/50"}`}>
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D6E5C]"/>
                        <span>
                          <span className="block text-xs font-bold text-foreground">
                            Pay at Clinic
                          </span>
                          <span className="block text-[11px] text-muted-foreground">
                            Pay during your walk-in visit
                          </span>
                        </span>
                      </button>)}
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary mt-6 w-full disabled:opacity-70 disabled:cursor-not-allowed" disabled={isSubmitting}>
                {isSubmitting ? (<>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true"/>
                    Submitting Request…
                  </>) : values.paymentOption === "test_payment" ? (<>
                    <CreditCard className="h-4 w-4" aria-hidden="true"/>
                    Proceed to Test Payment (₹{consultationFee})
                  </>) : (<>
                    <CalendarCheck className="h-4 w-4" aria-hidden="true"/>
                    Submit Appointment Request
                  </>)}
              </button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {values.paymentOption === "test_payment"
                ? "Test payment gateway — no real money is charged."
                : "This sends a request — the clinic confirms your slot over a call."}
              </p>
            </>)}
        </form>
      </div>

      {/* Test Payment Modal */}
      {showPaymentModal && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="test-payment-title" onClick={() => !paymentProcessing && setShowPaymentModal(false)}>
          <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" disabled={paymentProcessing} onClick={() => setShowPaymentModal(false)} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground disabled:opacity-50" aria-label="Close test payment modal">
              <X className="h-4 w-4"/>
            </button>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                Test Mode
              </span>
              <span className="text-xs font-semibold text-muted-foreground">SVV Clinic Checkout</span>
            </div>

            <h3 id="test-payment-title" className="mt-2 text-xl font-extrabold text-foreground">
              Complete Test Payment
            </h3>

            {/* Order summary */}
            <div className="mt-4 rounded-2xl border border-border bg-muted/30 p-4 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Patient</span>
                <span className="font-bold text-foreground">{values.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mode</span>
                <span className="font-bold capitalize text-[#0D6E5C]">
                  {values.consultationMode === "online" ? "Online Consultation" : "Walk-in Visit"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Doctor</span>
                <span className="font-bold text-foreground">
                  {values.doctor || "Any Available Doctor"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date & Slot</span>
                <span className="font-bold text-foreground">
                  {values.date} • {values.time}
                </span>
              </div>
              <div className="border-t border-border pt-2 mt-2 flex justify-between text-sm">
                <span className="font-bold text-foreground">Amount Payable</span>
                <span className="font-extrabold text-[#0D6E5C]">₹{consultationFee}</span>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-foreground">Select Test Payment Method</p>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => setTestMethod("test_upi")} className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-bold transition-all ${testMethod === "test_upi"
                ? "border-[#0D6E5C] bg-[#E8F8F5] text-[#0D6E5C]"
                : "border-input bg-background text-muted-foreground"}`}>
                  <Smartphone className="h-4 w-4"/>
                  UPI
                </button>
                <button type="button" onClick={() => setTestMethod("test_card")} className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-bold transition-all ${testMethod === "test_card"
                ? "border-[#0D6E5C] bg-[#E8F8F5] text-[#0D6E5C]"
                : "border-input bg-background text-muted-foreground"}`}>
                  <CreditCard className="h-4 w-4"/>
                  Card
                </button>
                <button type="button" onClick={() => setTestMethod("test_netbanking")} className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-bold transition-all ${testMethod === "test_netbanking"
                ? "border-[#0D6E5C] bg-[#E8F8F5] text-[#0D6E5C]"
                : "border-input bg-background text-muted-foreground"}`}>
                  <Landmark className="h-4 w-4"/>
                  NetBanking
                </button>
              </div>

              <div className="mt-3 rounded-xl border border-input bg-background p-3 text-xs">
                {testMethod === "test_upi" && (<div>
                    <label htmlFor="test-upi-id" className="mb-1 block font-bold text-foreground">
                      Test UPI ID
                    </label>
                    <input id="test-upi-id" type="text" value={testUpiId} onChange={(e) => setTestUpiId(e.target.value)} className="w-full rounded-lg border border-input bg-muted/20 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"/>
                  </div>)}
                {testMethod === "test_card" && (<div className="space-y-1 text-muted-foreground">
                    <p className="font-bold text-foreground">Test Visa Card</p>
                    <p className="font-mono">4111 •••• •••• 1111 | Exp: 12/30 | CVV: 123</p>
                  </div>)}
                {testMethod === "test_netbanking" && (<div>
                    <label htmlFor="test-bank" className="mb-1 block font-bold text-foreground">
                      Test Bank
                    </label>
                    <select id="test-bank" value={testBank} onChange={(e) => setTestBank(e.target.value)} className="w-full rounded-lg border border-input bg-muted/20 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none">
                      <option value="SBI Test Bank">SBI Test Bank</option>
                      <option value="HDFC Test Bank">HDFC Test Bank</option>
                      <option value="ICICI Test Bank">ICICI Test Bank</option>
                    </select>
                  </div>)}
              </div>
            </div>

            {paymentError && (<div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5"/>
                <span>{paymentError}</span>
              </div>)}

            <div className="mt-5 space-y-2">
              <button type="button" disabled={paymentProcessing || isSubmitting} onClick={() => handleSimulateTestPayment(true)} className="btn-primary w-full disabled:opacity-70">
                {paymentProcessing || isSubmitting ? (<>
                    <Loader2 className="h-4 w-4 animate-spin"/>
                    Processing Test Payment…
                  </>) : (<>
                    <ShieldCheck className="h-4 w-4"/>
                    Pay ₹{consultationFee} (Simulate Success)
                  </>)}
              </button>

              <button type="button" disabled={paymentProcessing || isSubmitting} onClick={() => handleSimulateTestPayment(false)} className="w-full rounded-xl border border-border bg-background py-2 text-xs font-bold text-muted-foreground hover:bg-muted/50 hover:text-foreground disabled:opacity-50">
                Simulate Payment Failure
              </button>
            </div>
          </div>
        </div>)}
    </section>);
}
function Field({ id, label, value, onChange, error, placeholder, type = "text", inputMode, autoComplete, min, required, }) {
    return (<div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-foreground">
        {label}
        {required && (<span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>)}
      </label>
      <input id={id} name={id} type={type} inputMode={inputMode} autoComplete={autoComplete} min={min} value={value} onChange={onChange} placeholder={placeholder} required={required} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${error ? "border-destructive" : "border-input"}`}/>
      {error && (<p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
          {error}
        </p>)}
    </div>);
}
