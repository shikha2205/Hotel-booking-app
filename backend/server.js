const express= require('express');
const mongoose = require('mongoose');
const roomRoutes = require('./routes/room.routes');
const userRoutes = require('./routes/user.routes');
const cors = require('cors');



const app = express();
const port=3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

const main=async()=>{
    try {
        await mongoose.connect('mongodb://localhost:27017/hotel-booking');
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }
}
main();



app.get('/',(req,res)=>{
    res.send('Welcome to the Hotel Booking App Backend');
})
app.use('/rooms', roomRoutes);
app.use('/users',userRoutes);

app.listen(port,()=>{
    console.log(`Server is running on http://localhost:${port}`);
})