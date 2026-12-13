const express = require('express');
const profileRouter = express.Router();
const { userAuth } = require('../middlewares/auth');
const { validateEditProfileData } = require('../utils/validation');
const { uploadPhoto } = require('../middlewares/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');


profileRouter.get("/profile/view", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.send(user);
    } catch (err) {
        res.status(400).send(err.message);
    }
});

profileRouter.patch("/profile/edit", userAuth, uploadPhoto, async (req, res) => {
    try {
        const { age, gender, skills } = req.body;

        if (!age || !gender || !skills || String(skills).trim() === "") {
            throw new Error("Age, gender and skills are required");
        }
        if (!validateEditProfileData(req)) {
            throw new Error("Invalid Edit request");
        }

        const loggedInUser = req.user;

        Object.keys(req.body).forEach(key => (
            loggedInUser[key] = req.body[key]
        ));

        // If a new photo was uploaded, store its Cloudinary URL
        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer, "devconnect/profiles");
            loggedInUser.photoURL = result.secure_url;
        }

        await loggedInUser.save();
        res.json({
            message: "Profile updated successfully",
            data: loggedInUser
        });

    } catch (err) {
        res.status(400).send(err.message);
    }
});
module.exports = profileRouter; 