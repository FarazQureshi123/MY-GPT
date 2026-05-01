const express = require('express');
const cookieParser = require('cookie-parser');

/* Chat Routes */
const authRoutes = require('../src/routes/auth.routes');
const chatRoutes = require('../src/routes/chats.routes');
const app = express();

/*Using MiddleWares */
app.use(express.json());
app.use(cookieParser());

/* Using Routes */
app.use('/api/auth',authRoutes);
app.use('/api/chat',chatRoutes);



module.exports = app;