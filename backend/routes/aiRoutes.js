const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

/**
 * @route   POST /api/ai/try-on
 * @desc    StylAI Engine with Category & Size Fixes
 */
router.post('/try-on', async (req, res) => {
    console.log("⚡ StylAI Engine: Received request...");

    try {
        // 1. Extract category from request (defaults to upper_body)
        const { personImage, garmentImage, category = "upper_body" } = req.body;

        if (!personImage || !garmentImage) {
            return res.status(400).json({ error: "Missing required images." });
        }

        // 2. Import Gradio Client
        const { Client, handle_file } = await import("@gradio/client");

        // 3. Connect to AI Space
        const app = await Client.connect("yisol/IDM-VTON", {
            token: process.env.HF_TOKEN 
        });

        // 4. Convert images to Blobs
        const personRes = await fetch(personImage);
        const personBlob = await personRes.blob();
        const garmentRes = await fetch(garmentImage);
        const garmentBlob = await garmentRes.blob();

        // 5. RUN PREDICTION (Note the variable name: 'prediction')
      // ... (imports and connection code stay the same)

        // 5. RUN PREDICTION
       // backend/routes/aiRoutes.js

const result = await app.predict("/tryon", {
    dict: { 
        "background": handle_file(personBlob), 
        "layers": [], 
        "composite": null 
    },
    garm_img: handle_file(garmentBlob),
    garment_des: "high quality clothing",
    is_checked: true,
    is_checked_crop: false, // Ensures the shirt area isn't cropped/altered
    denoise_steps: 30,
    seed: 42,
    category: category // This MUST be 'lower_body' to protect the shirt
});
        // 6. Return the URL (Using 'prediction' variable defined above)
        const generatedUrl = prediction.data[0].url;

        console.log("✅ Success! Image generated.");
        res.json({ success: true, generatedImage: generatedUrl });

    } catch (error) {
        console.error("💥 AI Route Error:", error.message);
        res.status(500).json({ success: false, error: "AI Engine error. Check terminal logs." });
    }
});

module.exports = router;