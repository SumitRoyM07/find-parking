import { getAuth, clerkClient } from "@clerk/express";
import User from "../models/User.js";

const fromClerkUser = (c) => {
    const primary = c.emailAddresses?.find((e) => e.id === c.primaryEmailAddressId);
    return {
        _id: c.id,
        email: primary?.emailAddress || c.emailAddresses?.[0]?.emailAddress || "no-email",
        username: [c.firstName, c.lastName].filter(Boolean).join(" ") || "User",
        image: c.imageUrl || "",
    };
};

export const protect = async (req, res, next) => {
    try {
        const { userId } = getAuth(req);
        if (!userId) {
            return res.json({ success: false, message: "not authenticated" });
        }

        let user = await User.findById(userId);

        // Webhook missed or failed: create the user from Clerk now
        if (!user) {
            const clerkUser = await clerkClient.users.getUser(userId);
            user = await User.findByIdAndUpdate(
                userId,
                { $setOnInsert: fromClerkUser(clerkUser) },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            console.log("User created from protect:", userId);
        }

        req.user = user;
        next();
    } catch (error) {
        console.log("protect error:", error.message);
        res.json({ success: false, message: error.message });
    }
};