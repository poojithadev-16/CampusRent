require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
  : null;
app.use(cors(allowedOrigins ? { origin: allowedOrigins } : undefined));
app.use(express.json());

const categories = ["Books", "Electronics", "Sports Equipment", "Clothing", "Tools", "Other"];

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: categories },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 1 },
  location: { type: String, required: true, trim: true },
}, { timestamps: true });

const rentalRequestSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
  itemTitle: { type: String, required: true },
  renterName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  days: { type: Number, required: true, min: 1 },
  rentalPrice: { type: Number, required: true, min: 0 },
  platformFee: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
}, { timestamps: true });

const offerSchema = new mongoose.Schema({
  ownerName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  message: { type: String, default: "" },
  price: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
}, { timestamps: true });

const itemRequestSchema = new mongoose.Schema({
  requesterName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: categories },
  details: { type: String, default: "" },
  neededFrom: { type: String, required: true },
  neededUntil: { type: String, required: true },
  budget: { type: Number, default: null, min: 1 },
  status: { type: String, enum: ["open", "fulfilled", "closed"], default: "open" },
  offers: [offerSchema],
}, { timestamps: true });

const Listing = mongoose.model("Listing", listingSchema);
const RentalRequest = mongoose.model("RentalRequest", rentalRequestSchema);
const ItemRequest = mongoose.model("ItemRequest", itemRequestSchema);

function serialize(document) {
  const value = document.toObject();
  return { ...value, id: value._id.toString() };
}

function serializeRental(document) {
  const value = serialize(document);
  return { ...value, listingId: value.listingId.toString() };
}

function serializeItemRequest(document) {
  const value = serialize(document);
  return {
    ...value,
    offers: value.offers.map((offer) => ({ ...offer, id: offer._id.toString() })),
  };
}

const starterListings = [
  { title: "Scientific Calculator", category: "Electronics", price: 40, location: "Library entrance", description: "Great for engineering and maths classes." },
  { title: "Engineering Mathematics Textbook", category: "Books", price: 25, location: "Main block", description: "Available for the whole semester." },
  { title: "Badminton Racket", category: "Sports Equipment", price: 30, location: "Sports centre", description: "Good condition. Strings recently replaced." },
];

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "CampusRent API is running" });
});

app.get("/api/health", (req, res) => {
  res.json({
    message: "Campus rental API is running",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/api/listings", async (req, res) => {
  try {
    const items = await Listing.find().sort({ createdAt: -1 });
    res.json(items.map(serialize));
  } catch {
    res.status(500).json({ error: "Could not load listings." });
  }
});

app.post("/api/listings", async (req, res) => {
  try {
    const { title, category, description, price, location } = req.body;
    const amount = Number(price);
    if (!title?.trim() || !categories.includes(category) || !location?.trim() || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: "Enter an item name, category, valid price, and pickup location." });
    }
    const item = await Listing.create({ title: title.trim(), category, description: description || "", price: amount, location: location.trim() });
    res.status(201).json(serialize(item));
  } catch {
    res.status(500).json({ error: "Could not save the listing." });
  }
});

app.get("/api/requests", async (req, res) => {
  try {
    const requests = await RentalRequest.find().sort({ createdAt: -1 });
    res.json(requests.map(serializeRental));
  } catch {
    res.status(500).json({ error: "Could not load rental requests." });
  }
});

app.post("/api/listings/:id/requests", async (req, res) => {
  try {
    const item = await Listing.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found." });

    const { renterName, email, startDate, endDate } = req.body;
    const start = Date.parse(startDate);
    const end = Date.parse(endDate);
    if (!renterName?.trim() || !email?.trim() || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      return res.status(400).json({ error: "Enter your name, email, and a valid rental date range." });
    }

    const days = Math.ceil((end - start) / 86400000);
    const rentalPrice = days * item.price;
    const platformFee = Math.round(rentalPrice * 0.04);
    const request = await RentalRequest.create({
      listingId: item._id,
      itemTitle: item.title,
      renterName: renterName.trim(),
      email: email.trim(),
      startDate,
      endDate,
      days,
      rentalPrice,
      platformFee,
      total: rentalPrice + platformFee,
    });
    res.status(201).json(serializeRental(request));
  } catch {
    res.status(500).json({ error: "Could not save the rental request." });
  }
});

app.patch("/api/requests/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "declined"].includes(status)) return res.status(400).json({ error: "Invalid request status." });
    const request = await RentalRequest.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!request) return res.status(404).json({ error: "Rental request not found." });
    res.json(serializeRental(request));
  } catch {
    res.status(500).json({ error: "Could not update the rental request." });
  }
});

app.get("/api/item-requests", async (req, res) => {
  try {
    const requests = await ItemRequest.find().sort({ createdAt: -1 });
    res.json(requests.map(serializeItemRequest));
  } catch {
    res.status(500).json({ error: "Could not load item requests." });
  }
});

app.post("/api/item-requests", async (req, res) => {
  try {
    const { requesterName, email, title, category, details, neededFrom, neededUntil, budget } = req.body;
    const start = Date.parse(neededFrom);
    const end = Date.parse(neededUntil);
    const amount = budget === "" || budget == null ? null : Number(budget);

    if (!requesterName?.trim() || !email?.trim() || !title?.trim() || !categories.includes(category) || !Number.isFinite(start) || !Number.isFinite(end) || end < start || (amount !== null && (!Number.isFinite(amount) || amount <= 0))) {
      return res.status(400).json({ error: "Fill in your details, item, category, and valid dates." });
    }

    const request = await ItemRequest.create({
      requesterName: requesterName.trim(),
      email: email.trim(),
      title: title.trim(),
      category,
      details: details || "",
      neededFrom,
      neededUntil,
      budget: amount,
    });
    res.status(201).json(serializeItemRequest(request));
  } catch {
    res.status(500).json({ error: "Could not save the item request." });
  }
});

app.post("/api/item-requests/:id/offers", async (req, res) => {
  try {
    const request = await ItemRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ error: "Item request not found." });
    if (request.status !== "open") return res.status(400).json({ error: "This item request is no longer open." });

    const { ownerName, email, message, price } = req.body;
    const amount = Number(price);
    if (!ownerName?.trim() || !email?.trim() || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: "Enter your name, email, and a valid offer price per day." });
    }

    request.offers.push({ ownerName: ownerName.trim(), email: email.trim(), message: message || "", price: amount });
    await request.save();
    const result = serializeItemRequest(request);
    res.status(201).json({ offer: result.offers[result.offers.length - 1], itemRequest: result });
  } catch {
    res.status(500).json({ error: "Could not save the offer." });
  }
});

app.patch("/api/offers/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "declined"].includes(status)) return res.status(400).json({ error: "Invalid offer status." });

    const request = await ItemRequest.findOne({ "offers._id": req.params.id });
    if (!request) return res.status(404).json({ error: "Offer not found." });
    if (request.status !== "open") return res.status(400).json({ error: "This item request is no longer open." });

    const offer = request.offers.id(req.params.id);
    offer.status = status;

    if (status === "accepted") {
      request.status = "fulfilled";
      request.offers.forEach((other) => {
        if (other.id !== offer.id && other.status === "pending") other.status = "declined";
      });
    }

    await request.save();
    const result = serializeItemRequest(request);
    res.json({ offer: result.offers.find((item) => item.id === offer.id), itemRequest: result });
  } catch {
    res.status(500).json({ error: "Could not update the offer." });
  }
});

async function startServer() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI. Add your Atlas connection string to server/.env.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  if ((await Listing.countDocuments()) === 0) {
    await Listing.insertMany(starterListings);
    console.log("Added starter listings.");
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log("Server running at http://localhost:" + port));
}

startServer().catch((error) => {
  console.error("Could not start the server:", error.message);
  process.exit(1);
});

