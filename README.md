# 🏢 Smart IT Park Maintenance System

An AI-powered maintenance management system designed to simplify and automate maintenance operations in IT parks. The system enables employees to report maintenance complaints, administrators to manage and assign complaints, and technicians to update maintenance progress.

## 🚀 Project Overview

The Smart IT Park Maintenance System uses Machine Learning to detect complaint priority and helps administrators manage maintenance requests efficiently.

It provides role-based dashboards for Employees, Administrators, and Technicians.

## ✨ Key Features

- **Employee Dashboard** – Submit and track maintenance complaints.
- **Admin Dashboard** – View, filter, and manage all complaints.
- **Technician Dashboard** – View assigned complaints and update their status.
- **AI-Based Priority Detection** – Automatically predicts complaint priority using Machine Learning.
- **Technician Assignment** – Administrators can assign complaints to technicians.
- **Analytics Dashboard** – Visualizes priority distribution, complaint status, and monthly complaint trends.
- **Unique Complaint Tracking** – Each complaint has a unique ID for easy identification.
- **Role-Based Login** – Separate access for Employees, Administrators, and Technicians.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Tailwind CSS | UI styling |
| Python | Backend and ML development |
| Flask | Backend API |
| MySQL | Database management |
| Scikit-learn | Machine Learning |
| Pandas | Data processing |
| Recharts | Dashboard analytics |
| Vite | Frontend development server |

## 🧠 Machine Learning

The project uses a Machine Learning model with TF-IDF text vectorization to analyze maintenance complaint descriptions and predict their priority.

Priority levels:
- High
- Medium
- Low
- Needs Review

## 📂 Project Structure

```text
smart-it-park-maintenance-system/
│
├── app.py
├── priority_detector.py
├── priority_model.pkl
├── tfidf_vectorizer.pkl
├── train_model.py
├── test_saved_model.py
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── EmployeeDashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── TechnicianDashboard.jsx
│   │   └── ComplaintForm.jsx
│   ├── package.json
│   └── index.html
│
├── templates/
├── static/
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/smart-it-park-maintenance-system.git
cd smart-it-park-maintenance-system
```

### 2. Set Up Python Backend

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install flask mysql-connector-python python-dotenv scikit-learn pandas
```

Configure your MySQL database and credentials before running the backend. Store your database password in a local `.env` file.

### 3. Start Flask Backend

```bash
py app.py
```

Backend URL:

`http://localhost:5000/`

### 4. Set Up React Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

**http://localhost:5173/**

## 🌐 Application Access

[Open React Frontend – Local Development](http://localhost:5173/)

*Note: This link is accessible only when the application is running on your local computer.*

## 🎯 Project Objective

The main objective is to develop an intelligent maintenance management platform that reduces manual effort, improves complaint handling, supports faster technician assignment, and provides useful maintenance analytics.

## 👩‍💻 Developed By

**J. Jenilin**  
B.E. Computer Science and Engineering  
AI & Machine Learning Enthusiast

---

⭐ If you find this project interesting, feel free to explore the repository!
