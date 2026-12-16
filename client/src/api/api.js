const API_URL = "http://localhost:3001/api";

export async function getCOA() {
  const response = await fetch(`${API_URL}/coa`);
  if (!response.ok) throw new Error("Failed to fetch COA data");
  return response.json();
}

export async function addCOA(data) {
  const response = await fetch(`${API_URL}/coa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Failed to add COA");
  return response.json();
}

export async function updateCOA(id, data) {
  const response = await fetch(`${API_URL}/coa/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Failed to update COA");
  return response.json();
}

export async function deleteCOA(id) {
  const response = await fetch(`${API_URL}/coa/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Failed to delete COA");
  return response.json();
}

// API function for Excel import
export async function importCOA(formData) {
  const response = await fetch(`${API_URL}/coa/import`, {
    method: "POST",
    body: formData, // Omit Content-Type header so the browser sets multipart/form-data automatically
  });

  if (!response.ok) throw new Error("Failed to import Excel file");
  return response.json();
}

export async function getKegiatanCOA() {
  const response = await fetch(`${API_URL}/kegiatan-coa`);
  if (!response.ok) throw new Error("Failed to fetch COA Input data");
  return response.json();
}

export async function addKegiatanCOA(data) {
  const response = await fetch(`${API_URL}/kegiatan-coa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || "Failed to save COA Input");
  }
  return response.json();
}

export async function deleteKegiatanCOA(id) {
  const response = await fetch(`${API_URL}/kegiatan-coa/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Failed to delete COA Input data");
  return response.json();
}