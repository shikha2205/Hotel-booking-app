import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { assets, facilityIcons, roomCommonData } from '../assets/assets'
import StarRating from './StarRating'
import axios from 'axios'
import { useUser } from '@clerk/clerk-react'

const RoomDetails = () => {
    const { user } = useUser();
    const useremail = user?.emailAddresses[0]?.emailAddress|| 'upendradevendra5@gmail.com';
    
    const location = useLocation();
    const room = location.state?.room;
    const [mainImage, setMainImage] = useState(room?.images[0] || null);

    // Booking states
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);
    const [available, setAvailable] = useState(null); // null, true, false
    const [message, setMessage] = useState('');
    const [booking, setBooking] = useState(false);

    useEffect(() => {
        if (room && room.images.length > 0) setMainImage(room.images[0]);
    }, [room]);

    if (!room) return <div className='py-28 px-4'>Room not found.</div>;

    const handleCheckAvailability = async (e) => {
        e.preventDefault();
        setMessage('');
        setAvailable(null);
        try {
            const res = await axios.post('http://localhost:3000/rooms/check-availability', {
                roomId: room._id,
                checkIn,
                checkOut,
                guests
            });
            if (res.data.available) {
                setAvailable(true);
                setMessage('Room is available!');
            } else {
                setAvailable(false);
                setMessage('Room is not available for selected dates.');
            }
        } catch (err) {
            setAvailable(false);
            setMessage('Error checking availability.');
        }
    };

    const handleBookNow = async () => {
        setMessage('');
        setBooking(true);
        try {
            const res = await axios.post('http://localhost:3000/rooms/book', {
                roomId: room._id,
                checkIn,
                checkOut,
                guests,
                usermail: useremail
            });
            if (res.data.success) {
                setMessage('Booking successful!');
            } else {
                setMessage('Booking failed.');
            }
        } catch (err) {
            setMessage('Error booking room.');
        }
        setBooking(false);
    };

    return (
        <div className='py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>
            {/* Room Details */}
            <div className='flex flex-col md:flex-row items-start md:items-center gap-2'>
                <h1 className='text-3xl md:text-4xl font-playfair'>
                    {room.hotel} <span>({room.RoomType})</span>
                </h1>
                <p className='text-xs font-inter py-1.5 px-3 text-white bg-orange-500 rounded-full'>20%OFF</p>
            </div>
            {/* Room Ratings */}
            <div className='flex items-center gap-1 mt-2'>
                <StarRating />
                <p className='ml-2'>200+ reviews</p>
            </div>
            {/* Room Address */}
            <div className='flex items-center gap-1 text-gray-500 mt-2'>
                <img src={assets.locationIcon} alt="location-icon" />
                <span>{room.address}</span>
            </div>
            {/* Room images */}
            <div className='flex flex-col lg:flex-row mt-6 gap-6'>
                <div className='lg:w-1/2 w-full'>
                    <img src={mainImage} alt="Room Image"
                        className='w-full rounded-xl shadow-lg object-cover' />
                </div>
                <div className='grid grid-cols-2 gap-4 lg:w-1/2 w-full'>
                    {room.images.length > 1 && room.images.map((image, index) => (
                        <img onClick={() => setMainImage(image)}
                            key={index} src={image} alt="Room Image"
                            className={`w-full rounded-xl shadow-md object-cover cursor-pointer ${mainImage === image && 'outline-3 outline-orange-500'}`} />
                    ))}
                </div>
            </div>
            {/* Room Highlights */}
            <div className='flex flex-col md:flex-row md:justify-between mt-10'>
                <div className='flex flex-col'>
                    <h1 className='text-3xl md:text-4xl font-playfair'>
                        Experience Luxury Like Never Before
                    </h1>
                    <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                        {room.amenities.map((item, index) => (
                            <div key={index} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100'>
                                {facilityIcons[item] && <img src={facilityIcons[item]} alt={item} className='w-5 h-5' />}
                                <p className='text-xs'>{item}</p>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Room Price */}
                <p className='text-2xl font-medium'>${room.price}/night</p>
            </div>
            {/* Checkin checkout form */}
            <form
                className='flex flex-col md:flex-row items-start md:items-center justify-between
                bg-white shadow-[0px_0px_20px_rgba(0,0,0,0.15)] p-6 rounded-xl mx-auto mt-16 max-w-6xl'
                onSubmit={handleCheckAvailability}
            >
                <div className='flex flex-col flex-wrap md:flex-row items-start md:items-center
                gap-4 md:gap-10 text-gray 500'>
                    <div className='flex flex-col'>
                        <label htmlFor="checkInDate" className='font-medium'>Check-In</label>
                        <input type="date" id='checkInDate' value={checkIn} onChange={e => setCheckIn(e.target.value)} className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required />
                    </div>
                    <div className='w-px h-15 bg-gray-300/70 max-md:hidden'></div>
                    <div className='flex flex-col'>
                        <label htmlFor="checkOutDate" className='font-medium'>Check-Out</label>
                        <input type="date" id='checkOutDate' value={checkOut} onChange={e => setCheckOut(e.target.value)} className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required />
                    </div>
                    <div className='w-px h-15 bg-gray-300/70 max-md:hidden'></div>
                    <div className='flex flex-col'>
                        <label htmlFor="guests" className='font-medium'>guests</label>
                        <input type="number" id='guests' value={guests} min={1} max={4} onChange={e => setGuests(e.target.value)} className='max-w-20 rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required />
                    </div>
                </div>
                {available === true ? (
                    <button type='button' onClick={handleBookNow} disabled={booking}
                        className='bg-green-600 hover:bg-green-700 active:scale-95 transition-all text-white rounded-md max-md:w-full max-md:mt-6 md:px-25 py-3 md:py-4 text-base cursor-pointer'>
                        {booking ? 'Booking...' : 'Book Now'}
                    </button>
                ) : (
                    <button type='submit' className='bg-primary hover:bg-primary-dull active:scale-95 transition-all text-white rounded-md max-md:w-full max-md:mt-6 md:px-25 py-3 md:py-4 text-base cursor-pointer'>
                        Check Availability
                    </button>
                )}
            </form>
            {message && <div className="mt-4 text-lg font-semibold">{message}</div>}
            {/* Common Specification */}
            <div className='mt-25 space-y-4'>
                {roomCommonData.map((spec, index) => (
                    <div key={index} className='flex items-start gap-2'>
                        <img src={spec.icon} alt={`${spec.title}-icon`} className='w-6.5' />
                        <div>
                            <p className='text-base'>{spec.title}</p>
                            <p className='text-gray-500'>{spec.description}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className='max-w-3xl border-y border-gray-300 my-15 py-10 text-gray-500'>
                <p>Guests will be allocated on the ground floor according to availablity.
                    you get a comfortable two bedroom apartment has a true city feeling.The 
                    price quoted is for two guest,at the guest slot please mark the number of
                    guests to get the exact price for groups. The Guests will be allocated 
                    ground floor according to availability.You get the comfortable two bedroom
                    apartment that has a true city feeling.
                </p>
            </div>
            {/* hosted by */}
            <div className='flex flex-col items-start gap-4'>
                <div className='flex gap-4'>
                    {/* If you have host info, show it here. Otherwise, you can skip or adjust */}
                    {/* <img src={room.hostImage} alt="Host" className='h-14 w-14 md:h-18 md:w-18 rounded-full'/> */}
                    <div>
                        <p className='text-lg md:text-xl'>Hosted by {room.hotel}</p>
                        <div className='flex items-center mt-1'>
                            <StarRating />
                            <p className='ml-2'>200+ reviews</p>
                        </div>
                    </div>
                </div>
                <button className='px-6 py-2.5 mt-4 rounded text-white bg-primary hover:bg-primary-dull transition-all cursor-pointer'>Contact Now</button>
            </div>
        </div>
    )
}
export default RoomDetails;