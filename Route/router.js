const express = require('express');
const User = require('../mongoDB/schema');
const bcrypt = require('bcrypt');
const ejs = require('ejs');
const jwt = require('jsonwebtoken');

const saltRound = 10;
//Signup
const signup = async function(req ,res) {
   const {username , email ,password } = req.body ;
    

   if(!username || !email  || !password){
      res.render('signup',{errorMessage:"Something Missing"});
     return
      console.log("Something missing");
   };

   try{
     const userFaund = await User.findOne({email});
     
     if(userFaund){
         res.render('signup',{errorMessage:"user already exists"});
       return console.log("user already exists")
     }
     const hashPassword = await bcrypt.hash(password,saltRound);

     const user = new User({username , email ,password:hashPassword});
     const jwt = require('jsonwebtoken');
      const token = jwt.sign(
  {user}, 
  process.env.JWT_SECRET, 
  {expiresIn: '1d'}
);
user.save();
      req.session.userId = user.id;
      req.session.username = user.username;

      

// Inside your login/callback route:


      res.render('welcom' ,{username:username});
     return console.log("signup successfully");
      
   }catch(error){
     console.log(error.message);
   };
 

 
}

//signIn
  
 const login  = async (req , res)=> {

  const {email , password} = req.body;

  if(!email || !password){
    res.render('login',{errorMessage:"Something Missing"});
     return console.log("something missing");
  }

  try{
      const user = await User.findOne({email});
      

      if(!user){
       return console.log("User not found !");
       res.render('login',{errorMessage:"User not found !"});
      };


      const  match = await bcrypt.compare(password,user.password);
      const token = jwt.sign(
  {user}, 
  process.env.JWT_SECRET, 
  {expiresIn:'1d'} 
);

      if(match){
        res.render('welcom',res.render('welcom' ,{username:user.username}));
        return console.log("login successfully !");
      }else{
         res.render('login',{errorMessage:"incorect password"});
        return console.log(" password incorrect !");
      } 

 

  }catch(error){
    
    console.log(error.message);
  }


}
   


//logout
const  logout = async (res , req)=>{
   res.clear();
   req.session.destroy((err) => {
    if (err) return console.log(err);
    res.redirect('/');
  });
   res.render('login',{errorMessage:"Logout !"});
}

// exports

module.exports = {signup,login,logout };



