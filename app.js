require('dotenv').config();

const express = require('express');
const mongoose = require ('mongoose');
const Listing = require ('./models/listing.js');
const initData = require ('./data.js');
const path = require('path');
const methodOverride = require("method-override");
const ejsMate = require('ejs-mate') 
const Review = require ('./models/review.js');
const{reviewSchema} = require('./Schema.js');

const PORT = process.env.PORT || 3000;
const uri = process.env.MONGO_URL;

const app = express();

const initDb = async ()=>{
    await Listing.insertMany(initData.data)
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname, 'public')))

const validateReview = (req,res,next) =>{
    let {error} = reviewSchema.validate(req.body);
    if (error){
    let errMsg = error.details.map((el) => el.message).join(',');
     throw new ExpressError(errMsg,400);
    }else{

        next();
    }
}

//index route
app.get('/listings', async(req,res)=>{
   const allListings = await Listing.find({})
        res.render("listings/index.ejs",{allListings});
    });

    //new route
app.get("/listings/new",async(req,res)=>{
    res.render("listings/new.ejs")
})
   
//show route
app.get('/listings/:id', async(req,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id).populate('reviews');
    res.render('listings/show.ejs',{listing})
})

//create route
app.post("/listings", async(req,res)=>{
    //let {title, description, image, price, location, country} = req.body;
    //let listing = req.body.listing;
    //console.log(listing);
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect('/listings');
})

//edit route
app.get("/listings/:id/edit", async(req,res)=>{
     let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render('listings/edit.ejs',{listing});
})

//update route
app.put("/listings/:id", async(req,res)=>{
     let {id} = req.params;
     await Listing.findByIdAndUpdate(id, {...req.body.listing})
     res.redirect(`/listings/${id}`);
})

//Delete route
app.delete("/listings/:id", async(req,res)=>{
     let {id} = req.params;
     const deletedListing = await Listing.findByIdAndDelete(id);
     console.log(deletedListing);
     res.redirect('/listings'); 
})

//review route
app.post("/listings/:id/reviews", validateReview,async(req,res)=>{
    let listing = await Listing.findById(req.params.id); 
    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    console.log("new review is saved!");
    res.redirect(`/listings/${listing._id}`);

});

//delete review route
app.delete("/listings/:id/reviews/:reviewId", 
    async(req,res)=>{
        let{id, reviewId} = req.params;
        await Review.findById(reviewId);
    }
)



app.listen(PORT, ()=>{
    console.log('Server is Running');
    mongoose.connect(uri);
    console.log('DB conected');
});

initDb();

