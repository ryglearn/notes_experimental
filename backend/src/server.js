const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv').config();
const app = express();
const port = process.env.LISTEN_PORT || 3000;
const notesRoutes = require('./routes/notesRoutes')
const globalErrHandling = require('./middlewares/globarErrorHanddler');

app.use(cors());
app.use(express.json());

app.use('/api/notes', notesRoutes)

app.get('/test', (req, res, next) => {
    const err = new Error("Ini adalah pesan error percobaan!");
    err.status = 400;
    next(err);
});


// middleware error handling
app.use(globalErrHandling);



app.listen(port, ()=>{
    console.log("Server up and running at " + port);
});