import Bin from "../model/Bin.Model.js";

// Helper to calculate priority
const calculatePriority = (bin) => {
  let priority = 0;
  if (bin.fillLevel > 80) priority += 50;
  if (bin.wasteType === "Hazardous") priority += 30;
  
  const hoursSinceLastCollection = (new Date() - new Date(bin.lastCollectedAt)) / (1000 * 60 * 60);
  if (hoursSinceLastCollection > 24) priority += 20;

  return priority;
};

export const simulateBins = async (req, res) => {
  try {
    // Clear existing bins
    await Bin.deleteMany({});

    const bins = [];
    const wasteTypes = ["Dry", "Wet", "Hazardous"];
    
    // Bhopal Coordinates approx center
    const baseLat = 23.2599;
    const baseLng = 77.4126;

    for (let i = 0; i < 15; i++) {
      // Random location within ~5km
      const lat = baseLat + (Math.random() - 0.5) * 0.1;
      const lng = baseLng + (Math.random() - 0.5) * 0.1;

      bins.push({
        latitude: lat,
        longitude: lng,
        fillLevel: Math.floor(Math.random() * 101),
        wasteType: wasteTypes[Math.floor(Math.random() * wasteTypes.length)],
        lastCollectedAt: new Date(Date.now() - Math.random() * 48 * 60 * 60 * 1000), // Random time in last 48h
      });
    }

    await Bin.insertMany(bins);
    res.status(201).json({ message: "Bins simulated successfully", count: bins.length });
  } catch (error) {
    res.status(500).json({ message: "Error simulating bins", error: error.message });
  }
};

export const getAllBins = async (req, res) => {
  try {
    const bins = await Bin.find();
    res.status(200).json(bins);
  } catch (error) {
    res.status(500).json({ message: "Error fetching bins", error: error.message });
  }
};

export const getHighPriorityBins = async (req, res) => {
  try {
    const bins = await Bin.find();
    const highPriorityBins = bins.filter(bin => calculatePriority(bin) >= 50);
    res.status(200).json(highPriorityBins);
  } catch (error) {
    res.status(500).json({ message: "Error fetching high priority bins", error: error.message });
  }
};

export const collectBin = async (req, res) => {
  try {
    const { id } = req.params;
    const bin = await Bin.findById(id);

    if (!bin) {
      return res.status(404).json({ message: "Bin not found" });
    }

    bin.fillLevel = 0;
    bin.lastCollectedAt = new Date();
    await bin.save();

    res.status(200).json({ message: "Bin collected successfully", bin });
  } catch (error) {
    res.status(500).json({ message: "Error collecting bin", error: error.message });
  }
};
