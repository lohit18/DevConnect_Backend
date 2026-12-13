const validator = require("validator");

const validateSignUpData = (req) => {
    const { firstName, lastName, emailId, password } = req.body;

    if (!firstName && !lastName && !emailId && !password) {
        throw new Error("All fields are required");
    }
    if (!firstName || !lastName) {
        throw new Error("Full Name is required");
    }
    if (!emailId) {
        throw new Error("Email is required");
    }
    if (!validator.isEmail(emailId)) {
        throw new Error("Please enter a valid email address");
    }
    if (!password) {
        throw new Error("Password is required");
    }
    else if (!validator.isStrongPassword(password)) {
        throw new Error("Password is not strong enough");
    }

};

const validateEditProfileData = (req) => {

    const allowedUpdateFields = [
        'firstName',
        'lastName',
        'age',
        'gender',
        'skills'
    ];

    const isEditAllowed = Object.keys(req.body)
        .every(field => allowedUpdateFields.includes(field));

    return isEditAllowed;
}


module.exports ={
    validateSignUpData,
    validateEditProfileData
};