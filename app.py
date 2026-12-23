import secrets
import os
from dotenv import load_dotenv

load_dotenv()
import joblib
from flask_cors import CORS
from flask import Flask, render_template, request, session, redirect, jsonify
from werkzeug.security import check_password_hash

import mysql.connector
from priority_detector import detect_priority
app = Flask(__name__)
CORS(app, supports_credentials=True)
# Load saved Machine Learning model
ml_model = joblib.load("priority_model.pkl")

# Load saved TF-IDF vectorizer
tfidf_vectorizer = joblib.load("tfidf_vectorizer.pkl")

print("Machine Learning model loaded successfully!")
def predict_ml_priority(description):

    # Check rule-based safety priority first
    rule_priority = detect_priority(description)

    if rule_priority == "High":
        return "High"

    # Convert complaint text into numerical features
    complaint_vector = tfidf_vectorizer.transform([description])

    # Predict priority using ML model
    prediction = ml_model.predict(complaint_vector)[0]

    # Calculate prediction confidence
    probabilities = ml_model.predict_proba(complaint_vector)[0]
    confidence = max(probabilities)

    # Send uncertain predictions for human review
    if confidence < 0.60:
        return "Needs Review"

    return prediction
app.secret_key = secrets.token_hex(32)


# Database connection
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="flask_user",
       password=os.getenv("DB_PASSWORD"),
        database="maintenance_training"
    )


@app.route("/")
def home():
    token = secrets.token_urlsafe(32)
    return render_template("index.html", token=token)
# Submit employee complaint

@app.route("/submit_complaint", methods=["POST"])
def submit_complaint():

    submission_token = request.form["submission_token"]

    if not hasattr(app, "processed_tokens"):
        app.processed_tokens = set()

    if submission_token in app.processed_tokens:
        return "This complaint has already been submitted!"

    employee_id = request.form["employee_id"]
    block_name = request.form["block_name"]
    floor_number = request.form["floor_number"]
    room_number = request.form["room_number"]
    category = request.form["category"]
    description = request.form["description"]
    priority = predict_ml_priority(description)

    db = get_db_connection()
    cursor = db.cursor()

    query = """
    INSERT INTO maintenance_complaints
    (employee_id, block_name, floor_number,
     room_number, category, description, priority)
    VALUES (%s, %s, %s, %s, %s, %s, %s)
"""

    values = (
    employee_id, block_name, floor_number,
    room_number, category, description, priority
)

    try:
        cursor.execute(query, values)
        
        db.commit()

        app.processed_tokens.add(submission_token)

        return "Complaint submitted successfully!"

    except mysql.connector.Error as error:
        db.rollback()
        return f"Database error: {error}", 500

    finally:
        cursor.close()
        db.close()

@app.route("/api/submit_complaint", methods=["POST"])
def submit_complaint_api():

    # Check employee login
    if session.get("role") != "Employee":
        return jsonify({
            "error": "Please log in as an employee"
        }), 401

    # Receive JSON data
    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "error": "Invalid JSON data"
        }), 400

    required_fields = [
        "block_name",
        "floor_number",
        "room_number",
        "category",
        "description",
        "submission_token"
    ]

    for field in required_fields:
        if not data.get(field):
            return jsonify({
                "error": f"{field} is required"
            }), 400

    submission_token = data["submission_token"]

    if not hasattr(app, "processed_tokens"):
        app.processed_tokens = set()

    if submission_token in app.processed_tokens:
        return jsonify({
            "error": "Complaint already submitted"
        }), 409

    # Get employee ID from logged-in session
    employee_id = session.get("user_id")

    block_name = data["block_name"]
    floor_number = data["floor_number"]
    room_number = data["room_number"]
    category = data["category"]
    description = data["description"]

    # Predict priority using our ML model
    priority = predict_ml_priority(description)

    db = get_db_connection()
    cursor = db.cursor()

    try:
        query = """
        INSERT INTO maintenance_complaints
        (employee_id, block_name, floor_number,
         room_number, category, description, priority)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        values = (
            employee_id,
            block_name,
            floor_number,
            room_number,
            category,
            description,
            priority
        )

        cursor.execute(query, values)
        db.commit()

        complaint_id = cursor.lastrowid
        app.processed_tokens.add(submission_token)

        return jsonify({
            "message": "Complaint submitted successfully!",
            "complaint_id": complaint_id,
            "priority": priority
        }), 201

    except mysql.connector.Error:
        db.rollback()

        return jsonify({
            "error": "Database error while submitting complaint"
        }), 500

    finally:
        cursor.close()
        db.close()


@app.route("/assign_technician", methods=["POST"])
def assign_technician():
    if session.get("role") != "Admin":
        return redirect("/login")
    complaint_id = request.form["complaint_id"]
    technician_id = request.form["technician_id"]

    db = get_db_connection()
    cursor = db.cursor()

    try:
        # Check whether the selected user is a technician
        cursor.execute("""
            SELECT user_id FROM park_users
            WHERE user_id = %s AND role = 'Technician'
        """, (technician_id,))

        technician = cursor.fetchone()

        if technician is None:
            return "Invalid technician selected!", 400

        # Assign technician and update status
        cursor.execute("""
            UPDATE maintenance_complaints
            SET technician_id = %s,
                status = 'Assigned'
            WHERE complaint_id = %s
        """, (technician_id, complaint_id))

        if cursor.rowcount == 0:
            db.rollback()
            return "Complaint not found!", 404

        db.commit()
        return "Technician assigned successfully! <a href='/admin'>Back to Dashboard</a>"

    except mysql.connector.Error as error:
        db.rollback()
        return f"Database error: {error}", 500

    finally:
        cursor.close()
        db.close()
@app.route("/technician")
def technician_dashboard():
    if session.get("role") != "Technician":
        return redirect("/login")
    technician_id = session["user_id"]

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    # Get technician name
    cursor.execute("""
        SELECT name FROM park_users
        WHERE user_id = %s AND role = 'Technician'
    """, (technician_id,))

    technician = cursor.fetchone()

    if technician is None:
        cursor.close()
        db.close()
        return "Technician not found!", 404

    # Get complaints assigned to this technician
    cursor.execute("""
        SELECT * FROM maintenance_complaints
        WHERE technician_id = %s
        ORDER BY complaint_id DESC
    """, (technician_id,))

    complaints = cursor.fetchall()

    cursor.close()
    db.close()

    return render_template(
        "technician.html",
        technician_name=technician["name"],
        complaints=complaints
    )
@app.route("/update_status", methods=["POST"])
def update_status():
    if session.get("role") != "Technician":
        return redirect("/login")
    complaint_id = request.form["complaint_id"]
    new_status = request.form["status"]

    # Allow only valid status values
    if new_status not in ["In Progress", "Resolved"]:
        return "Invalid status!", 400

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            UPDATE maintenance_complaints
            SET status = %s
            WHERE complaint_id = %s
              AND technician_id = 'TECH101'
        """, (new_status, complaint_id))

        if cursor.rowcount == 0:
            db.rollback()
            return "Complaint not found or not assigned to this technician!", 404

        db.commit()

        return "Status updated successfully! <a href='/technician'>Back to Dashboard</a>"

    except mysql.connector.Error as error:
        db.rollback()
        return f"Database error: {error}", 500

    finally:
        cursor.close()
        db.close()

@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "GET":
        return render_template("login.html")

    user_id = request.form["user_id"]
    password = request.form["password"]

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT * FROM park_users
            WHERE user_id = %s
        """, (user_id,))

        user = cursor.fetchone()

        if user and check_password_hash(user["password"], password):

            session["user_id"] = user["user_id"]
            session["role"] = user["role"]

            if user["role"] == "Employee":
                return redirect("/employee_dashboard")

            elif user["role"] == "Admin":
                return redirect("/admin")

            elif user["role"] == "Technician":
                return redirect("/technician")

            else:
                session.clear()
                return "Invalid user role!"

        return "Invalid User ID or Password!"

    finally:
        cursor.close()
        db.close()


@app.route("/api/login", methods=["POST"])
def api_login():

    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Invalid JSON data"}), 400

    user_id = data.get("user_id")
    password = data.get("password")

    if not user_id or not password:
        return jsonify({
            "error": "User ID and password are required"
        }), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT * FROM park_users
            WHERE user_id = %s
        """, (user_id,))

        user = cursor.fetchone()

        if user and check_password_hash(user["password"], password):

            session["user_id"] = user["user_id"]
            session["role"] = user["role"]

            redirect_urls = {
                "Employee": None,
                "Admin": "/admin",
                "Technician": "/technician"
            }

            return jsonify({
                "message": "Login successful!",
                "role": user["role"],
                "redirect": redirect_urls.get(user["role"])
            }), 200

        return jsonify({
            "error": "Invalid User ID or Password!"
        }), 401

    finally:
        cursor.close()
        db.close()



@app.route("/api/employee/dashboard")
def employee_dashboard_api():

    if session.get("role") != "Employee":
        return jsonify({
            "error": "Unauthorized access"
        }), 401

    employee_id = session.get("user_id")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT name
            FROM park_users
            WHERE user_id = %s
        """, (employee_id,))

        employee = cursor.fetchone()

        cursor.execute("""
            SELECT complaint_id, category, description,
                   technician_id, status, priority
            FROM maintenance_complaints
            WHERE employee_id = %s
            ORDER BY complaint_id DESC
        """, (employee_id,))

        complaints = cursor.fetchall()

        return jsonify({
            "employee_name": employee["name"],
            "complaints": complaints
        })

    finally:
        cursor.close()
        db.close()


@app.route("/employee_dashboard")
def employee_dashboard():
    if session.get("role") != "Employee":
        return redirect("/login")
    if "user_id" not in session or session.get("role") != "Employee":
        return "Please login first!", 401

    employee_id = session["user_id"]

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT name FROM park_users
            WHERE user_id = %s
        """, (employee_id,))

        employee = cursor.fetchone()

        cursor.execute("""
            SELECT complaint_id, category, description,
                   technician_id, status
            FROM maintenance_complaints
            WHERE employee_id = %s
            ORDER BY complaint_id DESC
        """, (employee_id,))

        complaints = cursor.fetchall()

        return render_template(
            "employee_dashboard.html",
            employee_name=employee["name"],
            complaints=complaints
        )

    finally:
        cursor.close()
        db.close()
@app.route("/logout")
def logout():
    session.clear()
    return redirect("/login")
@app.route("/admin")
def admin_dashboard():

    if session.get("role") != "Admin":
        return redirect("/login")

    # Keep your existing admin dashboard code below

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    # Fetch all complaints
    cursor.execute("""
        SELECT * FROM maintenance_complaints
        ORDER BY complaint_id DESC
    """)
    complaints = cursor.fetchall()

    # Fetch technicians
    cursor.execute("""
        SELECT user_id, name
        FROM park_users
        WHERE role = 'Technician'
    """)
    technicians = cursor.fetchall()

    cursor.close()
    db.close()

    return render_template(
        "admin.html",
        complaints=complaints,
        technicians=technicians
    )
@app.route("/health")
def health_check():
    return "Flask is responding successfully!"
@app.route("/api/test")
def test_api():
    return jsonify({
        "message": "Flask API is working!"
    })

@app.route("/api/complaints")
def complaints_api():

    # Check whether Admin is logged in
    if session.get("role") != "Admin":
        return jsonify({
            "error": "Unauthorized access"
        }), 401

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT * FROM maintenance_complaints
        ORDER BY complaint_id DESC
    """)

    complaints = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify({
        "complaints": complaints
    })

@app.route("/api/technicians")
def technicians_api():

    if session.get("role") != "Admin":
        return jsonify({
            "error": "Unauthorized access"
        }), 401

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT user_id, name
            FROM park_users
            WHERE role = 'Technician'
        """)

        technicians = cursor.fetchall()

        return jsonify({
            "technicians": technicians
        })

    finally:
        cursor.close()
        db.close()


@app.route("/api/assign_technician", methods=["POST"])
def assign_technician_api():

    if session.get("role") != "Admin":
        return jsonify({"error": "Unauthorized access"}), 401

    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Invalid request"}), 400

    complaint_id = data.get("complaint_id")
    technician_id = data.get("technician_id")

    if not complaint_id or not technician_id:
        return jsonify({
            "error": "Complaint ID and Technician ID are required"
        }), 400

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            SELECT user_id
            FROM park_users
            WHERE user_id = %s AND role = 'Technician'
        """, (technician_id,))

        technician = cursor.fetchone()

        if technician is None:
            return jsonify({
                "error": "Invalid technician selected"
            }), 400

        cursor.execute("""
            UPDATE maintenance_complaints
            SET technician_id = %s,
                status = 'Assigned'
            WHERE complaint_id = %s
        """, (technician_id, complaint_id))

        if cursor.rowcount == 0:
            db.rollback()
            return jsonify({
                "error": "Complaint not found"
            }), 404

        db.commit()

        return jsonify({
            "message": "Technician assigned successfully"
        }), 200

    except mysql.connector.Error:
        db.rollback()

        return jsonify({
            "error": "Database error while assigning technician"
        }), 500

    finally:
        cursor.close()
        db.close()
@app.route("/api/technician/dashboard")
def technician_dashboard_api():

    if session.get("role") != "Technician":
        return jsonify({"error": "Unauthorized access"}), 401

    technician_id = session.get("user_id")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT name
            FROM park_users
            WHERE user_id = %s
        """, (technician_id,))

        technician = cursor.fetchone()

        cursor.execute("""
            SELECT complaint_id, block_name, floor_number,
                   room_number, category, description,
                   priority, status
            FROM maintenance_complaints
            WHERE technician_id = %s
            ORDER BY complaint_id DESC
        """, (technician_id,))

        complaints = cursor.fetchall()

        return jsonify({
            "technician_name": technician["name"] if technician else technician_id,
            "complaints": complaints
        })

    finally:
        cursor.close()
        db.close()
@app.route("/api/technician/update_status", methods=["POST"])
def technician_update_status_api():

    if session.get("role") != "Technician":
        return jsonify({"error": "Unauthorized access"}), 401

    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Invalid request"}), 400

    complaint_id = data.get("complaint_id")
    new_status = data.get("status")

    if not complaint_id or new_status not in ["In Progress", "Resolved"]:
        return jsonify({"error": "Invalid complaint ID or status"}), 400

    technician_id = session.get("user_id")

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            SELECT complaint_id
            FROM maintenance_complaints
            WHERE complaint_id = %s
              AND technician_id = %s
        """, (complaint_id, technician_id))

        complaint = cursor.fetchone()

        if complaint is None:
            return jsonify({
                "error": "Complaint not found or not assigned to you"
            }), 404

        cursor.execute("""
            UPDATE maintenance_complaints
            SET status = %s
            WHERE complaint_id = %s
              AND technician_id = %s
        """, (new_status, complaint_id, technician_id))

        db.commit()

        return jsonify({
            "message": "Complaint status updated successfully!"
        }), 200

    except mysql.connector.Error:
        db.rollback()
        return jsonify({
            "error": "Database error while updating status"
        }), 500

    finally:
        cursor.close()
        db.close()
if __name__ == "__main__":
    app.run(debug=False)
