const express = require("express");
require("dotenv").config();

const connectDB = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();

app.set("trust proxy", 1);
// middlewares
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin:[ "http://localhost:5173",  
    process.env.FRONTEND_URL].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));



const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const requestRouter = require('./routes/request');
const userRouter = require('./routes/user');

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        console.log("Database connected successfully");
        app.listen(PORT, "0.0.0.0", () => {
            console.log('Running the server on port ' + PORT);
        });
    })
    .catch((err) => {
        console.error("Error connecting to the database", err);
    });
