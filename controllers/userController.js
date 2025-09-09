const asyncHandler = require('express-async-handler');
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require("../models/userModel");
const { access } = require('fs');
//@desc    Register a user
//@route   POST /api/users
//@access  Public
const registerUser = asyncHandler(async (req, res) => {
    const{username , email , password} = req.body
    if(!username || !email || !password
    ){
        res.status(400);
        throw new Error("All fields are manddotary")
    }
    const userAvailable = await User.findOne({email})
    if(userAvailable){
        res.status(400);
        throw new Error("user already registered")

    }
    //hash password
    const hashedPassword = await bcrypt.hash(password,10)
    console.log("hasshedPassword",hashedPassword)
    const user = await User.create({
        username,
        email,
        password:hashedPassword
    });
    console.log(`user created successfull ${user}`)
    if(user){
        res.status(201).json({_id : user.id ,email:user.email})
    }
    else{
        res.status(404);
        throw new Error("user data was not valid")
    }
    
    res.json({ message: "Register user" })
});

//@desc    Login user
//@route   POST /api/users/login
//@access  Public
const loginUser = asyncHandler(async (req, res) => {
    const{email , password} = req.body
    if(!email || !password){
        res.status(404);
        throw new Error("All fields are mandotart")

    }
    const user = await User.findOne({email});
//compare password
if(user && (await bcrypt.compare(password,user.password))){
    const accessToken= jwt.sign({
        user :{
            username:user.username,
            email:user.email,
            id:user.id
        }
    },process.env.ACCESS_TOKEN_SECRET , 
{expiresIn:"15m"})
    res.status(200).json({accessToken})
}
else{
    res.status(401)
    throw new Error("email or password id not valid")
}
});

//@desc    Get current user info
//@route   GET /api/users/current
//@access  Private
const currentUser = asyncHandler(async (req, res) => {
    res.json(req.user)
});

module.exports = { registerUser, currentUser, loginUser }
