from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime

app = Flask(__name__)
CORS(app)

DB = "incidents.db"

# Connexion DB
def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

# Création table si pas existante
def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

# GET - tous les incidents
@app.route("/api/incidents", methods=["GET"])
def get_incidents():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM incidents")
    rows = cur.fetchall()
    conn.close()
    
    incidents = []
    for row in rows:
        incidents.append({
            "id": row["id"],
            "title": row["title"],
            "description": row["description"],
            "priority": row["priority"],
            "status": row["status"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"]
        })
    return jsonify(incidents)

# POST - créer un incident
@app.route("/api/incidents", methods=["POST"])
def create_incident():
    data = request.get_json()
    if not data or not all(k in data for k in ("title", "description", "priority")):
        return jsonify({"error": "Données invalides"}), 400
    
    now = datetime.now().isoformat(timespec='minutes')
    conn = get_db()
    conn.execute(
        "INSERT INTO incidents (title, description, priority, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        (data["title"], data["description"], data["priority"], "Open", now, now)
    )
    conn.commit()
    conn.close()
    
    return jsonify({"message": "Incident créé"}), 201

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
