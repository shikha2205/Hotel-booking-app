const Room = require('../models/rooms');
const Booking = require('../models/booking'); // You need to create this model
const sendmail = require('../utils/sendmail'); // Assuming you have a utility for sending emails

exports.checkAvailability = async (req, res) => {
    const { roomId, checkIn, checkOut } = req.body;
    try {
        // Find bookings for this room that overlap with requested dates
        const overlapping = await Booking.find({
            room: roomId,
            $or: [
                { checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }
            ]
        });
        if (overlapping.length === 0) {
            return res.json({ available: true });
        } else {
            return res.json({ available: false });
        }
    } catch (error) {
        res.status(500).json({ available: false, error: error.message });
    }
};

exports.bookRoom = async (req, res) => {
    const { roomId, checkIn, checkOut, guests, usermail } = req.body;
    try {
        // Check again for overlapping bookings
        const overlapping = await Booking.find({
            room: roomId,
            $or: [
                { checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }
            ]
        });
        if (overlapping.length > 0) {
            return res.json({ success: false, message: "Room not available" });
        }
        // Create booking
        const booking = new Booking({
            user: usermail,
            room: roomId,
            checkIn,
            checkOut,
            guests
        });
        await booking.save();

        // Beautiful HTML email
        const html = `
            <div style="font-family: Arial, sans-serif; background: #f7f7f7; padding: 32px;">
                <div style="max-width: 500px; margin: auto; background: #fff; border-radius: 12px; box-shadow: 0 2px 8px #eee; padding: 32px;">
                    <h2 style="color: #49B9FF; margin-bottom: 16px;">Booking Confirmation</h2>
                    <p style="font-size: 16px;">Dear Guest,</p>
                    <p style="font-size: 16px;">Your booking for <b>Room ID:</b> ${roomId} is <span style="color: #27ae60; font-weight: bold;">confirmed</span>!</p>
                    <table style="width: 100%; margin: 24px 0; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">Check-In:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${new Date(checkIn).toLocaleDateString()}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">Check-Out:</td>
                            <td style="padding: 8px; border-bottom: 1px solid #eee;">${new Date(checkOut).toLocaleDateString()}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px;">Guests:</td>
                            <td style="padding: 8px;">${guests}</td>
                        </tr>
                    </table>
                    <p style="font-size: 15px;">We look forward to hosting you. If you have any questions, reply to this email.</p>
                    <div style="margin-top: 24px; text-align: center;">
                        <a href="https://your-hotel-app.com" style="background: #49B9FF; color: #fff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">View Booking</a>
                    </div>
                    <p style="margin-top: 32px; font-size: 13px; color: #888;">Thank you for choosing us!</p>
                </div>
            </div>
        `;

        await sendmail({
            to: usermail,
            subject: "Booking Confirmation",
            text: `Your booking for room ${roomId} is confirmed from ${checkIn} to ${checkOut}.`,
            html
        });

        res.json({ success: true, booking });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getRoomBYCity =async(req,res)=>{
    const {destination}=req.params;
    try{
        const rooms = await Room.find({ city: destination });
        if(rooms.length===0){
            return res.status(404).json({message:"No rooms found in this desination"});
        }
        res.status(200).json(rooms);
    }
    catch(error){
        console.error('Error fetching rooms:', error);
        res.status(500).json({message:error.message});
    }
}