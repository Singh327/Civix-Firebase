import { createUserWithEmailAndPassword, signInWithEmailAndPassword,signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";



const API_URL = process.env.REACT_APP_API_URL;

// --------------------------------------------------
// 🔐 AUTH HEADER HELPER
// --------------------------------------------------
function getAuthHeaders(isFormData = false) {
  const token = localStorage.getItem("token");
  if (!token) return isFormData ? {} : { "Content-Type": "application/json" };

  if (isFormData) {
    return { Authorization: `Bearer ${token}` };
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// --------------------------------------------------
// 🔐 AUTH (FIREBASE + USER SYNC)
// --------------------------------------------------
export async function registerUser({
  name,
  email,
  role,
  password,
  location,
  latitude,
  longitude,
}) {
  try {
    // 1️⃣ Firebase signup
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    const token = await userCred.user.getIdToken();

    // 2️⃣ Sync user with backend
    const res = await fetch(`${API_URL}/api/user/sync`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        role,
        location,
        latitude,
        longitude,
      }),
    });

    const data = await res.json();

    // 3️⃣ Store auth info (SAFE)
    const finalRole = data?.user?.role || "citizen";

    localStorage.setItem("token", token);
    localStorage.setItem("role", finalRole);

    return {
      success: true,
      user: { ...data.user, role: finalRole },
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
}


export async function loginUser({ email, password }) {
  try {
    // 1️⃣ Firebase login
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    const token = await userCred.user.getIdToken();

    // 2️⃣ Sync user with backend
    const res = await fetch(`${API_URL}/api/user/sync`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    
    // 3️⃣ Store auth info
   const role = data?.user?.role || "citizen";

localStorage.setItem("token", token);
localStorage.setItem("role", role);

return { success: true, user: { ...data.user, role } };

  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function getProfile() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const res = await fetch(`${API_URL}/api/user/sync`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  console.log(data);
  return data;
}

export async function getAdminProfile() {
  const data = await getProfile();

  // Optional safety check
  if (!data?.user || data?.user.role !== "admin") {
    throw new Error("Not authorized as admin");
  }

  return data.user;
}


export async function logoutUser() {
  await signOut(auth);
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  return { success: true };
}

export async function getVolunteers() {
  const res = await fetch(`${API_URL}/api/volunteers`, {
    headers: getAuthHeaders(),
  });

  const json = await res.json();

  // normalize response
  return {
    ok: res.ok,
    data: json.volunteers || json.data || []
  };
}



// --------------------------------------------------
// 🧾 COMPLAINTS
// --------------------------------------------------
export async function createComplaint({ title, description, category, priority, location, photo }) {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("description", description);
  formData.append("category", category);
  if (priority) formData.append("priority", priority);

  if (location) {
    const [lat, lng] = location.split(",").map(Number);
    formData.append("location[type]", "Point");
    formData.append("location[coordinates][]", lng);
    formData.append("location[coordinates][]", lat);
  }

  if (photo) formData.append("photo", photo);

  const res = await fetch(`${API_URL}/api/complaints`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: formData,
  });

  return { ok: res.ok, data: await res.json() };
}

export async function getMyComplaints() {
  const res = await fetch(`${API_URL}/api/complaints/me`, {
    headers: getAuthHeaders(),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function getAllComplaints(query = "") {
  const res = await fetch(`${API_URL}/api/complaints${query}`, {
    headers: getAuthHeaders(),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function assignVolunteer(complaintId, volunteerId) {
  const res = await fetch(`${API_URL}/api/complaints/${complaintId}/assign`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ volunteer_id: volunteerId }),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function getAssignedComplaints() {
  const res = await fetch(`${API_URL}/api/complaints/volunteers/me/complaints`, {
    headers: getAuthHeaders(),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function updateComplaintStatus(id, status) {
  const res = await fetch(`${API_URL}/api/complaints/${id}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });
  return { ok: res.ok, data: await res.json() };
}

// --------------------------------------------------
// 🗳️ POLLS
// --------------------------------------------------
export async function getAllPolls() {
  const res = await fetch(`${API_URL}/api/polls`, {
    headers: getAuthHeaders(),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function createPoll(pollData) {
  const res = await fetch(`${API_URL}/api/polls`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(pollData),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function submitVote(pollId, selected_option) {
  const res = await fetch(`${API_URL}/api/polls/${pollId}/vote`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ selected_option }),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function getPollResults(pollId) {
  const res = await fetch(`${API_URL}/api/polls/${pollId}/results`, {
    headers: getAuthHeaders(),
  });
  return { ok: res.ok, data: await res.json() };
}

// --------------------------------------------------
// 📊 REPORTS
// --------------------------------------------------
export async function getEngagementReport() {
  const res = await fetch(`${API_URL}/api/reports/engagement`, {
    headers: getAuthHeaders(),
  });
  return { ok: res.ok, data: await res.json() };
}
