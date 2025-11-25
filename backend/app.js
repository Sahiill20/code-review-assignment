require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require('cors');
const path = require('path');
const analyzeRoutes = require('./routes/analyze');


const app = express();

app.use(cors()); // Allow frontend to talk to backend
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve your HTML/CSS

app.use('/api', analyzeRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/home.html'));
});

async function main() {
  try {
    await mongoose.connect('mongodb://localhost/code-review-assistant');
    console.log("MongoDB connected");

    app.listen(3000, () => {
      console.log("Server is running on port 3000");
    });
  } catch (err) {
    console.error("Connection error:", err);
  }
}
main();