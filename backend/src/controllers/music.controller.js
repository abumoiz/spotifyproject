const musicmodel=require("../models/music.model");
const jwt=require("jsonwebtoken");
const albummodel=require("../models/album.model");
const {uploadfile}=require("../services/storage.service");




async function createmusic(req,res){

const token=req.cookies.token;  

if(!token){
    return res.status(401).json({
        message:"unauthorized"
    })
}

try{

  const decoded=  jwt.verify(token , process.env.JWT_SECRET)

  if(decoded.role !="artist"){
    return res.status(403).json({message:"you dont have access to create music"});
  }



const {title}=req.body;
const file=req.file;

const result=await uploadfile(file.buffer.toString('base64'));

const music = await musicmodel.create({
    uri:result.url,
    title,
    artist:decoded.id,
})


res.status(201).json({
    message:"music created successfully",
    music:{
        id:music._id,
        uri:music.uri,
        title:music.title,
        artist:music.artist
    }
})


}catch(err){
console.log(err);
     return res.status(401).json({
        message:"unauthorized"
    })
}

}


async function createalbum(req,res){
const token=req.cookies.token;
if(!token){
    return res.status(401).json({message:"unauthorized"})
}

try{

const decoded=jwt.verify(token , process.env.JWT_SECRET);
if(decoded.role !=="artist"){

    return res.status(403).json({
        message:"you dont have access to create an album"
    })
}

 const {title , musics}=req.body;

 const album=await albummodel.create({

    title,
    artist:decoded.id,
    musics:musics
 })

 res.status(201).json({
    message:"album created successfully",
    album:{
        id:album._id,
        title:album.title,
        artist:album.artist,
        musics:album.musics
    }
 })



}catch(err){
return res.status(401).json({
    message:"unauthorized"
})
}

}



async function getallmusics(req,res){

    const musics=await musicmodel.find().limit(3).populate("artist" , "username email");

    res.status(200).json({
message:"musics fetched successfully",
musics:musics

    })

}


async function getallalbums(req,res){

const albums=await albummodel.find().select("title artist").populate("artist" , "username email");

res.status(200).json({
    message:"albums fetched successfully",
    albums:albums

})

}


async function getalbumbyid(req,res){
const albumId =req.params.albumId;

const album=await albummodel.findById(albumId).populate("artist" , "username email").populate("musics")

return res.status(200).json({
    message:" songs of album fetched successfully",
    album : album
})

}


module.exports={createmusic , createalbum , getallmusics , getallalbums , getalbumbyid};