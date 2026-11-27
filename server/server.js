import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from '@clerk/express'
import clerkWebhooks from "./controllers/clerkWebhooks.js";
import userRouter from "./routes/userRoutes.js";
import parkingRouter from "./routes/parkingRoutes.js";
import connectCloudinary from "./configs/cloudinary.js";
import spotRouter from "./routes/spotRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";

connectDB()
connectCloudinary();

const app = express()
app.use(cors()) // Enable Cross-Origin Resource Sharing

// API to listen to Clerk Webhook (FIRST: raw body, public, no auth)
app.post("/api/clerk", express.raw({ type: "application/json" }), clerkWebhooks);

// middleware (everything below can use JSON parsing and auth)
app.use(express.json())
app.use(clerkMiddleware())

app.get('/', (req, res)=>res.send("API is working"));
app.use('/api/user', userRouter)
app.use('/api/parking', parkingRouter)
app.use('/api/spots', spotRouter)
app.use('/api/bookings', bookingRouter)

const PORT = process.env.PORT || 3000;

app.listen(PORT, ()=> console.log(`Server running on port ${PORT}`));