const mongoose = require("mongoose");

const RoundSchema = new mongoose.Schema({
  status: { type: String, default: "CREATED" },

  nonce: String,
  commitHex: String,
  serverSeed: String,
  clientSeed: String,
  combinedSeed: String,
  pegMapHash: String,
  pegMap: Array,

  rows: Number,
  dropColumn: Number,
  binIndex: Number,
  payoutMultiplier: Number,
  betCents: Number,

  pathJson: Array,
  revealedAt: Date
}, { timestamps: true });

module.exports = mongoose.model("Round", RoundSchema);
