import express from 'express';
import {
    checkSpotAvailabilityAPI,
    createBooking,
    getParkingBookings,
    getUserBookings,
    stripePayment
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const bookingRouter = express.Router();

bookingRouter.post('/check-availability', checkSpotAvailabilityAPI);
bookingRouter.post('/book', protect, createBooking);
bookingRouter.get('/user', protect, getUserBookings);
bookingRouter.get('/parking', protect, getParkingBookings);

bookingRouter.post('/stripe-payment', protect, stripePayment);

export default bookingRouter;