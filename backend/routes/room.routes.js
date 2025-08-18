const { getRoomBYCity, checkAvailability, bookRoom } = require("../controllers/room.controller");
const express = require('express');
const Router = express.Router();

Router.get('/search/:destination', getRoomBYCity);
Router.post('/check-availability', checkAvailability);
Router.post('/book', bookRoom);

module.exports = Router;