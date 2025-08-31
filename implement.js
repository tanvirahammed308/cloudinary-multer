
let photoUrl = "";

  
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, "profile_photos");
      photoUrl = result.secure_url;
    }

// create a new user



const user = new User({ 
    name,
    email,
    password: hashedPassword,
    photo:photoUrl,
 });

await user.save();


// "photo" field name ব্যবহার করবে =>

      const {name,email,password,photo}= req.body;
router.post("/register", upload.single("photo"), register);