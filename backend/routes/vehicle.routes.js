const router = require("express").Router();

const {
  entryVehicle,
  exitVehicle,
  getParked,
  getExited
} = require("../controllers/vehicle.controller");

const auth = require("../middleware/auth.middleware");

router.post("/entry", auth, entryVehicle);
router.post("/exit", auth, exitVehicle);

router.get("/parked", auth, getParked);
router.get("/exited", auth, getExited);

module.exports = router;