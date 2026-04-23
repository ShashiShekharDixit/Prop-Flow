# 🚀 PropFlow – Real Estate Property Management System

PropFlow is a full-stack web application designed to simplify real estate property management. It enables property owners, contractors, and managers to handle listings, tenants, budgets, and maintenance workflows in one centralized platform.

---

## 📌 Features

### 🏠 Property Management

* Add, update, and delete property listings
* Upload property images and details
* Categorize properties based on type and location

### 👥 User & Tenant Handling

* Secure user authentication
* Manage tenants and their details
* Role-based access (admin/user)

### 🛠️ Maintenance & Requests

* Create and track maintenance requests
* Assign tasks and monitor progress

### 💰 Budget & Estimation

* Upload project requirements and budget
* Get suggestions and cost estimation logic (planned/implemented)

### 📊 Dashboard (Planned/Extendable)

* Overview of properties, tenants, and requests
* Analytics and insights for better decisions

---

## 🧱 Tech Stack

### Frontend

* React.js
* Vite
* JavaScript / CSS

### Backend

* Node.js
* Express.js

### Database

* MongoDB

### Other Tools

* Cloudinary (image storage)
* Nodemon (development)
* Concurrently (run frontend + backend together)

---

## 📁 Project Structure

```
Prop-Flow/
│
├── backend/        # Express server, APIs, database logic
├── frontend/       # React + Vite client
├── .gitignore
├── package.json    # Root scripts
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/ShashiShekharDixit/Prop-Flow.git
cd Prop-Flow
```

---

### 2️⃣ Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

---

### 3️⃣ Environment Variables

Create a `.env` file inside the `backend` folder:

```
PORT=5000
MONGO_URI=your_mongodb_connection
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

---

### 4️⃣ Run the project

From root:

```bash
npm run dev
```

---

## 🚀 Scripts

```bash
npm run dev        # Run frontend + backend together
npm run install:all # Install all dependencies (root + frontend + backend)
```

---

## ⚠️ Important Notes

* `node_modules` is excluded using `.gitignore`
* `.env` file is not included for security reasons
* Make sure MongoDB is running locally or use a cloud URI

---

## 🧠 Future Improvements

* AI-based cost estimation for construction
* Real-time notifications
* Advanced analytics dashboard
* Multi-user collaboration features

---

## 👨‍💻 Author

**Shashi Shekhar Dixit**
GitHub: https://github.com/ShashiShekharDixit

---

## 📄 License

This project is open-source and available under the MIT License.

---

## ⭐ Final Note

This project demonstrates full-stack development skills including API design, frontend integration, database handling, and real-world problem-solving in the real estate domain.
