import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from "@clerk/express";
import clerkWebhooks from "./controllers/clerkWebhooks.js";
import userRouter from "./routes/userRoutes.js";
import parkingRouter from "./routes/parkingRoutes.js";
import spotRouter from "./routes/spotRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import { stripeWebhooks } from "./controllers/stripeWebhooks.js";


connectDB();

const app = express();
app.use(cors()); //Enable Cross-Origin Resource Sharing

// API to listen to Stripe Webhooks
app.post('/api/stripe', express.raw({type: "application/json"}), stripeWebhooks)

// 1. Wait for MongoDB before any route (webhook included)
app.use(async (req, res, next) => {
    await connectDB();
    next();
});

// 2. Webhook: raw body, public, no auth. Must be above express.json()
app.post("/api/clerk", express.raw({ type: "application/json" }), clerkWebhooks);

// 3. Everything below uses JSON parsing and Clerk auth
app.use(express.json());
app.use(clerkMiddleware());

app.get("/", (req, res) => res.send("API is working"));
app.use("/api/user", userRouter);
app.use("/api/parking", parkingRouter);
app.use("/api/spots", spotRouter);
app.use("/api/bookings", bookingRouter);

const PORT = process.env.PORT || 3000;

// Listen only locally; Vercel runs the exported app itself
if (!process.env.VERCEL) {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;