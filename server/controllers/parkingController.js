import Parking from "../models/Parking.js";
import User from "../models/User.js";

export const registerParking = async (req, res) => {
    try {
        const { name, address, contact, city } = req.body;
        const owner = req.user._id;

        // check if this user already registered a parking lot
        const existingParking = await Parking.findOne({ owner });
        if (existingParking) {
            return res.json({ success: false, message: "Parking lot already registered" });
        }

        await Parking.create({ name, address, contact, city, owner });

        await User.findByIdAndUpdate(owner, { role: "parkingOwner" });

        res.json({ success: true, message: "Parking registered successfully" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};