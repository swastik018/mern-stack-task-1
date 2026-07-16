# Employee Management System (MERN Stack)

A full-stack application for managing employee details, built using React (Vite) for the frontend and Node.js/Express with MongoDB for the backend.

---

## 🚀 Features

- **Frontend**: Built with React, Vite, and CSS.
- **Backend**: Node.js, Express, and Mongoose.
- **Database**:
  - Automatically spins up an **in-memory MongoDB database** if no external URI is provided, making it plug-and-play for local development without database installations.
  - Connects to a standard MongoDB database when configured via environment variables.
- **Concurrent Development**: Run both frontend and backend development servers using a single command.

---

## 🛠️ Tech Stack

- **Frontend**: React (v19), Vite, Axios
- **Backend**: Node.js, Express, Mongoose, MongoDB Memory Server (optional)
- **Tooling**: Nodemon, Concurrently

---

## 📋 Setup and Installation

Follow these steps to get the project running locally:

### 1. Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Clone and Configure

1. Navigate to the project root directory:
   ```bash
   cd TASK1
   ```

2. Create a `.env` file in the root directory by copying the template file:
   ```bash
   cp .env.example .env
   ```

3. Open `.env` and set your desired environment variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/employee_db
   ```
   > [!NOTE]
   > If you leave `MONGO_URI` as `mongodb://localhost:27017/employee_db` or omit it entirely, the server will automatically start an **in-memory MongoDB server**. No local MongoDB instance is required to be running.

### 3. Install Dependencies

Install all dependencies for both the root (backend) and the frontend application:

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
npm install --prefix frontend
```

---

## 🏃 Running the Application

In the root directory, you can run the following commands:

### Start Backend Only
* Production mode:
  ```bash
  npm start
  ```
* Development mode (with nodemon reload):
  ```bash
  npm run dev
  ```

### Start Frontend Only
```bash
npm run frontend
```

### Start Both (Recommended)
Run both backend and frontend concurrently in development mode:
```bash
npm run all
```
* The backend will run at [http://localhost:5000](http://localhost:5000).
* The frontend development server will run at [http://localhost:5173](http://localhost:5173) (or the next available port).

---

## 📂 Project Structure

```
TASK1/
├── config/             # Database configurations & connections
├── frontend/           # React frontend application (Vite-based)
│   ├── src/            # Frontend React components & source
│   ├── package.json    # Frontend dependency definitions
│   └── vite.config.js  # Vite settings
├── models/             # Mongoose database models
├── routes/             # Backend API endpoint route definitions
├── .env.example        # Environment variable configuration template
├── .gitignore          # Git exclusion rules
├── package.json        # Backend & tooling dependencies
└── server.js           # Express server entry point
```
