# Gupta Elite Events – Website & Admin Panel
https://gupta-elite-events.onrender.com/



A full-stack MERN-based event management platform for **Gupta Elite Events**, designed to manage wedding enquiries, bookings, events, expenses, payments, customer reviews, and business performance.

## Tech Stack
- Frontend: React.js, Vite
- Backend: Node.js, Express.js
- Database: MongoDB Atlas
- Authentication: JWT
- Email Notifications: Gmail SMTP

## Getting Started

**1. Install Requirements**
- [Node.js](https://nodejs.org/)
- [MongoDB Atlas](https://www.mongodb.com/atlas)

**2. Configure Environment**

Create `server/.env` using `.env.example` and configure:
- MONGODB_URI
- ADMIN_EMAIL
- ADMIN_PASSWORD
- JWT_SECRET
- EMAIL_USER
- EMAIL_PASS

**3. Run the Project**

Backend:
```bash
cd server
npm install
npm run dev
```

Frontend:
```bash
cd client
npm install
npm run dev
```

## Website Links (Local Development)
- Website: http://localhost:5173
- Admin Panel: http://localhost:5173/admin

## Admin Panel Features
- Business dashboard and financial reports
- Customer enquiries management
- Event bookings and client payments
- Expense tracking and profit/loss reports
- Gallery management
- Customer reviews management
- Email notifications

## Production & SEO
- Production build with `npm run build`
- Sitemap.xml, robots.txt and llms.txt
- 21 prerendered public pages
- SEO-optimized service and city pages
- Google Search Console and Business Profile support

## Important Notes
- Update business details in `client/src/data/site.js`.
- Update website colors in `client/src/styles.css`.
- Configure your real domain before deployment.
- Use persistent storage or Cloudinary for uploaded media in production.
- Keep database credentials and JWT secrets private.

**Project:** Gupta Elite Events  
**Platform:** MERN Stack  
**Purpose:** Professional Event Management & Business Administration
