const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// crear/abrir la base de datos SQLite (archivo local en el servidor)
const db = new sqlite3.Database("contactos.db");

// crear tabla si no existe
db.run(`
  CREATE TABLE IF NOT EXISTS contactos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL,
    telefono TEXT
  )
`);

// CRUD endpoints

// insertar contacto
app.post("/contactos", (req, res) => {
  const { nombre, email, telefono } = req.body;

  if (!nombre || !email) {
    return res.status(400).json({ error: "Nombre y email son obligatorios." });
  }

  db.run(
    "INSERT INTO contactos (nombre, email, telefono) VALUES (?, ?, ?)",
    [nombre, email, telefono || ""],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        id: this.lastID,
        nombre,
        email,
        telefono: telefono || ""
      });
    }
  );
});

// listar todos los contactos
app.get("/contactos", (req, res) => {
  db.all("SELECT * FROM contactos", [], (err, filas) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(filas);
  });
});

// modificar contacto por id
app.put("/contactos/:id", (req, res) => {
  const { id } = req.params;
  const { nombre, email, telefono } = req.body;

  if (!nombre || !email) {
    return res.status(400).json({ error: "Nombre y email son obligatorios." });
  }

  db.run(
    "UPDATE contactos SET nombre = ?, email = ?, telefono = ? WHERE id = ?",
    [nombre, email, telefono || "", id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ cambios: this.changes });
    }
  );
});

// borrar contacto por id
app.delete("/contactos/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM contactos WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ borrados: this.changes });
  });
});

// para comprobar que la API vive
app.get("/", (req, res) => {
  res.send("API SQLite está funcionando.");
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
