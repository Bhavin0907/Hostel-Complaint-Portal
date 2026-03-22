import os
from datetime import date

from dotenv import load_dotenv
import mysql.connector

load_dotenv()
from flask import Flask, jsonify, request
from mysql.connector import Error
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)


@app.before_request
def handle_cors_preflight():
    if request.method == "OPTIONS":
        r = app.make_response(("", 204))
        r.headers["Access-Control-Allow-Origin"] = "*"
        r.headers["Access-Control-Allow-Headers"] = "Content-Type"
        r.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS"
        return r


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS"
    return response


def get_db():
    return mysql.connector.connect(
        host=os.environ.get("MYSQL_HOST", "localhost"),
        port=int(os.environ.get("MYSQL_PORT", "3306")),
        user=os.environ.get("MYSQL_USER", "root"),
        password=os.environ.get("MYSQL_PASSWORD", ""),
        database=os.environ.get("MYSQL_DB", "hostel_complaint"),
    )


def close_db(conn, cursor):
    if cursor is not None:
        cursor.close()
    if conn is not None and conn.is_connected():
        conn.close()


def json_mysql_error(e: Error, status_code=500):
    return (
        jsonify(
            {
                "success": False,
                "error": str(e),
                "errno": getattr(e, "errno", None),
            }
        ),
        status_code,
    )


def normalize_status(raw):
    """Map input to 'Pending' or 'Resolved'; invalid values return None."""
    if raw is None:
        return None
    s = str(raw).strip().lower()
    if s == "pending":
        return "Pending"
    if s == "resolved":
        return "Resolved"
    return None


@app.route("/", methods=["GET"])
def root():
    return (
        jsonify(
            {
                "success": True,
                "service": "Hostel Complaint Portal API",
                "status": "ok",
                "endpoints": {
                    "POST /login": "Login",
                    "POST /register": "Register student",
                    "POST /complaint": "Submit complaint",
                    "GET /complaints": "List complaints",
                    "PUT /update-status": "Update complaint status",
                    "GET /stats": "Complaint statistics",
                },
            }
        ),
        200,
    )


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password")
    student_id_param = data.get("student_id")

    if password is None or str(password).strip() == "":
        return (
            jsonify({"success": False, "error": "password is required"}),
            400,
        )

    conn = cursor = None
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)

        if student_id_param is not None and str(student_id_param).strip() != "":
            try:
                sid = int(student_id_param)
            except (TypeError, ValueError):
                return (
                    jsonify({"success": False, "error": "student_id must be a number"}),
                    400,
                )
            cursor.execute(
                """
                SELECT student_id, name, dob, phn_no, age, `password`
                FROM Student
                WHERE student_id = %s
                """,
                (sid,),
            )
        elif username:
            cursor.execute(
                """
                SELECT student_id, name, dob, phn_no, age, `password`
                FROM Student
                WHERE name = %s
                """,
                (username,),
            )
        else:
            return (
                jsonify(
                    {
                        "success": False,
                        "error": "username (name) or student_id is required",
                    }
                ),
                400,
            )
        row = cursor.fetchone()
        stored = row.get("password") if row else None
        if not row or not stored:
            return jsonify({"success": False, "error": "Invalid username or password"}), 401

        stored_str = str(stored)
        # Werkzeug 3+ defaults to scrypt; older hashes use pbkdf2 — both need check_password_hash
        if stored_str.startswith(("pbkdf2:", "scrypt:", "argon2")):
            ok = check_password_hash(stored_str, password)
        else:
            ok = stored_str == password

        if not ok:
            return jsonify({"success": False, "error": "Invalid username or password"}), 401

        row.pop("password", None)
        if row.get("dob") is not None and hasattr(row["dob"], "isoformat"):
            row["dob"] = row["dob"].isoformat()
        return jsonify({"success": True, "student": row}), 200
    except Error as e:
        return json_mysql_error(e)
    finally:
        close_db(conn, cursor)


@app.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    student_id = data.get("student_id")
    name = (data.get("name") or "").strip()
    dob = data.get("dob")
    phn_no = data.get("phn_no")
    age = data.get("age")
    password = data.get("password")

    if (
        student_id is None
        or not name
        or dob is None
        or phn_no is None
        or age is None
        or password is None
        or str(password).strip() == ""
    ):
        return (
            jsonify(
                {
                    "success": False,
                    "error": "student_id, name, dob, phn_no, age, and password are required",
                }
            ),
            400,
        )

    password_hash = generate_password_hash(password)

    conn = cursor = None
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT 1 FROM Student WHERE student_id = %s LIMIT 1",
            (student_id,),
        )
        if cursor.fetchone() is not None:
            return (
                jsonify({"success": False, "error": "Student ID already exists"}),
                409,
            )

        cursor.execute(
            """
            INSERT INTO Student (student_id, name, dob, phn_no, age, `password`)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (student_id, name, dob, phn_no, age, password_hash),
        )
        conn.commit()
        return jsonify({"success": True, "student_id": student_id}), 201
    except Error as e:
        if conn is not None:
            conn.rollback()
        if getattr(e, "errno", None) == 1062:
            return (
                jsonify({"success": False, "error": "Student ID already exists"}),
                409,
            )
        return json_mysql_error(e, 400)
    finally:
        close_db(conn, cursor)


@app.route("/complaint", methods=["POST"])
def add_complaint():
    data = request.get_json(silent=True) or {}
    complaint_type = (data.get("complaint_type") or "").strip()
    description = data.get("description")
    student_id = data.get("student_id")
    hostel_id = data.get("hostel_id")
    complaint_date = data.get("date")

    raw_status = data.get("status")
    if raw_status is None:
        status = "Pending"
    else:
        status = normalize_status(raw_status)
        if status is None:
            return (
                jsonify(
                    {
                        "success": False,
                        "error": 'status must be "Pending" or "Resolved"',
                    }
                ),
                400,
            )

    if not complaint_type or description is None or student_id is None or hostel_id is None:
        return (
            jsonify(
                {
                    "success": False,
                    "error": "complaint_type, description, student_id, and hostel_id are required",
                }
            ),
            400,
        )

    if complaint_date is None:
        complaint_date = date.today().isoformat()

    conn = cursor = None
    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "SELECT 1 FROM Student WHERE student_id = %s LIMIT 1",
            (student_id,),
        )
        if cursor.fetchone() is None:
            return (
                jsonify({"success": False, "error": "invalid student_id"}),
                400,
            )

        cursor.execute(
            "SELECT 1 FROM Hostel WHERE hostel_id = %s LIMIT 1",
            (hostel_id,),
        )
        if cursor.fetchone() is None:
            return (
                jsonify({"success": False, "error": "invalid hostel_id"}),
                400,
            )

        cursor.execute(
            """
            INSERT INTO Complaint (complaint_type, description, date, status, student_id, hostel_id)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (complaint_type, description, complaint_date, status, student_id, hostel_id),
        )
        conn.commit()
        return jsonify({"success": True, "complaint_id": cursor.lastrowid}), 201
    except Error as e:
        if conn is not None:
            conn.rollback()
        return json_mysql_error(e, 400)
    finally:
        close_db(conn, cursor)


@app.route("/complaints", methods=["GET"])
def list_complaints():
    conn = cursor = None
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT
                c.complaint_id,
                c.complaint_type,
                c.description,
                c.date,
                c.status,
                c.student_id,
                c.hostel_id,
                s.name AS student_name
            FROM Complaint c
            INNER JOIN Student s ON c.student_id = s.student_id
            ORDER BY c.complaint_id
            """
        )
        rows = cursor.fetchall()
        for row in rows:
            if row.get("date") is not None and hasattr(row["date"], "isoformat"):
                row["date"] = row["date"].isoformat()
        return jsonify({"success": True, "complaints": rows}), 200
    except Error as e:
        return json_mysql_error(e)
    finally:
        close_db(conn, cursor)


@app.route("/update-status", methods=["PUT"])
def update_status():
    data = request.get_json(silent=True) or {}
    complaint_id = data.get("complaint_id")
    raw = data.get("status")

    if complaint_id is None or raw is None:
        return (
            jsonify({"success": False, "error": "complaint_id and status are required"}),
            400,
        )

    status = normalize_status(raw)
    if status is None:
        return (
            jsonify(
                {"success": False, "error": 'status must be "Pending" or "Resolved"'}
            ),
            400,
        )

    conn = cursor = None
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE Complaint SET status = %s WHERE complaint_id = %s",
            (status, complaint_id),
        )
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"success": False, "error": "complaint not found"}), 404
        return (
            jsonify({"success": True, "complaint_id": complaint_id, "status": status}),
            200,
        )
    except Error as e:
        if conn is not None:
            conn.rollback()
        return json_mysql_error(e)
    finally:
        close_db(conn, cursor)


@app.route("/stats", methods=["GET"])
def stats():
    conn = cursor = None
    try:
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT
                COUNT(*) AS total_complaints,
                COALESCE(
                    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END),
                    0
                ) AS pending_complaints
            FROM Complaint
            """
        )
        row = cursor.fetchone()
        total = int(row["total_complaints"] or 0)
        pending = int(row["pending_complaints"] or 0)
        return (
            jsonify(
                {
                    "success": True,
                    "total_complaints": total,
                    "pending_complaints": pending,
                }
            ),
            200,
        )
    except Error as e:
        return json_mysql_error(e)
    finally:
        close_db(conn, cursor)


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG", "1") == "1")
