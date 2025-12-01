const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/contactApp");

const userSchema = mongoose.Schema({
    firstName:{
        type:String
    },
    lastName:{
        type:String
    },
    email:{
        type:String
    },
    password:{
        type:String
    },
    allContacts:[
        {type:mongoose.Schema.Types.ObjectId,
        ref:"ContactNumbers",}
    ]
})


module.exports = mongoose.model("User",userSchema);
