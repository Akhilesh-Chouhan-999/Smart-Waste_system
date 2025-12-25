import mongoose from "mongoose";

const binSchema = new mongoose.Schema({
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
  fillLevel: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  wasteType: {
    type: String,
    required: true,
    enum: ["Dry", "Wet", "Hazardous"],
  },
  lastCollectedAt: {
    type: Date,
    default: Date.now,
  },
});

const Bin = mongoose.model("Bin", binSchema);

export default Bin;
