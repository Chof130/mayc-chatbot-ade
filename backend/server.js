const fs = require("fs");
const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const port = process.env.PORT || 3000;
const frontendPath = path.join(__dirname, "..");
const databasePath = path.resolve(
    __dirname,
    process.env.DATABASE_PATH || "./data/leads.sqlite"
);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const database = new Database(databasePath);
database.pragma("journal_mode = WAL");
database.exec(`
    CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        credito TEXT NOT NULL,
        parcela TEXT NOT NULL,
        horario TEXT NOT NULL,
        atendimento TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
`);

const insertLead = database.prepare(`
    INSERT INTO leads (credito, parcela, horario, atendimento)
    VALUES (@credito, @parcela, @horario, @atendimento)
`);

app.use(express.json({ limit: "10kb" }));

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.post("/api/leads", (req, res) => {
    const fields = ["credito", "parcela", "horario", "atendimento"];
    const lead = {};

    for (const field of fields) {
        const value = req.body && req.body[field];

        if (typeof value !== "string" || !value.trim() || value.length > 120) {
            return res.status(400).json({
                error: `Campo inválido ou ausente: ${field}`
            });
        }

        lead[field] = value.trim();
    }

    try {
        const result = insertLead.run(lead);
        res.status(201).json({ id: result.lastInsertRowid });
    } catch (error) {
        console.error("Erro ao salvar atendimento:", error);
        res.status(500).json({ error: "Não foi possível salvar o atendimento." });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

app.get("/style.css", (req, res) => {
    res.sendFile(path.join(frontendPath, "style.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(frontendPath, "script.js"));
});

app.get("/assets/ademicon-consultor.jpeg", (req, res) => {
    res.sendFile(path.join(frontendPath, "assets", "ademicon-consultor.jpeg"));
});

app.listen(port, () => {
    console.log(`Servidor disponível em http://localhost:${port}`);
});
