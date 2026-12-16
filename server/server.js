const express = require("express");
const cors = require("cors");
const multer = require("multer");
const xlsx = require("xlsx");
const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
});

function cleanText(value) {
  return value === undefined || value === null
    ? ""
    : String(value).trim();
}

function validateCOA(body) {
  const kode_coa = cleanText(body.kode_coa);
  const nama_coa = cleanText(body.nama_coa);
  const kategori_akun = cleanText(body.kategori_akun);
  const sub_kategori_akun = cleanText(body.sub_kategori_akun);

  if (
    !kode_coa ||
    !nama_coa ||
    !kategori_akun ||
    !sub_kategori_akun
  ) {
    return {
      error: "All COA fields are required.",
    };
  }

  return {
    value: {
      kode_coa,
      nama_coa,
      kategori_akun,
      sub_kategori_akun,
      deskripsi: cleanText(body.deskripsi),
      status: body.status === undefined ? 1 : Number(body.status),
    },
  };
}

// GET: Fetch all COA records
app.get("/api/coa", (req, res) => {
  try {
    const data = db
      .prepare("SELECT * FROM master_coa ORDER BY id DESC")
      .all();

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch COA data",
    });
  }
});

// POST: Add a new COA record
app.post("/api/coa", (req, res) => {
  try {
    const validated = validateCOA(req.body);

    if (validated.error) {
      return res.status(400).json({
        message: validated.error,
      });
    }

    const {
      kode_coa,
      nama_coa,
      kategori_akun,
      sub_kategori_akun,
      deskripsi,
      status,
    } = validated.value;

    if (![0, 1].includes(status)) {
      return res.status(400).json({
        message: "Invalid status.",
      });
    }

    const result = db.prepare(`
      INSERT INTO master_coa (
        kode_coa,
        nama_coa,
        kategori_akun,
        sub_kategori_akun,
        deskripsi,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      kode_coa,
      nama_coa,
      kategori_akun,
      sub_kategori_akun,
      deskripsi,
      status
    );

    const data = db
      .prepare("SELECT * FROM master_coa WHERE id = ?")
      .get(result.lastInsertRowid);

    res.status(201).json(data);
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "COA Code is already in use. Please enter another code.",
      });
    }

    console.error(error);

    res.status(500).json({
      message: "Failed to add COA",
    });
  }
});

// POST: Import COA from Excel / CSV
app.post("/api/coa/import", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const workbook = xlsx.read(req.file.buffer, {
      type: "buffer",
    });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(sheet);

    if (rows.length === 0) {
      return res.status(400).json({
        message: "Excel file is empty or has an invalid format",
      });
    }

    const insertStmt = db.prepare(`
      INSERT INTO master_coa (
        kode_coa,
        nama_coa,
        kategori_akun,
        sub_kategori_akun,
        deskripsi,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const imported = db.transaction((dataRows) => {
      let count = 0;

      for (const originalRow of dataRows) {
        const row = {};

        Object.keys(originalRow).forEach((key) => {
          row[key.trim().toLowerCase()] = originalRow[key];
        });

        const kode_coa = cleanText(
          row["kode coa"] ?? row["coa code"] ?? row.kode_coa
        );

        const nama_coa = cleanText(
          row["nama coa"] ??
          row["nama akun"] ??
          row["coa name"] ??
          row["account name"] ??
          row.nama_coa ??
          row.nama
        );

        const kategori_akun = cleanText(
          row["kategori akun"] ??
          row["account category"] ??
          row.kategori_akun
        );

        const sub_kategori_akun = cleanText(
          row["sub kategori akun"] ??
          row["subkategori akun"] ??
          row["account sub category"] ??
          row["account sub-category"] ??
          row.sub_kategori_akun
        );

        const deskripsi = cleanText(
          row["deskripsi"] ??
          row["description"] ??
          row.deskripsi
        );

        const status = row.status === undefined
          ? 1
          : Number(row.status);

        if (
          !kode_coa ||
          !nama_coa ||
          !kategori_akun ||
          !sub_kategori_akun
        ) {
          throw new Error(
            "Each row must contain COA Code, COA Name, Account Category, and Account Sub-Category."
          );
        }

        if (![0, 1].includes(status)) {
          throw new Error(
            `COA status for ${kode_coa} must be 0 or 1.`
          );
        }

        insertStmt.run(
          kode_coa,
          nama_coa,
          kategori_akun,
          sub_kategori_akun,
          deskripsi,
          status
        );

        count++;
      }

      return count;
    });

    const count = imported(rows);

    res.json({
      message: `${count} COA records imported successfully.`,
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "Import cancelled because a duplicate COA Code was found.",
      });
    }

    res.status(400).json({
      message: error.message || "Failed to process Excel file",
    });
  }
});

// PUT: Update COA
app.put("/api/coa/:id", (req, res) => {
  try {
    const validated = validateCOA(req.body);

    if (validated.error) {
      return res.status(400).json({
        message: validated.error,
      });
    }

    const {
      kode_coa,
      nama_coa,
      kategori_akun,
      sub_kategori_akun,
      deskripsi,
      status,
    } = validated.value;

    if (![0, 1].includes(status)) {
      return res.status(400).json({
        message: "Invalid status.",
      });
    }

    const id = Number(req.params.id);

    const result = db.prepare(`
      UPDATE master_coa
      SET
        kode_coa = ?,
        nama_coa = ?,
        kategori_akun = ?,
        sub_kategori_akun = ?,
        deskripsi = ?,
        status = ?
      WHERE id = ?
    `).run(
      kode_coa,
      nama_coa,
      kategori_akun,
      sub_kategori_akun,
      deskripsi,
      status,
      id
    );

    if (result.changes === 0) {
      return res.status(404).json({
        message: "COA not found",
      });
    }

    const data = db
      .prepare("SELECT * FROM master_coa WHERE id = ?")
      .get(id);

    res.json(data);
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "COA Code is already in use. Please enter another code.",
      });
    }

    console.error(error);

    res.status(500).json({
      message: "Failed to update COA",
    });
  }
});

// DELETE: Delete COA
app.delete("/api/coa/:id", (req, res) => {
  try {
    const result = db
      .prepare("DELETE FROM master_coa WHERE id = ?")
      .run(Number(req.params.id));

    if (result.changes === 0) {
      return res.status(404).json({
        message: "COA not found",
      });
    }

    res.json({
      message: "COA deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete COA",
    });
  }
});

// GET: Fetch all Activity data along with its COA items
app.get("/api/kegiatan-coa", (req, res) => {
  try {
    const kegiatanList = db
      .prepare("SELECT * FROM kegiatan_coa ORDER BY id DESC")
      .all();

    const getItemsStmt = db.prepare(`
      SELECT id, kode_coa, qty, harga_satuan, frekuensi, subtotal
      FROM kegiatan_coa_items
      WHERE kegiatan_id = ?
    `);

    const result = kegiatanList.map((kegiatan) => ({
      ...kegiatan,
      items: getItemsStmt.all(kegiatan.id),
    }));

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch COA Input data" });
  }
});

// POST: Save a new Activity along with its list of COA items
app.post("/api/kegiatan-coa", (req, res) => {
  try {
    const bidang = cleanText(req.body.bidang);
    const nama_kegiatan = cleanText(req.body.nama_kegiatan);
    const rutin_non_rutin = cleanText(req.body.rutin_non_rutin);
    const tipe_transaksi = cleanText(req.body.tipe_transaksi);
    const items = Array.isArray(req.body.items) ? req.body.items : [];

    if (!bidang || !nama_kegiatan || !rutin_non_rutin || !tipe_transaksi) {
      return res.status(400).json({
        message: "All Activity Information fields are required.",
      });
    }

    if (items.length === 0) {
      return res.status(400).json({
        message: "At least 1 COA row is required.",
      });
    }

    let totalKeseluruhan = 0;
    const parsedItems = items.map((item) => {
      const kode_coa = cleanText(item.kode_coa);
      if (!kode_coa) {
        throw new Error("All rows must include a COA ID (Manual Code).");
      }
      const qty = Number(item.qty) || 0;
      const harga_satuan = Number(item.harga_satuan) || 0;
      const frekuensi = Number(item.frekuensi) || 0;
      const subtotal = qty * harga_satuan * frekuensi;
      totalKeseluruhan += subtotal;

      return { kode_coa, qty, harga_satuan, frekuensi, subtotal };
    });

    const insertHeader = db.prepare(`
      INSERT INTO kegiatan_coa (
        bidang, nama_kegiatan, rutin_non_rutin, tipe_transaksi, total_keseluruhan
      )
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertItem = db.prepare(`
      INSERT INTO kegiatan_coa_items (
        kegiatan_id, kode_coa, qty, harga_satuan, frekuensi, subtotal
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const saveTransaction = db.transaction(() => {
      const headerResult = insertHeader.run(
        bidang,
        nama_kegiatan,
        rutin_non_rutin,
        tipe_transaksi,
        totalKeseluruhan
      );
      const kegiatanId = headerResult.lastInsertRowid;

      for (const item of parsedItems) {
        insertItem.run(
          kegiatanId,
          item.kode_coa,
          item.qty,
          item.harga_satuan,
          item.frekuensi,
          item.subtotal
        );
      }

      return kegiatanId;
    });

    const newId = saveTransaction();
    res.status(201).json({ id: newId, message: "Data saved successfully!" });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message || "Failed to save COA Input data",
    });
  }
});

// DELETE: Delete Activity COA record
app.delete("/api/kegiatan-coa/:id", (req, res) => {
  try {
    const result = db
      .prepare("DELETE FROM kegiatan_coa WHERE id = ?")
      .run(Number(req.params.id));

    if (result.changes === 0) {
      return res.status(404).json({ message: "Data not found" });
    }

    res.json({ message: "Data deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete data" });
  }
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});