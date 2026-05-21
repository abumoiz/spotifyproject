const usermodel=require("../models/user.model");
const jwt=require("jsonwebtoken");
const bcrypt=require('bcryptjs');



async function registeruser(req,res){

const {username , email , password , role="user"}=req.body;

const isuseralreadyexixts=await usermodel.findOne({
    $or:[
{username},
{email}
    ]
})

if(isuseralreadyexixts){
    return res.status(409).json({
        message:"user already exists"
    })
}


const hash= await bcrypt.hash(password , 10);


const user=await usermodel.create({
    username,
    email,
    password : hash,
    role
})



const token=jwt.sign({

    id:user._id,
    role:user.role
} , process.env.JWT_SECRET);


res.cookie("token" , token);

res.status(201).json({

    message:"user registered successfully",
    user
})

}

async function loginuser(req,res){

const {username , email , password} =req.body;
const user=await usermodel.findOne({

    $or:[
        {username},
        {email}
    ]
})

if(!user){
    return res.status(401).json({
        message:"invalid credentials"
    })
}

const ispasswordvalid=await bcrypt.compare(password , user.password);

if(!ispasswordvalid){
    return res.status(401).json({
        message:"invalid password"
    })
}
const token=jwt.sign({
    id:user._id,
    role:user.role
} , process.env.JWT_SECRET);

res.cookie("token" , token);

res.status(200).json({
    message:"user login successfully",
    user
})

}


async function logoutuser(req,res){
    res.clearCookie("token");

    res.status(200).json({

        message:"user logged out successfully"
    })
}

module.exports={registeruser , loginuser , logoutuser};