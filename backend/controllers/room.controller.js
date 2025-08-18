const Room = require('../models/rooms');
const Booking = require('../models/booking'); // You need to create this model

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
    const { roomId, checkIn, checkOut, guests,usermail } = req.body;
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