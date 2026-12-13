const express = require('express');
const authRouter = express.Router();
const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validateSignUpData } = require('../utils/validation');

authRouter.post("/signup", async (req, res) => {
    //Validating the data
    try {
        const { firstName, lastName, emailId, password} = req.body;
        validateSignUpData(req);
        //Encrytion
        const passwordHash = await bcrypt.hash(password, 10);

        //Creating a new instance of the user model
        const user = new User({
            firstName,
            lastName,
            emailId,
            password: passwordHash
        });
        const savedUser = await user.save();
        const token = await savedUser.getJWT();

        res.cookie("token", token, {
            httpOnly: true,
            secure:true,
            sameSite: "None",
            expires: new Date(Date.now() + 8 * 3600000)
        });
        res.json({ message: "User Added Successfully ", data: savedUser });
    } catch (err) {
        res.status(400).send(err.message);
    }
});

authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;

         if (!emailId && !password) {
            throw new Error("Email and password are required");
        }
        if (!emailId) {
            throw new Error("Email is required");
        }
        if (!password) {
            throw new Error("Password is required");
        }

        const user = await User.findOne({
            emailId: emailId.toLowerCase().trim()
        });
        
        if (!user) {
            throw new Error(" Invalid Credentials Please check your email and password");
        }
        const isPasswordValid = await user.validatePassword(password);
        if (isPasswordValid) {

            const token = await user.getJWT();

            res.cookie("token", token, {
                httpOnly: true,
                secure: true,
                sameSite: "None",
                expires: new Date(Date.now() + 8 * 3600000)
            });
            res.send(user);
        }
        else {
            throw new Error(" Invalid Credentials Please check your email and password");
        }

    } catch (err) {
        res.status(400).send(err.message);
    }
});

authRouter.post("/logout", async (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: true,
        sameSite: "None"
    });
    res.send("Logout Successful");
});

module.exports = authRouter;    