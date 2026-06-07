const Vehicle = require("../models/Vehicle");
const calculateBill = require("../utils/billing");

// ENTRY
exports.entryVehicle = async (req, res) => {
  const { vehicleNo, vehicleType } = req.body;

  const vehicle = await Vehicle.create({
    vehicleNo,
    vehicleType,
    entryTime: new Date(),
    allowedBy: req.user.id
  });

  res.json(vehicle);
};

// EXIT + BILLING
exports.exitVehicle = async (req, res) => {
  const { vehicleNo } = req.body;

  const vehicle = await Vehicle.findOne({ vehicleNo, status: "parked" });

  if (!vehicle) return res.status(404).json({ msg: "Vehicle not found" });

  vehicle.exitTime = new Date();
  vehicle.status = "left";

  vehicle.billAmount = calculateBill(vehicle.entryTime, vehicle.exitTime);

  await vehicle.save();

  res.json({
    message: "Exit successful",
    bill: vehicle.billAmount,
    vehicle
  });
};

// GET CURRENT
exports.getParked = async (req, res) => {
  const data = await Vehicle.find({ status: "parked" });
  res.json(data);
};

// GET EXITED
exports.getExited = async (req, res) => {
  const data = await Vehicle.find({ status: "left" });
  res.json(data);
};