import transporter from "../configs/nodemailer.js";
import Booking from "../models/Booking.js";
import Parking from "../models/Parking.js";
import Spot from "../models/Spot.js";
import stripe from "stripe";

// Function to check availability of a spot
const checkAvailability = async ({ parkInDate, parkOutDate, spot }) => {
    try {
        const bookings = await Booking.find({
            spot,
            status: { $ne: "cancelled" },
            parkInDate: { $lt: parkOutDate },
            parkOutDate: { $gt: parkInDate },
        });
        return bookings.length === 0;

    } catch (error) {
        console.error(error.message);
    }
}

// api to check availability of a spot
// post/api/booking/check-availability
export const checkSpotAvailabilityAPI = async (req, res) => {
    try {
        const { parkInDate, parkOutDate, spot } = req.body;
        const isAvailable = await checkAvailability({ parkInDate, parkOutDate, spot });
        res.json({ success: true, isAvailable });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// api to create a new booking
// post/api/booking/create
export const createBooking = async (req, res) => {
    try {
        const { spot, parkInDate, parkOutDate, vehiclePlate } = req.body;
        const user = req.user._id;

        if (!(new Date(parkOutDate) > new Date(parkInDate))) {
            return res.json({ success: false, message: "Invalid dates" });
        }

        // before booking check availability
        const isAvailable = await checkAvailability({
            parkInDate,
            parkOutDate,
            spot
        });
        if (!isAvailable) {
            return res.json({ success: false, message: "Spot is not available" });
        }

        // get total price for spot
        const spotData = await Spot.findById(spot).populate('parking');
        let totalPrice = spotData.pricePerDay;

        // Calculate totalPrice base on Days
        const parkIn = new Date(parkInDate)
        const parkOut = new Date(parkOutDate)
        const timediff = parkOut.getTime() - parkIn.getTime();
        const days = Math.ceil(timediff / (1000 * 3600 * 24));

        totalPrice *= days;
        const booking = await Booking.create({
            user,
            spot,
            parking: spotData.parking._id,
            parkInDate,
            parkOutDate,
            totalPrice,
            vehiclePlate,
        })

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: req.user.email,
            subject: 'Parking Booking Details',
            html: `
                <h2>Your Booking Details</h2>
                <p>Dear ${req.user.username},</p>
                <p>Thank you for your booking! Here are your details:</p>
                <ul>
                    <li><strong>Booking ID:</strong> ${booking._id}</li>
                    <li><strong>Parking Name:</strong> ${spotData.parking.name}</li>
                    <li><strong>Location:</strong> ${spotData.parking.address}</li>
                    <li><strong>Date:</strong> ${booking.parkInDate.toDateString()}</li>
                    <li><strong>Booking Amount:</strong> ${process.env.CURRENCY || '₹'} ${booking.totalPrice}</li>
                </ul>
                <p>We look forward to welcoming you!</p>
            `
        }

        try {
            await transporter.sendMail(mailOptions)
        } catch (error) {
            console.log("Email error:", error.message)
        }

        res.json({ success: true, message: "Booking created successfully!" })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Fail to create Booking!" })
    }
};

// API to get all booking for a user
// get/api/bookings/user
export const getUserBookings = async (req, res) => {
    try {
        const user = req.user._id;
        const bookings = await Booking.find({ user }).populate("spot parking").sort({ createdAt: -1 })
        res.json({ success: true, bookings })
    } catch (error) {
        res.json({ success: false, message: "Failed to fetch bookings" });
    }
}

export const getParkingBookings = async (req, res) => {
    try {
        const parking = await Parking.findOne({ owner: req.user._id });
        if (!parking) {
            return res.json({ success: false, message: "No Parking found!" });
        }
        const bookings = await Booking.find({ parking: parking._id }).populate("spot parking user").sort({ createdAt: -1 });
        // Total Bookings
        const totalBookings = bookings.length;
        // Total Revenue
        const totalRevenue = bookings.reduce((acc, booking) => acc + booking.totalPrice, 0)

        res.json({ success: true, dashboardData: { totalBookings, totalRevenue, bookings } })
    } catch (error) {
        res.json({ success: false, message: "Failed to fetch bookings" })
    }
}

export const stripePayment = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const booking = await Booking.findById(bookingId);

        if (!booking || booking.user !== req.user._id || booking.isPaid) {
            return res.json({ success: false, message: "Payment not allowed" });
        }
        const spotData = await Spot.findById(booking.spot).populate('parking');
        const totalPrice = booking.totalPrice;
        const { origin } = req.headers;

        const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

        const line_items = [
            {
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: spotData.parking.name,
                    },
                    unit_amount: totalPrice * 100
                },
                quantity: 1,
            }
        ]
        // Create Cheackout Session
        const session = await stripeInstance.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${origin}/loader/my-bookings`,
            cancel_url: `${origin}/my-bookings`,
            metadata: {
                bookingId,
            }
        })
        res.json({ success: true, url: session.url })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}