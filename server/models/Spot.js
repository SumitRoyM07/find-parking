import mongoose from "mongoose";

const spotSchema = new mongoose.Schema({
    parking: { type: String, ref: "Parking", required: true },
    spotType: { type: String, required: true },
    pricePerDay: { type: Number, required: true },
    images: [{ type: String, required: true }],
    isAvailable: { type: Boolean, required: true },
}, { timestamps: true });


const Spot = mongoose.model("Spot", spotSchema);

export default Spot;