const mongoose = require('mongoose');

const roomSchema=new mongoose.Schema({
    hotel:String,
    images:{
        type: [String],
        
    },
    price:{
        type: Number,
        required: true
    },
    
    RoomType:{
        type: String,
        required: true
    },
    amenities:{
        type: [String],
        default: ["Free WiFi", "Free Breakfast", "Room Service","Mountain view","pool Access"],
        required: true
    },
    city:{
        type: String,
        required: true
    },
    address:String
})

const Room = mongoose.model('Room', roomSchema);


module.exports = Room;