# TangiFuel Frontend

An RFID fuel transaction dashboard built with React and Vite. This application provides both admin and user interfaces for managing fuel transactions using RFID technology.

## 🚀 Features

### Admin Panel
- **Dashboard Overview**: View total users, transaction count, fuel usage, and fuel revenue
- **User Management**: Display all registered users with their UID, name, balance, max fuel limits, and status
- **Recharge Functionality**: Add balance to user accounts using their RFID UID
- **Seed Data**: Create default test users for development
- **Transaction Monitoring**: View recent fuel and recharge transactions with detailed information
- **Live Updates**: Auto-refresh dashboard every 5 seconds

### User Panel
- **Account Lookup**: Enter RFID UID to view account details
- **Balance Tracking**: Check current account balance and fuel limits
- **Transaction History**: View personal transaction history with fuel amounts, costs, and balance changes
- **Real-time Updates**: Account info updates automatically every 5 seconds

## 🛠️ Tech Stack

- **React 19**: Modern JavaScript UI framework
- **Vite 6**: Fast build tool and dev server
- **React-DOM 19**: DOM rendering for React
- **@vitejs/plugin-react**: React fast refresh for Vite
- **CSS3**: Custom styling with CSS variables for theming

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Steps

1. **Clone or navigate to the project**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the project root:
   ```
   VITE_API_URL=https://tangi-fuel-backend.vercel.app
   ```
   (The app defaults to `https://tangi-fuel-backend.vercel.app` if not specified)

4. **Start development server**
   ```bash
   npm run dev
   ```
   Opens at `http://localhost:5173` (or the next available port)

5. **Build for production**
   ```bash
   npm run build
   ```

6. **Preview production build**
   ```bash
   npm run preview
   ```

## 📁 Project Structure

```
frontend/
├── index.html           # HTML entry point
├── package.json         # Project metadata and dependencies
├── src/
│   ├── main.jsx        # React app root with Admin & User panels
│   └── style.css       # Global styles and theme
└── README.md           # This file
```

## 🎨 Design

The application features a modern, responsive design with:
- **Color Scheme**: Blue gradient primary, cyan accents, with light backgrounds
- **Components**: Cards, tables, stat cards, and form inputs
- **Responsive Layout**: Works on desktop and tablet sizes
- **Glass Morphism**: Frosted glass effect on the top navigation bar
- **Smooth Interactions**: Button hover effects and smooth transitions

## 🔧 How It Works

### Admin Panel
1. Load all users and transactions from the API on component mount
2. Display summary statistics (total users, transactions, fuel, revenue)
3. Provide recharge functionality to add balance to accounts
4. Auto-refresh data every 5 seconds
5. Seed button creates a default user with UID `59C6D311`

### User Panel
1. Accept RFID UID input from users
2. Fetch user details and transaction history from API
3. Display account information in stat cards
4. Show transaction history in a table
5. Auto-refresh when UID is valid

### UID Cleaning
The app sanitizes RFID UIDs by:
- Removing non-hexadecimal characters
- Converting to uppercase
- This ensures consistency across the system

## 🌐 API Integration

The frontend communicates with a backend API at `VITE_API_URL`:

### Endpoints Used

**Admin**
- `GET /api/users` - List all users
- `GET /api/transactions` - List all transactions
- `POST /api/seed` - Create default user
- `PATCH /api/users/{uid}/recharge` - Add balance to user

**User**
- `GET /api/users/by-uid/{uid}` - Get user details by UID
- `GET /api/transactions?uid={uid}` - Get user transactions

## 💡 Key Functions

- `cleanUid()` - Sanitizes and normalizes RFID UIDs
- `api()` - Fetch wrapper with JSON parsing and error handling
- `StatCard()` - Reusable stat display component
- `AdminPanel()` - Dashboard and management interface
- `UserPanel()` - User account lookup interface
- `App()` - Main component with tab navigation

## 🎯 Usage

### For Admins
1. Navigate to **Admin Panel** tab
2. Click "Seed Default User" to create test data (UID: `59C6D311`, Balance: Tk 500)
3. Use the "Recharge RFID User" form to add balance to accounts
4. Monitor users, transactions, and fuel statistics

### For End Users
1. Navigate to **User Panel** tab
2. Enter your RFID UID in the input field
3. Click "Check Account" to view your details
4. Review your balance, fuel limits, and transaction history

## 🚀 Development Notes

- The app uses Vite's environment variables with the `VITE_` prefix
- React hooks (`useState`, `useEffect`, `useMemo`) manage state
- Auto-refresh intervals are cleared on component unmount to prevent memory leaks
- API errors are caught and displayed to users as messages
- Tables show real-time data with proper number formatting (2 decimal places for currency/fuel)


