// const { Query } = require("mongoose");
// const Listing = require("../models/listing.js");
// const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
// const mapToken = process.env.MAP_TOKEN;
// const geocodingClient = mbxGeocoding({ accessToken: mapToken });

// module.exports.index = async (req, res) => {
//           const allListings =  await Listing.find({});
//           res.render("listings/index.ejs",{ allListings });
//     };

    
// module.exports.renderNewForm = (req, res) => { 
//    res.render("listings/new.ejs");
// };

// module.exports.showListing = async (req, res) =>{
//     let { id} = req.params;
//     const  listing = await Listing.findById(id).populate({
//         path:"reviews",
//         populate: {
//         path: "author",
//         },
//     })
//     .populate("owner");
//     if(!listing) {
//          req.flash("error", "Listing you requested for does not exist!");
//          return res.redirect("/listings");
//     }
//     console.log(listing);
//     res.render("listings/show.ejs", { listing });
// };

// module.exports.createListing = async (req, res, next) => {
//     let response = await geocodingClient
//         .forwardGeocode({
//             query: req.body.listing.location,
//             limit: 1,
//         })
//         .send();

//     // Check Mapbox response
//     if (!response.body.features.length) {
//         req.flash("error", "Location not found!");
//         return res.redirect("/listings/new");
//     }

//     let url = req.file.path;
//     let filename = req.file.filename;

//     const newListing = new Listing(req.body.listing);

//     newListing.owner = req.user._id;
//     newListing.image = { url, filename };

//     // Save Mapbox coordinates
//     newListing.geometry = response.body.features[0].geometry;

//     console.log("Geometry:", newListing.geometry);

//     let savedListing = await newListing.save();

//     console.log("Saved Listing:", savedListing);

//     req.flash("success", "New Listing Created!");
//     res.redirect("/listings");
// };

// module.exports.renderEditForm = async (req, res) =>{
//              let { id} = req.params;
//              const  listing = await Listing.findById(id);
//                if(!listing) {
//              req.flash("error", "Listing you requested for does not exist!");
//              return res.redirect("/listings");
//           }
            
//           let originalImageUrl = listing.image.url;
//           originalImageUrl   = originalImageUrl.replace("/upload","/upload/w_250");
//           res.render("listings/edit.ejs", {listing, originalImageUrl});
//      };

// module.exports.updateListing = async (req, res) =>{
//    let { id} = req.params;
//    let listing =  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
   
//    if(typeof req.file !== "undefined"){
//    let url = req.file.path;
//    let filename = req.file.filename;
//    listing.image = {url, filename}
//    await listing.save();
//    }

//    req.flash("success", "Listing Updated");
//    res.redirect(`/listings/${id}`);

// };     

// module.exports.destroyListing = async (req, res) =>{
//    let { id} = req.params;
//   let deletedListing =  await Listing.findByIdAndDelete(id);
//   console.log(deletedListing);
//   req.flash("success", " Listing Deleted!");
//    res.redirect("/listings");

// };



const Listing = require("../models/listing.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;

if (!mapToken) {
    throw new Error("MAP_TOKEN is missing from .env file");
}

const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});


// INDEX ROUTE
module.exports.index = async (req, res) => {

    const allListings = await Listing.find({});

    res.render("listings/index.ejs", {
        allListings
    });

};


// RENDER NEW FORM
module.exports.renderNewForm = (req, res) => {

    res.render("listings/new.ejs");

};


// SHOW LISTING
module.exports.showListing = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        })
        .populate("owner");

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");
    }

    console.log("Listing Geometry:", listing.geometry);

    res.render("listings/show.ejs", {
        listing
    });

};


// CREATE LISTING
module.exports.createListing = async (req, res, next) => {

    try {

        // Get location from form
        const location = req.body.listing.location;

        if (!location) {
            req.flash("error", "Please enter a location!");
            return res.redirect("/listings/new");
        }

        // Mapbox Geocoding
        const response = await geocodingClient
            .forwardGeocode({
                query: location,
                limit: 1
            })
            .send();

        // Check location
        if (
            !response.body.features ||
            response.body.features.length === 0
        ) {

            req.flash("error", "Location not found!");

            return res.redirect("/listings/new");
        }

        // Get geometry
        const geometry = response.body.features[0].geometry;

        if (
            !geometry ||
            geometry.type !== "Point" ||
            !Array.isArray(geometry.coordinates) ||
            geometry.coordinates.length !== 2 ||
            !geometry.coordinates.every(Number.isFinite)
        ) {

            req.flash("error", "Invalid location coordinates!");

            return res.redirect("/listings/new");
        }

        // Check image
        if (!req.file) {

            req.flash("error", "Please upload an image!");

            return res.redirect("/listings/new");
        }

        // Get Cloudinary image
        const url = req.file.path;
        const filename = req.file.filename;

        // Create new listing
        const newListing = new Listing(req.body.listing);

        newListing.owner = req.user._id;

        newListing.image = {
            url,
            filename
        };

        // Save Mapbox geometry
        newListing.geometry = geometry;

        console.log("New Geometry:", geometry);

        // Save listing
        const savedListing = await newListing.save();

        console.log("Saved Listing:", savedListing);

        req.flash("success", "New Listing Created!");

        res.redirect(`/listings/${savedListing._id}`);

    } catch (err) {

        next(err);

    }

};


// RENDER EDIT FORM
module.exports.renderEditForm = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;

    originalImageUrl = originalImageUrl.replace(
        "/upload",
        "/upload/w_250"
    );

    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl
    });

};


// UPDATE LISTING
module.exports.updateListing = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findByIdAndUpdate(
        id,
        {
            ...req.body.listing
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!listing) {

        req.flash("error", "Listing not found!");

        return res.redirect("/listings");
    }

    // Update image only if new image uploaded
    if (req.file) {

        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };

        await listing.save();
    }

    req.flash("success", "Listing Updated!");

    res.redirect(`/listings/${id}`);

};


// DELETE LISTING
module.exports.destroyListing = async (req, res) => {

    const { id } = req.params;

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {

        req.flash("error", "Listing not found!");

        return res.redirect("/listings");
    }

    console.log("Deleted Listing:", deletedListing);

    req.flash("success", "Listing Deleted!");

    res.redirect("/listings");

};
