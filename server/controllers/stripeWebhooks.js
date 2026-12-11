import Stripe from "stripe";
import Booking from "../models/Booking.js";

// API to handle Stripe Webhooks
export const stripeWebhooks = async (request, response) => {
    const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);
    const sig = request.headers["stripe-signature"];
    let event;

    try {
        event = stripeInstance.webhooks.constructEvent(
            request.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.log("Stripe webhook error:", err.message);
        return response.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        if (event.type === "payment_intent.succeeded") {
            const paymentIntentId = event.data.object.id;

            // Get the checkout session that holds the booking id
            const sessions = await stripeInstance.checkout.sessions.list({
                payment_intent: paymentIntentId,
            });

            const bookingId = sessions.data[0]?.metadata?.bookingId;
            if (bookingId) {
                await Booking.findByIdAndUpdate(bookingId, {
                    isPaid: true,
                    paymentMethod: "Stripe",
                });
            }
        } else {
            console.log("Unhandled event type:", event.type);
        }
        response.json({ received: true });
    } catch (error) {
        console.log("Stripe handler error:", error.message);
        response.status(500).json({ received: false });
    }
};