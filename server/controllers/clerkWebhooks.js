import User from "../models/User.js";
import { Webhook } from "svix";

const buildUser = (data) => {
    const primary = data.email_addresses.find(
        (e) => e.id === data.primary_email_address_id
    );
    return {
        _id: data.id,
        email: primary?.email_address,
        username: [data.first_name, data.last_name].filter(Boolean).join(" ") || "User",
        image: data.image_url,
    };
};

const clerkWebhooks = async (req, res) => {
    try {
        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        };

        const evt = whook.verify(req.body.toString("utf8"), headers);
        const { data, type } = evt;

        switch (type) {
            case "user.created":
                await User.create(buildUser(data));
                break;
            case "user.updated":
                await User.findByIdAndUpdate(data.id, buildUser(data));
                break;
            case "user.deleted":
                await User.findByIdAndDelete(data.id);
                break;
            default:
                break;
        }

        res.json({ success: true, message: "Webhook Received" });
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ success: false, message: error.message });
    }
};

export default clerkWebhooks;