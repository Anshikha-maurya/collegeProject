import mongoose from "mongoose";

const bookedRangeSchema = new mongoose.Schema(
  {
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, required: true, trim: true },
    pricePerNight: { type: Number, required: true, min: 1 },
    cleaningFee: { type: Number, default: 0, min: 0 },
    minNights: { type: Number, default: 1, min: 1 },
    amenities: [{ type: String }],
    images: [{ type: String }],
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    popularityScore: { type: Number, default: 0 },
    totalViews: { type: Number, default: 0 },
    totalBookings: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    approved: { type: Boolean, default: true },
    availabilityCalendar: [bookedRangeSchema],
  },
  { timestamps: true }
);

propertySchema.index({ approved: 1, location: 1 });
propertySchema.index({ host: 1, createdAt: -1 });
propertySchema.index({ pricePerNight: 1 });

const Property = mongoose.model("Property", propertySchema);
export default Property;
