const mongoose = require("mongoose");


const contactSchema = mongoose.Schema({
    firstName:{
        type:String
    },
    lastName:{
        type:String
    },
    contactNumber:{
        type:String
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        require:true
    }

})


module.exports = mongoose.model("ContactNumbers",contactSchema);
