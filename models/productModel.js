const mongoose = require("mongoose");
const slugify = require("slugify");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "A product must have a name"],
      unique: true,
      trim: true,
      minlength: [1, "Name cannot be empty"],
    },
    price: {
      type: Number,
      required: [true, "A product must have a price"],
      min: [0, "A product price must be greater than 0"],
    },
    priceDiscount: {
      type: Number,
      validate: {
        validator: function (val) {
          return val < this.price;
        },
        message: "Discount price {{VALUE}} should be below regular price",
      },
    },
    category: {
      type: String,
      required: [true, "A product must have a category"],
      trim: true,
      minlength: [1, "Category cannot be empty"],
    },
    description: {
      type: String,
      required: [true, "A product must have a description"],
      trim: true,
      maxlength: [
        50,
        "A product description must have less or equal than 50 characters",
      ],
    },
    seller: {
      type: String,
      required: [true, "A product must have a seller"],
      trim: true,
      minlength: [1, "Seller cannot be empty"],
    },
    postedDate: {
      type: Date,
      default: Date.now(),
    },
    productSlug: {
      type: String,
      unique: true,
    },
    premiumProducts: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

productSchema.virtual("daysPosted").get(function () {
  return Math.floor((Date.now() - this.postedDate) / (1000 * 60 * 60 * 24));
});

productSchema.pre("save", function () {
  this.productSlug = slugify(this.name).toUpperCase();
});

productSchema.post("save", function (doc) {
  console.log(doc);
});

productSchema.pre("aggregate", function () {
  this.pipeline().unshift({ $match: { premiumProducts: { $eq: false } } });
});

productSchema.pre(/^find/, function () {
  this.find({ premiumProducts: { $eq: false } });
  this.start = Date.now();
});
productSchema.post(/^find/, function (docs) {
  console.log(`Query took ${Date.now() - this.start} milliseconds!`);
  console.log(docs);
});

const Product = mongoose.model("Product", productSchema);
module.exports = Product;
