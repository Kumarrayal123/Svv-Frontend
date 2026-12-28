const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://backend.svvclinic.com/api";

// ─────────────────────────────────────────────────────────────
// Doctors API (clientId based)
// ─────────────────────────────────────────────────────────────
export const DEFAULT_CLIENT_ID = "CLI-2026-0001";
export const DOCTORS_API_BASE_URL =
  import.meta.env.VITE_DOCTORS_API_BASE_URL || "https://backend.svvclinic.com/api";

export function getTimelyDoctorsApiUrl(clientId = DEFAULT_CLIENT_ID) {
  return `${DOCTORS_API_BASE_URL}/doctors/getalldoctors?clientId=${encodeURIComponent(clientId)}`;
}

/**
 * Fetch doctors for a given clientId from:
 * GET https://backend.svvclinic.com/api/doctors/getalldoctors?clientId=CLI-2026-0001
 */
export async function fetchDoctorsFromTimelyApi(clientId = DEFAULT_CLIENT_ID) {
  const url = getTimelyDoctorsApiUrl(clientId);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (response.ok) {
      const result = await response.json();
      if (Array.isArray(result)) return result;
      if (result.success && Array.isArray(result.data)) {
        return result.data;
      }
      if (Array.isArray(result.doctors)) return result.doctors;
    }
  } catch (err) {
    console.error("[api] Failed to fetch doctors by clientId:", err);
  }

  return [];
}

// ─────────────────────────────────────────────────────────────
// Appointment Slots
// ─────────────────────────────────────────────────────────────
export async function fetchDoctorSlotsApi(doctorId, date) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/appointments/slots/${doctorId}?date=${date}`
    );
    if (res.ok) {
      const result = await res.json();
      if (result.success && Array.isArray(result.slots)) return result.slots;
    }
  } catch {
    /* backend not reachable */
  }

  try {
    const res = await fetch(
      `https://api.timelyhealth.in/api/appointment-slots/doctorslots/${doctorId}?date=${date}`
    );
    if (res.ok) {
      const result = await res.json();
      if (result.success && Array.isArray(result.slots)) return result.slots;
    }
  } catch {
    /* CORS blocked in dev */
  }

  return [];
}

// ─────────────────────────────────────────────────────────────
// Appointments
// ─────────────────────────────────────────────────────────────
export async function createAppointmentApi(payload) {
  const response = await fetch(`${API_BASE_URL}/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to submit appointment request");
  }
  return data;
}

export async function fetchAppointmentsApi(params) {
  const query = new URLSearchParams();
  if (params?.status) query.append("status", params.status);
  if (params?.date) query.append("date", params.date);

  const response = await fetch(`${API_BASE_URL}/appointments?${query.toString()}`);
  return await response.json();
}

export async function fetchAppointmentStatsApi() {
  const response = await fetch(`${API_BASE_URL}/appointments/stats`);
  return await response.json();
}

export async function updateAppointmentStatusApi(id, status, notes, payment) {
  const response = await fetch(`${API_BASE_URL}/appointments/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...(status ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(payment || {}),
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to update appointment");
  }
  return data;
}

export async function deleteAppointmentApi(id) {
  const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
    method: "DELETE",
  });
  return await response.json();
}

// ─────────────────────────────────────────────────────────────
// Site content
// ─────────────────────────────────────────────────────────────
export async function fetchSiteContentApi() {
  const response = await fetch(`${API_BASE_URL}/content`);
  return await response.json();
}

export async function updateSiteContentApi(content) {
  const response = await fetch(`${API_BASE_URL}/content`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  });
  return await response.json();
}

export async function resetSiteContentApi() {
  const response = await fetch(`${API_BASE_URL}/content/reset`, {
    method: "POST",
  });
  return await response.json();
}

export async function uploadImageApi(file) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_BASE_URL}/content/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to upload image");
  }
  return data;
}

// ─────────────────────────────────────────────────────────────
// Auth / Health
// ─────────────────────────────────────────────────────────────
export async function loginApi(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Invalid email or password");
  }
  return data;
}

export async function fetchHealthApi() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return await response.json();
}

// ─────────────────────────────────────────────────────────────
// Blogs
// ─────────────────────────────────────────────────────────────
export async function fetchBlogsApi(params = {}) {
  const query = new URLSearchParams();
  if (params.includeDrafts) query.append("includeDrafts", "true");
  if (params.category && params.category !== "all") query.append("category", params.category);
  if (params.clientId) query.append("clientId", params.clientId);
  const qs = query.toString();
  const response = await fetch(`${API_BASE_URL}/blogs${qs ? `?${qs}` : ""}`);
  return await response.json();
}

export async function fetchBlogByIdOrSlugApi(idOrSlug) {
  const response = await fetch(
    `${API_BASE_URL}/blogs/${encodeURIComponent(idOrSlug)}`
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to load blog post");
  }
  return data;
}

export async function createBlogApi(payload) {
  const response = await fetch(`${API_BASE_URL}/blogs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to create blog post");
  }
  return data;
}

export async function updateBlogApi(id, payload) {
  const response = await fetch(`${API_BASE_URL}/blogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to update blog post");
  }
  return data;
}

export async function deleteBlogApi(id) {
  const response = await fetch(`${API_BASE_URL}/blogs/${id}`, {
    method: "DELETE",
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to delete blog post");
  }
  return data;
}
