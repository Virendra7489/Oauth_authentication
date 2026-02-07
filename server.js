const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./mongoDB/connectDB'); 
const User = require('./mongoDB/schema'); 
const ejs = require('ejs'); 
const { signup , login , logout } = require('./Route/router');
const session = require('express-session');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');  
const app = express();
dotenv.config();
const  user  = 0;


const PORT = process.env.PORT || 3000;

connectDB(); 
 


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine' , 'ejs');


app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false, 
  cookie: { 
    secure: false,           
    maxAge: 3600000         
  }
}));

 
 app.use(passport.initialize());
app.use(passport.session());
 


passport.use(new GoogleStrategy({
    clientID:process.env.GOOGLE_CLIENT_ID,
    clientSecret:process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:process.env.CALLBACK_URL,
  
  }, 
  // THIS IS THE VERIFY CALLBACK (The part you likely missed)
  (accessToken, refreshToken, profile, done) => {
    // You can just pass the profile through for now
    return done(null, profile);
  }
  
));



// Serialize user into the session
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));


 

// --- ROUTES ---

// Start the Auth Flow
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google Redirects here after user logs in
app.get('/auth/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
   (req, res) => {
    const  userfound = User.find({email:req.user.emails[0].value });
    if (!userfound) {
    const user = new User({
      username: req.user.displayName,
      email: req.user.emails[0].value,
      password: req.user.id 
    });
    user.save();
  console.log(req.user);
    res.render('welcom',{username:req.user.displayName});}
    else {
      res.render('signup',{errorMessage:"User already exists !"});
    }
  } 
);



app.get('/login',function(req,res){
    res.render('login');
});
app.get('/signup',function(req,res){
    res.render('signup'); 

});


app.get('/logout',function(req,res){
    res.render('login'); 
}); 


app.post('/signup', signup); 
app.post('/login', login); 
app.post('/logout', logout); 



app.listen(PORT , ()=> {
    console.log(`server is running on port ${PORT}!`); 
}) ;

  