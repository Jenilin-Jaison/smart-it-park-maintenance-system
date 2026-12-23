# 🏢 Smart IT Park Maintenance System

### AI-Powered Intelligent Maintenance Management Platform

The **Smart IT Park Maintenance System** is an intelligent web-based application designed to simplify and automate maintenance operations in IT parks. It enables employees to report maintenance issues, administrators to manage complaints and assign technicians, and technicians to update repair progress.

The system integrates Machine Learning to automatically detect complaint priority, helping administrators identify and address critical issues efficiently.

## 🚀 Key Features

- **Role-Based Login:** Separate dashboards for Employees, Admins, and Technicians.
- **Complaint Management:** Employees can submit maintenance complaints with block, floor, room, category, and description details.
- **AI-Based Priority Detection:** Machine Learning automatically classifies complaints into High, Medium, and Low priorities.
- **Admin Dashboard:** Administrators can view, filter, and manage maintenance complaints.
- **Technician Assignment:** Admins can assign complaints to available technicians.
- **Status Tracking:** Technicians can update complaint status as Assigned, In Progress, or Resolved.
- **Analytics Dashboard:** Interactive charts display priority distribution, complaint status, and monthly complaint trends.
- **Unique Complaint Identification:** Each complaint receives an individual ID for easier tracking.

## 🛠️ Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js |
| Styling | Tailwind CSS |
| Backend | Python Flask |
| Database | MySQL |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Charts | Recharts |
| Development Tools | VS Code, Git, GitHub |

## 🧠 Machine Learning Implementation

The system uses Machine Learning to predict the priority of maintenance complaints based on their descriptions.

**Workflow:**
1. Collect complaint descriptions.
2. Convert text into numerical features using TF-IDF Vectorization.
3. Process the features using a trained Machine Learning classification model.
4. Predict the complaint priority.
5. Display the predicted priority in the Admin Dashboard.

**Priority Categories:**
- 🔴 High
- 🟡 Medium
- 🟢 Low
- ⚪ Needs Review

## 👥 User Roles

### 1. Employee
- Login to the system.
- Submit maintenance complaints.
- Provide building and location details.
- Track complaint status.

### 2. Administrator
- View all complaints.
- Monitor AI-predicted priorities.
- Filter complaints by priority.
- Assign technicians.
- Monitor maintenance analytics.

### 3. Technician
- View assigned complaints.
- Check complaint details.
- Update maintenance progress.
- Mark completed complaints as Resolved.

## 📂 Project Structure

```text
Smart-IT-Park-Maintenance-System/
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
├── static/
├── templates/
├── app.py
├── priority_detector.py
├── priority_model.pkl
├── tfidf_vectorizer.pkl
├── train_model.py
├── test_saved_model.py
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Python
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-it-park-maintenance-system.git
cd smart-it-park-maintenance-system
```

### 2. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Configure your database credentials using environment variables. Never upload your actual `.env` file.

### 3. Database Setup

1. Start MySQL Server.
2. Create the database named `maintenance_training`.
3. Configure the database connection in the Flask application.
4. Ensure the required tables are created.

### 4. Frontend Setup

Open a terminal inside the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

The React application will run at:

`http://localhost:5173/`

### 5. Run the Backend

Open another terminal in the project root:

```bash
python app.py
```

The Flask backend will run at:

`http://localhost:5000/`

## 📊 Dashboard Analytics

The Admin Dashboard provides visual insights through:

- Priority Distribution Pie Chart
- Complaints by Status Bar Chart
- Monthly Complaint Trends Bar Chart

## 🎯 Project Objective

The main objective of this project is to improve maintenance management in IT parks through automation, centralized complaint tracking, intelligent priority prediction, and efficient technician coordination.

## 🔮 Future Enhancements

- Interactive building and floor maps.
- Real-time maintenance notifications.
- Maintenance cost tracking.
- Advanced analytics and reporting.
- Improved dashboard responsiveness.
Frontend URL:

http://localhost:5173/
## 👩‍💻 Developer

**Developed as an academic project**

**Project:** Smart IT Park Maintenance System

**Domain:** Artificial Intelligence and Machine Learning | Web Development

---

⭐ If you find this project interesting, feel free to explore the repository and its features.
