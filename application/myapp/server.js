//const express = require("express");
//const app = express();

//app.get("/", (req, res) => {
//  res.send("Goaat");
//});



//const PORT = 3000;
//app.listen(PORT, "0.0.0.0", () => {
//  console.log(`Server running on port ${PORT}`);
//});

const express = require("express");
const path = require("path");

const app = express();

// Adjust this path to wherever your Vite client dist folder is:
const clientDistPath = path.join(
  __dirname,
  "..",
  "client",
  "dist"
);

// Serve static assets (JS/CSS/images) from Vite build
app.use(express.static(clientDistPath));

//Status code for home page
app.get('/', (req, res) => {
  res.status(200).send('Everything is working');
});

// IMPORTANT: For React Router routes like /about, serve index.html for any non-API route
app.get("*", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(clientDistPath, "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(clientDistPath, "register.html"));
});

app.get("/about", (req, res) => {
  res.sendFile(path.join(clientDistPath, "about.html"));
});


const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server on ${PORT}`));