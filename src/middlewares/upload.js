const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
        return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
};

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter,
});

// Wraps multer so upload errors return a clean 400 response
const uploadPhoto = (req, res, next) => {
    upload.single("photo")(req, res, (err) => {
        if (err) return res.status(400).send("Error: " + err.message);
        next();
    });
};

module.exports = { uploadPhoto };