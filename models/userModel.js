const mongoose = require("mongoose")
const userSchema = mongoose.Schema({
    username:{
        type:String,
        require:[true, "Please add the user"]
    },
    email:{
        type:String,
        require:[true, "Please add the user email "],
        unique :[true,"Email is already taken"]
    },
    password:{
        type:String,
        require:[true, "Please add the user password"]
    },
},
{timestamps:true})

module.exports = mongoose.model("user" , userSchema)