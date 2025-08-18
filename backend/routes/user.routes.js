const express = require('express');
const router = express.Router();
const { userBookings } = require('../controllers/user.controller');

router.get('/bookings', userBookings);

module.exports = router;