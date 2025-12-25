import mongoose from "mongoose";

const routeSchema = new mongoose.Schema({
  totalDistance: {
    type: Number,
    required: true,
  },
  totalDuration: {
    type: Number,
    required: true,
  },
  fuelSaved: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Route = mongoose.model("Route", routeSchema);

export default Route;
