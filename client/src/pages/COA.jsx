import { useEffect, useMemo, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  getCOA,
  addCOA,
  updateCOA,
  deleteCOA,
  importCOA,
} from "../api/api";

function COA() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [kategoriAkun, setKategoriAkun] = useState("");
  const [subKategoriAkun, setSubKategoriAkun] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [status, setStatus] = useState(1);

  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  async function loadData() {
    try {
      setLoading(true);
      const result = await getCOA();
      setData(result);
      setError("");
    } catch {
      setError("Unable to connect to the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredData = useMemo(() => {
    const keyword = search.toLowerCase();

    return data.filter((item) =>
      [
        item.kode_coa,
        item.nama_coa,
        item.kategori_akun,
        item.sub_kategori_akun,
      ].some((value) =>
        (value || "").toLowerCase().includes(keyword)
      )
    );
  }, [data, search]);

  function openAddModal() {
    setEditId(null);
    setKode("");
    setNama("");
    setKategoriAkun("");
    setSubKategoriAkun("");
    setDeskripsi("");
    setStatus(1);
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditId(item.id);
    setKode(item.kode_coa || "");
    setNama(item.nama_coa || "");
    setKategoriAkun(item.kategori_akun || "");
    setSubKategoriAkun(item.sub_kategori_akun || "");
    setDeskripsi(item.deskripsi || "");
    setStatus(item.status);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !kode.trim() ||
      !nama.trim() ||
      !kategoriAkun.trim() ||
      !subKategoriAkun.trim()
    ) {
      alert("All required fields must be filled.");
      return;
    }

    const payload = {
      kode_coa: kode.trim(),
      nama_coa: nama.trim(),
      kategori_akun: kategoriAkun.trim(),
      sub_kategori_akun: subKategoriAkun.trim(),
      deskripsi: deskripsi.trim(),
      status,
    };

    try {
      if (editId) {
        await updateCOA(editId, payload);
      } else {
        await addCOA(payload);
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.message || "An error occurred while saving COA.");
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${item.kode_coa}?`
    );

    if (!confirmed) return;

    try {
      await deleteCOA(item.id);
      await loadData();
    } catch {
      alert("Failed to delete COA.");
    }
  }

  async function handleFileChange(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      alert("Unsupported file format. Please use Excel or CSV.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      await importCOA(formData);
      alert("Excel data imported successfully!");
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to import Excel file.");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">T</div>
          <span>TOP_SECRET</span>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <div className="sidebar-menu">
          <div className="menu-item">
            <span className="menu-icon">▦</span>
            Dashboard
          </div>

          <Link
            to="/"
            className="menu-item active"
            style={{ textDecoration: "none" }}
          >
            <span className="menu-icon">▤</span>
            Master COA
          </Link>

          <Link
            to="/input-coa"
            className="menu-item"
            style={{ textDecoration: "none" }}
          >
            <span className="menu-icon">✎</span>
            Input COA
          </Link>
        </div>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Admin</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Master Data</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Master COA</strong>
          </div>

          <div className="topbar-right">
            <span className="admin-label">Administrator</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <section className="page-content">
          <div className="page-heading">
            <div>
              <h1>Master COA</h1>
              <p>Manage requirement data for organizing events.</p>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
              />

              <button
                className="add-button"
                style={{ backgroundColor: "#107c41" }}
                onClick={() => fileInputRef.current.click()}
              >
                <span>📊</span> Import Excel
              </button>

              <button className="add-button" onClick={openAddModal}>
                <span>+</span> Add COA
              </button>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon">▤</div>
            <div>
              <span>Total COA</span>
              <h2>{data.length}</h2>
            </div>
          </div>

          <section className="table-card">
            <div className="table-heading">
              <div>
                <h2>COA List</h2>
                <p>List of all registered event requirements.</p>
              </div>

              <div className="search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search COA code, name, category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>COA Code</th>
                    <th>COA Name</th>
                    <th>Account Category</th>
                    <th>Account Sub-Category</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th className="action-column">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="empty-state">
                        Loading data...
                      </td>
                    </tr>
                  ) : filteredData.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="empty-state">
                        {search
                          ? "No COA data found."
                          : "No COA data yet. Click Add COA to get started."}
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr key={item.id}>
                        <td className="coa-code">
                          {item.kode_coa || "-"}
                        </td>

                        <td className="coa-name">
                          {item.nama_coa}
                        </td>

                        <td>{item.kategori_akun || "-"}</td>

                        <td>{item.sub_kategori_akun || "-"}</td>

                        <td>{item.deskripsi || "-"}</td>

                        <td>
                          <span
                            className={`status-badge ${
                              item.status === 1
                                ? "status-active"
                                : "status-inactive"
                            }`}
                          >
                            {item.status === 1
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td className="action-buttons">
                          <button
                            className="edit-button"
                            onClick={() => openEditModal(item)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(item)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              Showing {filteredData.length} of {data.length} entries
            </div>
          </section>
        </section>
      </main>

      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editId ? "Edit COA" : "Add COA"}</h2>
                <p>Complete the event requirement details.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>COA Code</label>
              <input
                type="text"
                placeholder="Enter COA code"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                required
                autoFocus
              />

              <label>COA Name</label>
              <input
                type="text"
                placeholder="Enter COA name"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
              />

              <label>Account Category</label>
              <input
                type="text"
                placeholder="Enter account category"
                value={kategoriAkun}
                onChange={(e) => setKategoriAkun(e.target.value)}
                required
              />

              <label>Account Sub-Category</label>
              <input
                type="text"
                placeholder="Enter account sub-category"
                value={subKategoriAkun}
                onChange={(e) => setSubKategoriAkun(e.target.value)}
                required
              />

              <label>Description</label>
              <textarea
                placeholder="Enter COA description (optional)"
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows="4"
              />

              {editId && (
                <>
                  <label>Status</label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(Number(e.target.value))
                    }
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                </>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button">
                  {editId ? "Save Changes" : "Save COA"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default COA;