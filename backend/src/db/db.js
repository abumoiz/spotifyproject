const mongoose=require("mongoose");


async function connectdb(){
    try{
await mongoose.connect("MONGODB_URL");
console.log("connected to db");   

}catch(err){
console.log("db connection error" , err);
    }
}

module.exports=connectdb;