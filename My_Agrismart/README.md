# AgriSmart 🌱

A comprehensive agricultural platform connecting farmers with buyers, featuring AI-powered soil analysis and marketplace capabilities.

## Features

- **User Authentication**: OTP-based registration and login for Farmers and Buyers
- **Role-Based Dashboards**: Separate dashboards for Farmers, Buyers, and Admins
- **Soil Analysis AI**: CNN-based soil type classification using TensorFlow
- **Crop Marketplace**: List, browse, and purchase crops online
- **Order Management**: Complete order tracking from placement to delivery
- **Delivery Agent System**: Manage delivery personnel
- **Government Schemes**: Information about agricultural government programs

## Tech Stack

### Backend
- Node.js + Express
- MySQL (mysql2)
- JWT Authentication
- Nodemailer for emails

### Frontend
- React + Vite
- Context API for state management
- Custom API wrapper

### AI/ML
- Python
- TensorFlow/Keras
- NumPy, Pandas

## Prerequisites

1. **Node.js** (v18+)
2. **MySQL** (v8.0+)
3. **Python** (v3.9+) with pip
4. **Git**

## Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/My_Agrismart.git
cd My_Agrismart
```

### 2. Backend Setup
```bash
cd fullstack/backend
npm install
```

Create `.env` file (copy from `.env.example`):
```bash
cp ../../.env.example .env
```

Edit `.env` with your MySQL credentials and other settings.

### 3. Database Setup
Open MySQL and run:
```sql
CREATE DATABASE real_agrismart;
USE real_agrismart;
SOURCE schema.sql;
```

Or import from phpMyAdmin.

### 4. Frontend Setup
```bash
cd ../frontend
npm install
```

### 5. Python Environment (for Soil AI)
```bash
cd ../..
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

## Running the Application

### Start Backend
```bash
cd fullstack/backend
npm run dev
```
Server runs on http://localhost:5555

### Start Frontend (in a new terminal)
```bash
cd fullstack/frontend
npm run dev
```
App runs on http://localhost:5173

## Default Login (Test Data)

From schema.sql seed data:
- Farmer: ravi1@gmail.com / password (hash)
- Buyer: amit1@gmail.com / password (hash)
- Admin: admin@gmail.com / password (hash)

**Note**: Default passwords are hashed. You'll need to register a new user or update the database with a known hash.

## Project Structure

```
My_Agrismart/
├── fullstack/
│   ├── backend/
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/   # Auth middleware
│   │   ├── routes/       # API routes
│   │   ├── utils/       # Utilities (email)
│   │   └── index.js     # Server entry
│   └── frontend/
│       └── src/
│           ├── components/
│           ├── context/    # AppContext
│           ├── pages/   # All page components
│           └── utils/   # API wrapper
├── soil_predict.py      # Soil AI prediction
├── soil_model/         # Trained ML model
└── dataset/            # Training data
```

## API Endpoints

- `/api/auth` - Authentication (register, login, logout)
- `/api/crops` - Crop management
- `/api/orders` - Order operations
- `/api/soil` - Soil analysis
- `/api/admin` - Admin operations
- `/api/notifications` - Notifications

## License

MIT License

---

Built with ❤️ for farmers 🧑‍🌾
