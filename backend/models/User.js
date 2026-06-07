const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: {
    type: String,
    enum: ["admin", "assistant"],
    default: "assistant"
  }
});

const RealUser = mongoose.model("User", userSchema);

// File paths for local fallback JSON
const DB_DIR = path.join(__dirname, "../data");
const FILE_PATH = path.join(DB_DIR, "users.json");

const ensureFile = () => {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(FILE_PATH)) {
    const defaultAdmin = {
      _id: new mongoose.Types.ObjectId().toString(),
      name: "System Admin",
      email: "admin@aurapark.com",
      password: bcrypt.hashSync("admin123", 10),
      role: "admin"
    };
    fs.writeFileSync(FILE_PATH, JSON.stringify([defaultAdmin], null, 2));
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

const MockUser = {
  create: async (data) => {
    const list = readData();
    const newUser = { 
      _id: new mongoose.Types.ObjectId().toString(), 
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role || "assistant"
    };
    list.push(newUser);
    writeData(list);
    return newUser;
  },
  findOne: async (query) => {
    const list = readData();
    const found = list.find(u => {
      for (let key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    });
    return found || null;
  },
  find: async (query) => {
    const list = readData();
    if (!query || Object.keys(query).length === 0) return list;
    return list.filter(u => {
      for (let key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    });
  }
};

module.exports = new Proxy(RealUser, {
  get(target, prop) {
    if (global.dbFallback) {
      return MockUser[prop] || target[prop];
    }
    return target[prop];
  }
});