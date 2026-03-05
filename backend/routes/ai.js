// backend/routes/ai.js
router.post('/try-on', async (req, res) => {
  const { personImage, garmentImage } = req.body;

  try {
    const output = await replicate.run(
      "cuu98/idm-vton:c871bb9390234a9b407a5f22e70337c767e7c8f2587563d76e3e56a73c73792a",
      {
        input: {
          crop: false, // Keeps the full Mahesh Babu photo frame
          seed: 42,
          steps: 30,
          category: "upper_body",
          human_img: personImage,   // THE PERSON
          garm_img: garmentImage,    // THE CLOTHES
          garment_des: "a stylish outfit"
        }
      }
    );

    // LOG THIS TO YOUR TERMINAL TO SEE THE URL
    console.log("AI RESULT URL:", output[0]);

    if (output && output[0]) {
      res.json({ success: true, generatedImage: output[0] });
    } else {
      res.json({ success: false, message: "AI returned empty result" });
    }
  } catch (error) {
    console.error("REPLICATE ERROR:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});