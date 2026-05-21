const express=require("express");
const musiccontroller=require("../controllers/music.controller");
const multer=require("multer");
const authmiddleware=require("../middlewares/auth.middleware");


const upload=multer({
    storage:multer.memoryStorage()
})

const router=express.Router();


router.post("/upload" ,upload.single("music") ,musiccontroller.createmusic)
router.post("/album" , musiccontroller.createalbum);

router.get("/",authmiddleware.authuser ,  musiccontroller.getallmusics);
router.get("/albums"  , authmiddleware.authuser ,musiccontroller.getallalbums );
router.get("/albums/:albumId" , authmiddleware.authuser , musiccontroller.getalbumbyid);

module.exports=router;