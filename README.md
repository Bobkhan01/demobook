# DEMOBOOK - Premium Tanzania Booking Platform

A premium Airbnb-style vacation rental platform focused on Tanzania destinations.

## Features

- 🏠 Property listings with beautiful image galleries
- 🔍 Advanced search with filters
- 📅 Booking system with date selection
- 👤 User authentication (JWT)
- 🏠 Host dashboard for property management
- 💬 Messaging between guests and hosts
- ⭐ Review system
- ❤️ Favorites/wishlist
- 📱 Fully responsive design

## Tech Stack

### Frontend
- React 18 + Vite
- TailwindCSS
- Framer Motion
- React Query
- React Router

### Backend
- Flask
- SQLAlchemy
- JWT Authentication
- SQLite

## Setup

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

### Frontend Setup

```bash
npm install
npm run dev
```

## Environment Variables

Create `.env` in backend:
```
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DATABASE_URL=sqlite:///demobook.db
```

## API Endpoints

- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `GET /api/properties` - Get all properties
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create property (auth required)
- `POST /api/bookings` - Create booking (auth required)
- `GET /api/my/bookings` - Get user bookings (auth required)
- `GET /api/properties/:id/reviews` - Get property reviews

## License

MIT