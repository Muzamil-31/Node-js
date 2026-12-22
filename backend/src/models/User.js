import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a name"],
      trim: true,
      maxlength: [50, "Name cannot be more than 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    password: {
      type: String,
      required: [true, "Please add a password"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    avatar: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: Date,
    sessions: {
      type: [
        {
          _id: false,
          sid: String,
          digest: String,
          expiresAt: Date,
          version: Number,
        },
      ],
      select: false,
      default: [],
    },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpire: { type: Date, select: false },
    tokenVersion: { type: Number, default: 0, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, data) {
        delete data.password;
        delete data.sessions;
        delete data.resetPasswordToken;
        delete data.resetPasswordExpire;
        delete data.tokenVersion;
        delete data.__v;
        return data;
      },
    },
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
  if (!this.isNew) {
    this.resetPasswordToken = undefined;
    this.resetPasswordExpire = undefined;
    // Hidden fields may not have been loaded for a normal password change.
    this.markModified("resetPasswordToken");
    this.markModified("resetPasswordExpire");
    this.increment();
    this.$inc("tokenVersion", 1);
  }
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT token
userSchema.methods.getSignedJwtToken = function (sid) {
  return jwt.sign(
    { id: this._id, sid, version: this.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
  );
};

export default mongoose.model("User", userSchema);
