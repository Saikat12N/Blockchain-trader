const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    transactionHash: {
      type: String,
      required: true,
      unique: true,
    },
    type: {
      type: String,
      enum: [
        "REGISTER",
        "BUY_TOKENS",
        "CREATE_ASSET",
        "LIST_ASSET",
        "PURCHASE_ASSET",
        "CANCEL_LISTING",
        "TRANSFER",
      ],
      required: true,
    },
    from: {
      type: String,
      required: true,
      lowercase: true,
    },
    to: {
      type: String,
      lowercase: true,
      default: null,
    },
    assetTokenId: {
      type: Number,
      default: null,
    },
    amount: {
      type: String,
      default: "0",
    },
    price: {
      type: String,
      default: "0",
    },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "FAILED"],
      default: "PENDING",
    },
    blockNumber: {
      type: Number,
      default: null,
    },
    gasUsed: {
      type: String,
      default: "0",
    },
    metadata: {
      type: Map,
      of: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
// Note: `transactionHash` is declared `unique: true` above which creates an index.
// Avoid duplicate index creation for `transactionHash`.
transactionSchema.index({ from: 1 });
transactionSchema.index({ to: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;
