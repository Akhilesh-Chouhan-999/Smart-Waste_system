import Route from "../model/Route.Model.js";

export const saveRoute = async (req, res) => {
  try {
    const { totalDistance, totalDuration, fuelSaved } = req.body;
    
    const newRoute = new Route({
      totalDistance,
      totalDuration,
      fuelSaved,
    });

    await newRoute.save();
    res.status(201).json({ message: "Route stats saved successfully", route: newRoute });
  } catch (error) {
    res.status(500).json({ message: "Error saving route", error: error.message });
  }
};

export const getRouteStats = async (req, res) => {
  try {
    const routes = await Route.find().sort({ createdAt: -1 });
    res.status(200).json(routes);
  } catch (error) {
    res.status(500).json({ message: "Error fetching route stats", error: error.message });
  }
};
