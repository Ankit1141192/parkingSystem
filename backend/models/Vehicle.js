const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const vehicleSchema = new mongoose.Schema({
  vehicleNo: String,
  vehicleType: String,
  entryTime: Date,
  exitTime: Date,
  status: {
    type: String,
    enum: ["parked", "left"],
    default: "parked"
  },
  allowedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  billAmount: {
    type: Number,
    default: 0
  }
});

const RealVehicle = mongoose.model("Vehicle", vehicleSchema);

// File paths for local fallback JSON
const DB_DIR = path.join(__dirname, "../data");
const FILE_PATH = path.join(DB_DIR, "vehicles.json");

const ensureFile = () => {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([]));
  }
};

const readData = () => {
  ensureFile();
  try {
    return JSON.parse(fs.readFileSync(FILE_PATH, "utf8"));
  } catch (err) {
    return [];
  }
};

const writeData = (data) => {
  ensureFile();
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
};

class VehicleInstance {
  constructor(data) {
    Object.assign(this, data);
  }
  async save() {
    const list = readData();
    const index = list.findIndex(v => v._id === this._id);
    if (index !== -1) {
      list[index] = {
        _id: this._id,
        vehicleNo: this.vehicleNo,
        vehicleType: this.vehicleType,
        entryTime: this.entryTime,
        exitTime: this.exitTime,
        status: this.status,
        allowedBy: this.allowedBy,
        billAmount: this.billAmount
      };
      writeData(list);
    }
    return this;
  }
}

const MockVehicle = {
  create: async (data) => {
    const list = readData();
    const newVehicle = { 
      _id: new mongoose.Types.ObjectId().toString(), 
      vehicleNo: data.vehicleNo,
      vehicleType: data.vehicleType,
      entryTime: data.entryTime || new Date(),
      exitTime: data.exitTime || null,
      status: data.status || "parked",
      allowedBy: data.allowedBy || null,
      billAmount: data.billAmount || 0
    };
    list.push(newVehicle);
    writeData(list);
    return new VehicleInstance(newVehicle);
  },
  findOne: async (query) => {
    const list = readData();
    const found = list.find(v => {
      for (let key in query) {
        if (v[key] !== query[key]) return false;
      }
      return true;
    });
    return found ? new VehicleInstance(found) : null;
  },
  find: async (query) => {
    const list = readData();
    let filtered = list;
    if (query && Object.keys(query).length > 0) {
      filtered = list.filter(v => {
        for (let key in query) {
          if (v[key] !== query[key]) return false;
        }
        return true;
      });
    }
    return filtered.map(v => new VehicleInstance(v));
  }
};

module.exports = new Proxy(RealVehicle, {
  get(target, prop) {
    if (global.dbFallback) {
      return MockVehicle[prop] || target[prop];
    }
    return target[prop];
  }
});