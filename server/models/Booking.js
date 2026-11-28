import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
    user: { type: String, ref: "User", required: true },
    spot: { type: String, ref: "Spot", required: true },
    parking: { type: String, ref: "Parking", required: true },
    parkInDate: { type: Date, required: true },
    parkOutDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true },
    vehiclePlate: { type: String, required: true },
    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled"],
        default: "pending"
    },
    paymentMethod: {
        type: String,
        required: true,
        default: "Pay At Parking spot"
    },
    isPaid: { type: Boolean, default: false },

}, { timestamps: true });


const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;