import express from "express";
import Material from "../models/Material.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/* -------------------------------
   CREATE MATERIAL (LOGGED-IN USER)
-------------------------------- */
router.post("/", protect, async (req, res) => {
  try {
    const material = await Material.create({
      seller: req.user._id,
      name: req.body.name,
      type: req.body.type,
      description: req.body.description,
      quantity: req.body.quantity,
      unit: req.body.unit,
      basePrice: req.body.basePrice,
      location: req.body.location,
      estimatedCo2Savings: req.body.estimatedCo2Savings || 0,
      status: "active",
    });

    res.status(201).json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* -------------------------------
   UPDATE MATERIAL (OWNER ONLY)
-------------------------------- */
router.put("/:id", protect, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    // ❌ only owner can edit
    if (material.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    material.name = req.body.name;
    material.type = req.body.type;
    material.description = req.body.description;
    material.quantity = req.body.quantity;
    material.unit = req.body.unit;
    material.basePrice = req.body.basePrice;
    material.location = req.body.location;
    material.estimatedCo2Savings = req.body.estimatedCo2Savings || 0;

    // Auto status update
    material.status = material.quantity > 0 ? "active" : "sold";

    await material.save();
    res.json(material);
  } catch (err) {
    res.status(500).json({ message: "Update failed" });
  }
});

/* -------------------------------
   DELETE MATERIAL (OWNER ONLY)
-------------------------------- */
router.delete("/:id", protect, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    // ❌ only owner can delete
    if (material.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await material.deleteOne();
    res.json({ message: "Material deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

/* -------------------------------
   GET MARKETPLACE MATERIALS
   (PUBLIC – FOR BUYERS)
-------------------------------- */
router.get("/", async (req, res) => {
  try {
    const materials = await Material.find({ status: "active" })
      .populate("seller", "name email");

    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* -------------------------------
   GET MY MATERIALS (SELLER)
-------------------------------- */
router.get("/my", protect, async (req, res) => {
  const materials = await Material.find({ seller: req.user._id });
  res.json(materials);
});

/* -------------------------------
   GET SINGLE MATERIAL
-------------------------------- */
router.get("/:id", async (req, res) => {
  const material = await Material.findById(req.params.id)
    .populate("seller", "name email");

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  res.json(material);
});

export default router;
