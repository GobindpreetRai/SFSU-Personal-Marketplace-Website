const express = require("express");
const path = require("path");
const app = express();
const cors = require('cors');
app.use(cors());

const userRoutes = require('./api/routes');
const listingRoutes = require('./api/listings');
const photoRoutes = require('./api/photos');

app.use(express.json());
const clientDistPath = path.join(
  __dirname,
  "..",
  "client",
  "dist"
);

// Serve static assets (JS/CSS/images) from Vite build
app.use(express.static(clientDistPath));

// Serve uploaded listing photos
app.use('/uploads', express.static(path.join(__dirname, 'views', 'uploads')));
app.use('/uploads/images', express.static(path.join(__dirname, 'views', 'uploads')));


// //Status code for home page
app.get('/', (req, res) => {
  res.status(200).send('Everything is working');
});

app.use('/api', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/photos',photoRoutes);

const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server on ${PORT}`));