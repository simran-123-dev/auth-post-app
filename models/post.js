const mongoose = require('mongoose');


const postSchema= new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    date:{
        type:Date,
        default:Date.now
    },
    content:String,
    likes: [
        {type:mongoose.Schema.Types.ObjectId,ref:"user"}
    ]
})



module.exports= mongoose.model('post',postSchema);

// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InNpbXJhbmplZXRrLml0LjI0QG5pdGouYWMuaW4iLCJ1c2VyaWQiOiI2OTUyNTc2M2RjYjdhNjZkNGYxYmM3MTIiLCJpYXQiOjE3NjcwMDQwMDN9.rrinHrh7HxnIeNMz4Yfi0570UhY43BcBfqzduXDO20c