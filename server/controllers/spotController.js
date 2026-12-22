import Parking from "../models/Parking.js";
import Spot from "../models/Spot.js";

//  API to creat a new spot in a parking
export const createSpot = async (req, res) => {
    try {
        const { spotType, pricePerDay } = req.body;
        const parking = await Parking.findOne({ owner: req.user._id })

        if (!parking) return res.json({ success: false, message: "No Parking Spot Found!" })
        if (!req.files || req.files.length === 0) {
            return res.json({ success: false, message: "Image is required" });
        }
        // convert uploaded image(s) to base64 so they can be stored in MongoDB
        const images = req.files.map(
            (file) => `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
        );

        await Spot.create({
            parking: parking._id,
            spotType,
            pricePerDay: +pricePerDay,
            images,
        })
        res.json({ success: true, message: "Spot Created Successfully!" })
    } catch (error) {
        res.json({ success: false, message: error.message })

    }
}

// API to get all spots for a specific parking
export const getSpots = async (req, res) => {
    try {
        const spots = await Spot.find({ isAvailable: true }).populate({
            path: "parking",
            populate: {
                path: "owner",
                select: 'image'
            }
        }).sort({ createdAt: -1 })
        res.json({ success: true, spots });
    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// API to get all spots for a specific parking
export const getOwnerSpots = async (req, res) => {
    try {
        const parkingData = await Parking.findOne({ owner: req.user._id })
        const spots = await Spot.find({ parking: parkingData._id.toString() }).populate('parking');
        res.json({ success: true, spots });
    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// API to get all spots for a specific parking
export const toggleSpotAvailability = async (req, res) => {
    try {
        const { spotId } = req.body;
        const parking = await Parking.findOne({ owner: req.user._id });
        const spotData = await Spot.findById(spotId);

        if (!parking || !spotData || spotData.parking !== parking._id.toString()) {
            return res.json({ success: false, message: "Not allowed" });
        }

        spotData.isAvailable = !spotData.isAvailable;
        await spotData.save();
        res.json({ success: true, message: "Spot Availability Updated!" })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}