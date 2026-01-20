const express = require('express');
const cors = require('cors');

const usersRoutes = require('./routes/user.routes');
const matchesRoutes = require('./routes/matches.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/users', usersRoutes);
app.use('/matches', matchesRoutes);

app.get('/health', (req, res) => {
    res.json({
        app: 'rankit',
        status: 'ok'
    });
});

module.exports = app;
