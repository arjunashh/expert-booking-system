# 🌟 Real-Time Expert Booking System

A robust, full-stack platform for booking real-time sessions with experts across various fields. Built with a focus on data consistency, real-time feedback, and a premium user experience.

![Project Overview](https://img.shields.io/badge/FullStack-MERN-blue?style=for-the-badge)
![RealTime](https://img.shields.io/badge/Real--Time-Socket.io-green?style=for-the-badge)
![UI](https://img.shields.io/badge/Design-Glassmorphism-purple?style=for-the-badge)

## 🚀 Live Features

### 🔍 Expert Discovery
- **Smart Search**: Find experts by name with real-time filtering.
- **Categorization**: Filter by Medical, Career Coaching, Mental Health, or Legal expertise.
- **Detailed Profiles**: View years of experience, ratings, and availability at a glance.

### 📅 Real-Time Booking
- **Interactive Calendar**: Dynamic slot selection with instant availability updates.
- **Atomic Locking**: Prevents double-bookings using MongoDB unique compound indexes.
- **Live Sync**: As soon as someone books a slot, it's instantly marked as "Booked" for all other users via Socket.io.

### 👤 User Dashboard ("My Bookings")
- **Frictionless Sign-In**: Automatically remembers your email via `localStorage`.
- **Session Management**: View all your upcoming and past sessions with real-time status tracking (Confirmed, Pending, Completed).

---

## 🛠️ Technology Stack

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite | Ultra-fast SPA with modern hooks. |
| **Styling** | Tailwind CSS 4 | Glassmorphism & premium UI components. |
| **Backend** | Node.js + Express | RESTful API & business logic. |
| **Database** | MongoDB | Persistent storage with unique indexing. |
| **Real-Time** | Socket.io | Bi-directional communication for live updates. |

---

## 🏗️ Architecture & Technical Highlights

### 🛡️ Preventing Double-Bookings
Data integrity is paramount in booking systems. We implement a **fail-safe atomic lock** at the database level:
```javascript
// From models/Booking.js
bookingSchema.index({ expertId: 1, date: 1, timeSlot: 1 }, { unique: true });
```
This ensures that even under high concurrency, it is physically impossible for the same slot to be booked twice.

### ⚡ Real-Time Engine
The system uses a WebSocket layer to broadcast changes. When a booking occurs:
1. Client sends POST to `/api/bookings`.
2. Server validates and saves to MongoDB.
3. Server emits `slot_booked` event to all connected clients.
4. Clients update their local state instantly, disabling the newly booked slot.

---

## 🏃 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [npm](https://www.npmjs.com/)

### 1. Setup Backend
```bash
cd backend
npm install
npm run dev
```
*The backend will automatically start a `mongodb-memory-server` and seed it with mock experts if no `MONGODB_URI` is provided.*

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📂 Project Structure

```text
expert-booking-system/
├── backend/            # Express Server
│   ├── controllers/    # Request handlers
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API endpoints
│   └── server.js       # Entry point & Socket.io setup
├── frontend/           # React Client
│   ├── src/
│   │   ├── components/ # Reusable UI pieces
│   │   ├── pages/      # ExpertList, ExpertDetail, MyBookings
│   │   └── services/   # Axios & Socket.io config
│   └── index.html      # Entry point
└── README.md           # This file
```

---

## 🎨 Design Philosophy
The UI follows a **Glassmorphic** aesthetic, characterized by:
- Soft backdrop blurs (`backdrop-blur-md`).
- Subtle white borders and high-contrast typography.
- Interactive "lift" animations on cards.
- A curated HSL primary color palette for a premium feel.

---

## 📝 License
Distributed under the MIT License.
