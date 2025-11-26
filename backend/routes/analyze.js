const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const { GoogleGenAI } = require('@google/genai'); 
const Report = require('../models/reportModel'); 

const upload = multer({ dest: 'uploads/' });

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

router.post('/analyze', upload.single('codeFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileContent = fs.readFileSync(req.file.path, 'utf-8');

        const finalPrompt = `
            You are a Senior Code Reviewer. Analyze the following code:
            ${fileContent}

            Provide a detailed report in Markdown format with:
            1. 🧐 **Summary**: Brief explanation of what the code does.
            2. 🐛 **Bug Report**: Critical issues or logical errors.
            3. ⚡ **Performance**: Time/Space complexity analysis.
            4. 🛡️ **Security**: Vulnerabilities.
            
            IMPORTANT: On the very last line of your response, output ONLY the score (0-10) in this exact format:
            SCORE: 8/10
        `;

        const result = await genAI.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{
                role: 'user',
                parts: [{ text: finalPrompt }]
            }],
            generationConfig: {
                temperature: 0.7, 
                maxOutputTokens: 8000, 
            }
        });

        const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Error: No response generated.";
        
        const scoreMatch = responseText.match(/SCORE:\s*(\d+)\/10/);
        const score = scoreMatch ? parseInt(scoreMatch[1]) : 0;

        const newReport = new Report({
            filename: req.file.originalname,
            codeContent: fileContent,
            aiResponse: responseText,
            score: score
        });
        await newReport.save();

        fs.unlinkSync(req.file.path);
        res.json(newReport);

    } catch (error) {
        console.error("❌ Analysis Error:", error.message);
        res.status(500).json({ error: 'Failed to analyze code', details: error.message });
    }
});


router.get('/history', async (req, res) => {
    try {
        const reports = await Report.find().sort({ createdAt: -1 }).limit(10);
        res.json(reports);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

module.exports = router;