const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  time: {
    type: [String], required: true,
    validate: {
      validator: values => Array.isArray(values) && values.length >= 1 && values.length <= 30 &&
        values.every(v => typeof v === "string" && v.trim().length > 0 && v.length <= 100),
      message: "Invalid movie times"
    }
  },
  rating: { type: Number, required: true, validate: Number.isFinite }
}, { timestamps: true, strict: "throw" });

// Keep the existing collection name so existing records remain accessible.
module.exports = mongoose.model("users", schema);
