const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    walletAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    welcomeBonusIssued: {
      type: Boolean,
      default: false,
    },
    moneyTokenBalance: {
      type: String,
      default: "0",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
const bcrypt = require("bcryptjs");
userSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

// Compare password helper
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Note: `unique: true` on `walletAddress` already creates an index.
// Avoid creating a duplicate index here to prevent Mongoose warnings.

// Method to update token balance
userSchema.methods.updateBalance = async function (balance) {
  this.moneyTokenBalance = balance;
  await this.save();
};

const User = mongoose.model("User", userSchema);

module.exports = User;
