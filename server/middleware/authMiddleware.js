import { getAuth } from "@clerk/express";
import User from "../models/User.js";

// Middleware to check if user is authenticated
export const protect = async (req, res, next) => {
    try {
        const { userId } = getAuth(req);
        if (!userId) {
            return res.json({ success: false, message: "not authenticated" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "user not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};