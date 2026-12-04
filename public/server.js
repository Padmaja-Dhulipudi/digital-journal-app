
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(error => console.log("MongoDB Error:", error));

const entrySchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    }
}, { timestamps: true });

const Entry = mongoose.model("Entry", entrySchema);

// Get all journal entries
app.get("/api/entries", async (req, res) => {
    try {
        const entries = await Entry.find().sort({ createdAt: -1 });
        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch entries" });
    }
});

// Add a journal entry
app.post("/api/entries", async (req, res) => {
    try {
        const { title, content } = req.body;

        const entry = await Entry.create({ title, content });

        res.status(201).json(entry);
    } catch (error) {
        res.status(400).json({ message: "Failed to create entry" });
    }
});

// Update a journal entry
app.put("/api/entries/:id", async (req, res) => {
    try {
        const entry = await Entry.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!entry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.json(entry);
    } catch (error) {
        res.status(400).json({ message: "Failed to update entry" });
    }
});

// Delete a journal entry
app.delete("/api/entries/:id", async (req, res) => {
    try {
        const entry = await Entry.findByIdAndDelete(req.params.id);

        if (!entry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.json({ message: "Entry deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: "Failed to delete entry" });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
