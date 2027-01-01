import { createClient } from "@/lib/supabase/client";

// Use relative path for client-side fetches to go through Next.js proxy.
// This matches the configuration in auth.ts and next.config.ts
const API_URL = "/api/proxy"

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Please sign in to continue.");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${session.access_token}`);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const requestOptions: RequestInit = { ...options, headers, cache: "no-store" };
  let res = await fetch(`${API_URL}${endpoint}`, requestOptions);

  if (res.status === 401) {
    const { data: { session: refreshedSession }, error } = await supabase.auth.refreshSession();
    if (refreshedSession && !error) {
      headers.set("Authorization", `Bearer ${refreshedSession.access_token}`);
      res = await fetch(`${API_URL}${endpoint}`, requestOptions);
    }
  }

  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login";
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw new Error(errorData.detail || `API Error: ${res.statusText}`)
  }

  return res.json()
}

export async function fetchProjects() {
  return fetchWithAuth("/projects")
}

export async function getDashboardSummary() {
  return fetchWithAuth("/dashboard/summary")
}

// --- Scans & Targets ---

export async function getOrCreateDefaultProject() {
  const projects = await fetchProjects();
  if (projects && projects.length > 0) {
    return projects[0];
  }
  
  const res = await fetchWithAuth('/projects', {
    method: 'POST',
    body: JSON.stringify({ name: 'Default Project', description: 'Auto-created' }),
  });
  return res;
}

export async function createTarget(projectId: string, value: string) {
  return fetchWithAuth(`/projects/${projectId}/targets`, {
    method: 'POST',
    body: JSON.stringify({ value }),
  });
}

export async function createScan(targetId: string, tool: string = 'nmap', profile: string = 'full') {
  try {
    const data = await fetchWithAuth(`/scans/targets/${targetId}`, {
      method: 'POST',
      body: JSON.stringify({ tool, profile }),
    });
    // Contract: { scan_id: UUID, status: string }
    if (!data.scan_id) {
       console.error("Backend failed to return scan_id", data);
       throw new Error("Scan initiation failed: Missing scan ID");
    }
    return data;
  } catch (error) {
    console.error("Error creating scan:", error);
    throw error;
  }
}

export async function getAllScans() {
  try {
    return await fetchWithAuth('/scans');
  } catch (error) {
    console.error("Error fetching all scans:", error);
    return []; // Return empty array on failure to prevent UI crash
  }
}

export async function getScan(scanId: string) {
  if (!scanId) throw new Error("scanId is required");
  try {
    return await fetchWithAuth(`/scans/${scanId}`);
  } catch (error) {
    console.error(`Error fetching scan ${scanId}:`, error);
    throw error;
  }
}

export async function getScanStatus(scanId: string) {
  if (!scanId) throw new Error("scanId is required");
  try {
    return await fetchWithAuth(`/scans/${scanId}/status`);
  } catch (error) {
    console.error(`Error fetching scan status for ${scanId}:`, error);
    throw error;
  }
}

