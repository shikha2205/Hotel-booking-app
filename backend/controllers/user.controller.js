const Booking = require('../models/booking');
const room = require('../models/rooms');

exports.userBookings=async(req,res)=>{
    const usermail= req.query.email;
    try {
        // Find bookings for the user
        const bookings = await Booking.find({ user: usermail }).populate('room');
        if (bookings.length === 0) {
            return res.status(404).json({ message: "No bookings found for this user" });
        }
        res.json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}