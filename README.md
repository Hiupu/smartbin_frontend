# SmartBin Frontend

React.js frontend application for SmartBin IoT management system.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation
```bash
npm install
# or
yarn install
```

### Development
```bash
npm start
# or
yarn start
```

### Build for Production
```bash
npm run build
# or
yarn build
```

## 🌐 Environment Variables

### Development (.env.development)
```
REACT_APP_API_BASE_URL=http://localhost:8080/api/v1
REACT_APP_BACKEND_URL=http://localhost:8080
```

### Production (env.production)
```
REACT_APP_API_BASE_URL=https://smartbin-backend-gbr7.onrender.com/api/v1
REACT_APP_BACKEND_URL=https://smartbin-backend-gbr7.onrender.com
```

## 🔗 API Endpoints

- **Base URL**: `https://smartbin-backend-gbr7.onrender.com/api/v1`
- **Authentication**: `/auth/login`, `/auth/register`
- **SmartBins**: `/bins`
- **IoT Data**: `/iot/data`
- **Areas**: `/areas`

## 🛠️ Tech Stack

- React 18
- TypeScript
- Tailwind CSS
- React Router
- Axios for API calls

## 📱 Features

- User Authentication
- SmartBin Management
- Real-time IoT Data
- Area Management
- Responsive Design
