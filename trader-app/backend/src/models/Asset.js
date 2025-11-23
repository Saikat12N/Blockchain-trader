const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
  {
    tokenId: {
      type: Number,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    uri: {
      type: String,
      required: true,
    },
    creator: {
      type: String,
      required: true,
      lowercase: true,
    },
    currentOwner: {
      type: String,
      required: true,
      lowercase: true,
    },
    ownershipHistory: [
      {
        owner: {
          type: String,
          required: true,
          lowercase: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        transactionHash: String,
      },
    ],
    isListed: {
      type: Boolean,
      default: false,
    },
    currentPrice: {
      type: String,
      default: "0",
    },
    category: {
      type: String,
      enum: ["books", "art", "collectibles", "electronics", "other"],
      default: "other",
    },
    metadata: {
      type: Map,
      of: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    transactionHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
// Note: `tokenId` is declared `unique: true` above which creates an index.
// Avoid duplicate index creation for `tokenId`.
assetSchema.index({ creator: 1 });
assetSchema.index({ currentOwner: 1 });
assetSchema.index({ isListed: 1 });
assetSchema.index({ category: 1 });

// Method to add ownership record
assetSchema.methods.addOwnershipRecord = async function (newOwner, txHash) {
  this.ownershipHistory.push({
    owner: newOwner,
    timestamp: new Date(),
    transactionHash: txHash,
  });
  this.currentOwner = newOwner;
  await this.save();
};

const Asset = mongoose.model("Asset", assetSchema);

module.exports = Asset;
