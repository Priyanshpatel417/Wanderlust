// const express = require("express");
// const router = express.Router();
// const wrapAsync = require("../utlis/wrapAsync.js");
// const Listing = require("../models/listing.js");
// const { required } = require("joi");
// const {isLoggedIn, isOwner,validateListing} = require("../middleware.js");

// const listingController = require("../controllers/listings.js");
// const multer  = require('multer');
// const { storage } = require("../cloudConfig.js");
// const upload = multer({ storage });

// router
//   .route("/")
//   .get( wrapAsync(listingController.index))
//    .post(isLoggedIn,
//     upload.single("listing[image]") ,
//     validateListing,
//     wrapAsync(listingController.createListing)
//   );

// // NEW ROUTE
// router.get("/new", isLoggedIn,listingController.renderNewForm);

// router
//     .route("/:id")
//     .get(wrapAsync(listingController.showListing))
//     .put(isLoggedIn,
//       isOwner,
//       upload.single("listing[image]") ,
//       validateListing,
//       wrapAsync(listingController.updateListing)
//       )
//     .delete(isLoggedIn,
//       isOwner,
//     wrapAsync(listingController.destroyListing));


// // edit route
// router.get("/:id/edit",isLoggedIn,isOwner, wrapAsync(listingController.renderEditForm));

// module.exports = router;

const express = require("express");
const router = express.Router();

const wrapAsync = require("../utlis/wrapAsync.js");
const Listing = require("../models/listing.js");

const {
    isLoggedIn,
    isOwner,
    validateListing
} = require("../middleware.js");

const listingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");

const upload = multer({ storage });


// INDEX ROUTE
router
    .route("/listings")
    .get(
        wrapAsync(listingController.index)
    )

    // CREATE LISTING
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.createListing)
    );


// NEW ROUTE
router.get(
    "/new",
    isLoggedIn,
    listingController.renderNewForm
);


// SHOW, UPDATE AND DELETE ROUTES
router
    .route("/:id")

    // SHOW LISTING
    .get(
        wrapAsync(listingController.showListing)
    )

    // UPDATE LISTING
    .put(
        isLoggedIn,
        isOwner,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing)
    )

    // DELETE LISTING
    .delete(
        isLoggedIn,
        isOwner,
        wrapAsync(listingController.destroyListing)
    );


// EDIT ROUTE
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm)
);


module.exports = router;
