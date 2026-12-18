import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getCOA,
  getKegiatanCOA,
  addKegiatanCOA,
  deleteKegiatanCOA,
} from "../api/api";

function InputCOA() {
  const [masterCOA, setMasterCOA] = useState([]);
  const [bidang, setBidang] = useState("Diakonia");
  const [namaKegiatan, setNamaKegiatan] = useState("Ibadah usia indah");
  const [rutinNonRutin, setRutinNonRutin] = useState("Routine");
  const [tipeTransaksi, setTipeTransaksi] = useState("Expenditure");

  const [items, setItems] = useState([
    { kode_coa: "", qty: 1, harga_satuan: 0, frekuensi: 1 },
  ]);

  const [riwayatList, setRiwayatList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [coaData, kegiatanData] = await Promise.all([
        getCOA(),
        getKegiatanCOA(),
      ]);
      // Load only active COA records (status === 1)
      setMasterCOA(coaData.filter((c) => c.status === 1));
      setRiwayatList(kegiatanData);
    } catch {
      // Ignore if the server is not responding yet
    }
  }

  function handleAddRow() {
    setItems([
      ...items,
      { kode_coa: "", qty: 1, harga_satuan: 0, frekuensi: 1 },
    ]);
  }

  function handleRemoveRow(index) {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  }

  function handleItemChange(index, field, value) {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  }

  function formatRupiah(amount) {
    return "Rp " + Number(amount || 0).toLocaleString("id-ID");
  }

  const totalKeseluruhan = items.reduce((sum, item) => {
    const subtotal =
      (Number(item.qty) || 0) *
      (Number(item.harga_satuan) || 0) *
      (Number(item.frekuensi) || 0);
    return sum + subtotal;
  }, 0);

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await addKegiatanCOA({
        bidang,
        nama_kegiatan: namaKegiatan,
        rutin_non_rutin: rutinNonRutin,
        tipe_transaksi: tipeTransaksi,
        items,
      });
      alert("Chart of Account input data saved successfully!");
      setItems([{ kode_coa: "", qty: 1, harga_satuan: 0, frekuensi: 1 }]);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to save data.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this activity data?"))
      return;
    try {
      await deleteKegiatanCOA(id);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    color: "#1e293b",
    backgroundColor: "#ffffff",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#334155",
    marginBottom: "6px",
  };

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

          <Link to="/" className="menu-item" style={{ textDecoration: "none" }}>
            <span className="menu-icon">▤</span>
            Master COA
          </Link>

          <Link
            to="/input-coa"
            className="menu-item active"
            style={{ textDecoration: "none" }}
          >
            <span className="menu-icon">✎</span>
            Input Chart of Account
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
            <strong>Input Chart of Account</strong>
          </div>

          <div className="topbar-right">
            <span className="admin-label">Administrator</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <section className="page-content">
          <div className="page-heading">
            <div>
              <h1>Input Chart of Account</h1>
              <p>
                Provide the activity information and the account details
                required for expenditures or receipts.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            {/* Card 1: Activity Information */}
            <section className="table-card" style={{ marginBottom: "24px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <h2 style={{ margin: "0 0 4px 0", fontSize: "16px" }}>
                    Activity Information
                  </h2>
                  <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                    Select the field classification, activity type, and
                    transaction type.
                  </p>
                </div>

                <span
                  style={{
                    backgroundColor: "#eff6ff",
                    color: "#2563eb",
                    padding: "4px 12px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  Key Data
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "18px 24px",
                }}
              >
                <div>
                  <label style={labelStyle}>
                    Field <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={bidang}
                    onChange={(e) => setBidang(e.target.value)}
                    placeholder="e.g., Diakonia"
                    style={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Activity Name <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={namaKegiatan}
                    onChange={(e) => setNamaKegiatan(e.target.value)}
                    placeholder="e.g., Ibadah usia indah"
                    style={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Routine / Non-Routine{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <select
                    value={rutinNonRutin}
                    onChange={(e) => setRutinNonRutin(e.target.value)}
                    style={inputStyle}
                    required
                  >
                    <option value="Routine">Routine</option>
                    <option value="Non-Routine">Non-Routine</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>
                    Expenditure or Receipt{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <select
                    value={tipeTransaksi}
                    onChange={(e) => setTipeTransaksi(e.target.value)}
                    style={inputStyle}
                    required
                  >
                    <option value="Expenditure">Expenditure</option>
                    <option value="Receipt">Receipt</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Card 2: INPUT Chart of Account */}
            <section className="table-card" style={{ marginBottom: "24px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <h2 style={{ margin: "0 0 4px 0", fontSize: "16px" }}>
                    Input Chart of Account
                  </h2>
                  <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                    Select an account code from Master COA, then enter the
                    quantity, unit price, and frequency.
                  </p>
                </div>

                <button
                  type="button"
                  className="add-button"
                  onClick={handleAddRow}
                >
                  <span>+</span> Add Row
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: "50px" }}>NO</th>
                      <th>ID / COA CODE</th>
                      <th style={{ width: "110px" }}>QTY</th>
                      <th style={{ width: "170px" }}>UNIT PRICE (RP)</th>
                      <th style={{ width: "120px" }}>FREQUENCY</th>
                      <th style={{ width: "150px" }}>SUBTOTAL</th>
                      <th className="action-column" style={{ width: "90px" }}>
                        ACTION
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.map((item, idx) => {
                      const subtotal =
                        (Number(item.qty) || 0) *
                        (Number(item.harga_satuan) || 0) *
                        (Number(item.frekuensi) || 0);

                      return (
                        <tr key={idx}>
                          <td style={{ color: "#64748b", fontWeight: "500" }}>
                            {idx + 1}
                          </td>

                          <td>
                            <select
                              value={item.kode_coa}
                              onChange={(e) =>
                                handleItemChange(idx, "kode_coa", e.target.value)
                              }
                              style={{ ...inputStyle, padding: "8px 10px" }}
                              required
                            >
                              <option value="">-- Select COA Account --</option>
                              {masterCOA.map((coa) => (
                                <option key={coa.id} value={coa.kode_coa}>
                                  {coa.kode_coa} - {coa.nama_coa}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td>
                            <input
                              type="number"
                              min="0"
                              value={item.qty}
                              onChange={(e) =>
                                handleItemChange(idx, "qty", e.target.value)
                              }
                              style={{ ...inputStyle, padding: "8px 10px" }}
                              required
                            />
                          </td>

                          <td>
                            <input
                              type="number"
                              min="0"
                              value={item.harga_satuan}
                              onChange={(e) =>
                                handleItemChange(
                                  idx,
                                  "harga_satuan",
                                  e.target.value
                                )
                              }
                              style={{ ...inputStyle, padding: "8px 10px" }}
                              required
                            />
                          </td>

                          <td>
                            <input
                              type="number"
                              min="0"
                              value={item.frekuensi}
                              onChange={(e) =>
                                handleItemChange(
                                  idx,
                                  "frekuensi",
                                  e.target.value
                                )
                              }
                              style={{ ...inputStyle, padding: "8px 10px" }}
                              required
                            />
                          </td>

                          <td style={{ fontWeight: "600", color: "#1e293b" }}>
                            {formatRupiah(subtotal)}
                          </td>

                          <td className="action-buttons">
                            <button
                              type="button"
                              className="delete-button"
                              onClick={() => handleRemoveRow(idx)}
                              disabled={items.length === 1}
                              style={{
                                opacity: items.length === 1 ? 0.5 : 1,
                                cursor:
                                  items.length === 1
                                    ? "not-allowed"
                                    : "pointer",
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Total & Save Button */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  marginTop: "20px",
                  paddingTop: "16px",
                  borderTop: "1px solid #f1f5f9",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "48px",
                    paddingRight: "90px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#64748b",
                      letterSpacing: "0.05em",
                    }}
                  >
                    GRAND TOTAL
                  </span>
                  <span
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: "#2563eb",
                    }}
                  >
                    {formatRupiah(totalKeseluruhan)}
                  </span>
                </div>

                <button
                  type="submit"
                  className="add-button"
                  disabled={loading}
                  style={{ padding: "10px 22px" }}
                >
                  <span>💾</span> {loading ? "Saving..." : "Save"}
                </button>
              </div>
            </section>
          </form>

          {/* Saved Activity Data */}
          {riwayatList.length > 0 && (
            <section className="table-card">
              <div className="table-heading">
                <div>
                  <h2>Saved Activity Data</h2>
                  <p>List of COA details for activities that have been saved.</p>
                </div>
              </div>

              {riwayatList.map((keg) => (
                <div
                  key={keg.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "16px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <div>
                      <span
                        className="status-badge status-active"
                        style={{ marginRight: "8px" }}
                      >
                        {keg.bidang}
                      </span>
                      <strong style={{ fontSize: "15px", marginRight: "8px" }}>
                        {keg.nama_kegiatan}
                      </strong>
                      <small style={{ color: "#64748b" }}>
                        ({keg.rutin_non_rutin} • {keg.tipe_transaksi})
                      </small>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <strong style={{ color: "#2563eb" }}>
                        {formatRupiah(keg.total_keseluruhan)}
                      </strong>
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDelete(keg.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>NO</th>
                          <th>ID COA</th>
                          <th>QTY</th>
                          <th>UNIT PRICE</th>
                          <th>FREQUENCY</th>
                          <th>SUBTOTAL</th>
                        </tr>
                      </thead>
                      <tbody>
                        {keg.items.map((item, i) => (
                          <tr key={item.id}>
                            <td>{i + 1}</td>
                            <td className="coa-code">{item.kode_coa}</td>
                            <td>{item.qty}</td>
                            <td>{formatRupiah(item.harga_satuan)}</td>
                            <td>{item.frekuensi}</td>
                            <td style={{ fontWeight: "600" }}>
                              {formatRupiah(item.subtotal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

export default InputCOA;