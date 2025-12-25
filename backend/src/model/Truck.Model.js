import mongoose from "mongoose";

const truckSchema = new mongoose.Schema({
  currentLocation: {
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
  },
  status: {
    type: String,
    enum: ["available", "busy", "maintenance"],
    default: "available",
  },
});

const Truck = mongoose.model("Truck", truckSchema);

export default Truck;
