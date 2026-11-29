// const { required } = require("joi");
// const mongoose  = require("mongoose");
// const Schema = mongoose.Schema;
// const Review = require("./review.js");


// const listingSchema = new Schema({
//     title: {
//        type:  String,
//        required: true,

//     },
//     description:{
//          type:  String,
//     },

//     image: {
//        url: String,
//        filename: String,
//     },
//     price:{
//         type: Number,
//     } ,
//     location:{
//          type:  String,
//     } ,
//     country: {
//          type: String,
//     },
//     reviews: [
//         {
//             type: Schema.Types.ObjectId,
//             ref: "Review",
//         },
//     ],
//     owner: {
//         type: Schema.Types.ObjectId,
//         ref: "User",
//     },
//    geometry: {
//        type: {
//            type: String,
//            enum: ["Point"],
//            required: true,
//     },
//     coordinates: {
//         type: [Number],
//         required: true,
//     },
// },
// });

// listingSchema.post("findOneAndDelete", async (listing ) => {
//     if(listing){
//         await Review.deleteMany({_id : {$in: listing.reviews}}); 
//     }
//     });

// const Listing = mongoose.model("Listing", listingSchema);
// module.exports = Listing;




const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({

    title: {
        type: String,
        required: true,
    },

    description: {
        type: String,
    },

    image: {
        url: String,
        filename: String,
    },

    price: {
        type: Number,
        min: 0,
    },

    location: {
        type: String,
    },

    country: {
        type: String,
    },

    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },

    // GeoJSON Geometry
    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            required: true,
        },

        coordinates: {
            type: [Number],
            required: true,
        },
    },

});

// Validate coordinates
listingSchema.path("geometry.coordinates").validate(function (coordinates) {

    return (
        Array.isArray(coordinates) &&
        coordinates.length === 2 &&
        coordinates.every(Number.isFinite) &&
        coordinates[0] >= -180 &&
        coordinates[0] <= 180 &&
        coordinates[1] >= -90 &&
        coordinates[1] <= 90
    );

}, "Invalid coordinates. Longitude and latitude are required.");

// Delete associated reviews when listing is deleted
listingSchema.post("findOneAndDelete", async function (listing) {

    if (listing) {
        await Review.deleteMany({
            _id: {
                $in: listing.reviews,
            },
        });
    }

});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
