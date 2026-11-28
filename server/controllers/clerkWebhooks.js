import User from "../models/User.js";
import { Webhook } from "svix";

const buildUser = (data) => {
    const primary = data.email_addresses?.find(
        (e) => e.id === data.primary_email_address_id
    );
    return {
        _id: data.id,
        email: primary?.email_address || data.email_addresses?.[0]?.email_address || "no-email",
        username: [data.first_name, data.last_name].filter(Boolean).join(" ") || "User",
        image: data.image_url || "",
    };
};

const clerkWebhooks = async (req, res) => {
    try {
        console.log("Webhook hit. Body is buffer:", Buffer.isBuffer(req.body));

        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        };

        const payload = Buffer.isBuffer(req.body)
            ? req.body.toString("utf8")
            : typeof req.body === "string"
                ? req.body
                : JSON.stringify(req.body);

        const { data, type } = whook.verify(payload, headers);
        console.log("Webhook verified:", type, data.id);

        switch (type) {
            case "user.created":
            case "user.updated":
                await User.findByIdAndUpdate(data.id, buildUser(data), {
                    upsert: true,
                    new: true,
                    setDefaultsOnInsert: true,
                });
                break;
            case "user.deleted":
                await User.findByIdAndDelete(data.id);
                break;
            default:
                break;
        }

        res.json({ success: true, message: "Webhook Received" });
    } catch (error) {
        console.log("Webhook error:", error.message);
        res.status(400).json({ success: false, message: error.message });
    }
};

export default clerkWebhooks;