import React, { useState, useEffect } from 'react'
import { assets, facilityIcons } from '../assets/assets'
import { useNavigate, useLocation } from 'react-router-dom'
import StarRating from '../components/StarRating'
import axios from 'axios'

const CheckBox = ({ label, selected = false, onChange = () => { } }) => (
    <label className='flex gap-3 items-center cursor-pointer mt-2 text-sm'>
        <input type="checkbox" checked={selected} onChange={(e) => onChange(e.target.checked, label)} />
        <span className='font-light select-none'>{label}</span>
    </label>
)

const RadioButton = ({ label, selected = false, onChange = () => { } }) => (
    <label className='flex gap-3 items-center cursor-pointer mt-2 text-sm'>
        <input type="radio" name="sortOption" checked={selected} onChange={() => onChange(label)} />
        <span className='font-light select-none'>{label}</span>
    </label>
)

const AllRooms = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [selectedPrices, setSelectedPrices] = useState([]);
    const [sortOption, setSortOption] = useState('');

    const city = location.state?.city || "India";

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/rooms/search/${city}`);
                setRooms(res.data);
            } catch (err) {
                setRooms([]);
            } finally {
                setLoading(false);
            }
        };
        fetchRooms();
    }, [city]);

    // Filter logic
    const filteredRooms = rooms.filter(room => {
        let typeMatch = selectedTypes.length === 0 || selectedTypes.includes(room.RoomType);
        let priceMatch = true;
        if (selectedPrices.length > 0) {
            priceMatch = selectedPrices.some(range => {
                const [min, max] = range.split(' to ').map(Number);
                return room.price >= min && room.price <= max;
            });
        }
        return typeMatch && priceMatch;
    });

    // Sort logic
    const sortedRooms = [...filteredRooms].sort((a, b) => {
        if (sortOption === "Price Low to High") return a.price - b.price;
        if (sortOption === "Price High to Low") return b.price - a.price;
        return 0;
    });

    const roomTypes = [
        "Single Bed",
        "Double Bed",
        "Luxury Room",
        "Family Suite",
        "Deluxe",
        "Suite",
        "Executive",
        "Presidential",
        "Standard"
    ];
    const priceRanges = [
        '0 to 500',
        '500 to 1000',
        '1000 to 2000',
        '2000 to 3000',
    ];
    const sortOptions = [
        "Price Low to High",
        "Price High to Low",
        "Newest First"
    ];

    // Handlers
    const handleTypeChange = (checked, label) => {
        setSelectedTypes(prev =>
            checked ? [...prev, label] : prev.filter(type => type !== label)
        );
    };
    const handlePriceChange = (checked, label) => {
        const range = label.replace('$ ', '');
        setSelectedPrices(prev =>
            checked ? [...prev, range] : prev.filter(price => price !== range)
        );
    };
    const handleSortChange = (label) => setSortOption(label);

    return (
        <div className='flex flex-col-reverse lg:flex-row items-start justify-between pt-28 md:pt-35 px-4 md:px-16 lg:px-24 xl:px-32'>
            <div>
                <div className='flex flex-col items-start text-left'>
                    <h1 className='font-platfair text-4xl md:text-[40px]'>Hotel Rooms</h1>
                    <p className='text-sm md:text-base text-gray-500/90 mt-2 max-w-174'> Take advantage of our limited-time offers and special packages to enhance your stay and create unforgettable memories.</p>
                </div>

                {loading ? (
                    <p>Loading rooms...</p>
                ) : sortedRooms.length === 0 ? (
                    <p>No rooms found for {city}.</p>
                ) : (
                    sortedRooms.map((room) => (
                        <div key={room._id} className='flex flex-col md:flex-row items-start py-10 gap-6 border-b border-gray-300 last:pb-30 last:border-0'>
                            <img
                                onClick={() => {
                                    navigate(`/rooms/${room._id}`, { state: { room } });
                                    window.scrollTo(0, 0);
                                }}
                                src={room.images[0]}
                                alt="hotel-img"
                                title='View Room Details'
                                className='max-h-65 md:w-1/2 rounded-xl shadow-lg object-cover cursor-pointer'
                            />
                            <div className='md:w-1/2 flex flex-col gap-2'>
                                <p className='text-gray-500'>{room.city}</p>
                                <p onClick={() => {
                                    navigate(`/rooms/${room._id}`, { state: { room } });
                                    window.scrollTo(0, 0);
                                }} className='text-gray-800'>{room.hotel}</p>
                                <div className='flex items-center'>
                                    <StarRating />
                                    <p className='ml-2'>200+ reviews</p>
                                </div>
                                <div>
                                    <img src={assets.locationIcon} alt="location-icon" />
                                    <span>{room.address}</span>
                                </div>
                                {/* Room Amenities */}
                                <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                                    {room.amenities.map((item, index) => (
                                        <div key={index} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F5FF]/70'>
                                            {facilityIcons[item] && <img src={facilityIcons[item]} alt={item} className='w-5 h-5' />}
                                            <p className='text-xs'>{item}</p>
                                        </div>
                                    ))}
                                </div>
                                {/* Room price per night */}
                                <p className='text-xl font-medium text-gray-700'>${room.price}/night</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <div className='bg-white w-80 border border-gray-300 text-gray-600 max-lg:mb-8 min-lg:mt-16'>
                <div className={`flex items-center justify-between px-5 py-2.5 min-lg:border-b border-gray-300`}>
                    <p className='text-base font-medium text-gray-800'>FILTERS</p>
                    <div className='text-xs cursor-pointer'>
                        <span onClick={() => {}} className='lg:hidden'>
                            {/* You can add show/hide logic if needed */}
                        </span>
                        <span className='hidden lg:block' onClick={() => {
                            setSelectedTypes([]);
                            setSelectedPrices([]);
                            setSortOption('');
                        }}>CLEAR</span>
                    </div>
                </div>
                <div>
                    <div className='px-5 pt-5'>
                        <p className='font-medium text-gray-800 pb-2'>Popular filters</p>
                        {roomTypes.map((room, index) => (
                            <CheckBox key={index} label={room} selected={selectedTypes.includes(room)} onChange={handleTypeChange} />
                        ))}
                    </div>
                    <div className='px-5 pt-5'>
                        <p className='font-medium text-gray-800 pb-2'>Price Range</p>
                        {priceRanges.map((range, index) => (
                            <CheckBox key={index} label={`$ ${range}`} selected={selectedPrices.includes(range)} onChange={handlePriceChange} />
                        ))}
                    </div>
                    <div className='px-5 pt-5 pb-7'>
                        <p className='font-medium text-gray-800 pb-2'>Sort By</p>
                        {sortOptions.map((option, index) => (
                            <RadioButton key={index} label={option} selected={sortOption === option} onChange={handleSortChange} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AllRooms