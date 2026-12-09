
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
  type: String,
  required: function () {
    return this.authProvider !== "google";
  },
  select: false
},

authProvider: {
  type: String,
  enum: ["local", "google"],
  default: "local"
},

googleId: {
  type: String,
  sparse: true,
  unique: true
},

    phone: {
      type: String,
      required: true,
      trim: true
    },

    role: {
      type: String,
      enum: ["individual", "ngo", "control_room"],
      required: true
    },

    address: {
      type: String,
      default: ""
    },

    city: {
  type: String,
  default: "",
  trim: true
},

state: {
  type: String,
  default: "",
  trim: true
},

country: {
  type: String,
  default: "India",
  trim: true
},

    location: {
      latitude: Number,
      longitude: Number
    },

    isVerified: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
