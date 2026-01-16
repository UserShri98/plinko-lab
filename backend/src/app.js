require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

connectDB();

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5175"    
      
    ],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

app.use("/api/rounds", require("./routes/round.routes"));
app.use("/api/verify", require("./routes/verify.routes"));

module.exports = app;
