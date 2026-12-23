const mongoose = require("mongoose");

async function connect(uri, options = {}) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...options });
  return mongoose.connection;
}
module.exports = { connect };
