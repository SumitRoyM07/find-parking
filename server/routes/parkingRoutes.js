import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { registerParking } from "../controllers/parkingController.js";

const parkingRouter = express.Router();

parkingRouter.post('/', protect, registerParking);

export default parkingRouter;