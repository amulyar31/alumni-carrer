# AlumniConnect — Alumni Mentorship and Career Guidance Network

## Local Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and configure:
   - `MONGODB_URI`: Your MongoDB connection string (for example `mongodb://localhost:27017/alumniconnect` or a MongoDB Atlas URI). When omitted, the server runs an in-memory Mongo-compatible store for immediate preview.
   - `ADMIN_PASSCODE`: Optional server-side administrator passcode. When omitted, use the first-run administrator claim form on the Sign In page (`/login` -> Administrator tab) to create the initial admin credential.

3. **Run in development**
   ```bash
   npm run dev
   ```
   The Express API and Vite frontend run together on `http://localhost:3000`.

4. **Build and run for production**
   ```bash
   npm run build
   npm start
   ```
