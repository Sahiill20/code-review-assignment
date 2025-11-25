const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
// CORRECT IMPORT (From your working project)
const { GoogleGenAI } = require('@google/genai'); 
const Report = require('../models/reportModel'); 

// 1. Configure Multer
const upload = multer({ dest: 'uploads/' });

// 2. Configure Gemini (New SDK Syntax)
const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

router.post('/analyze', upload.single('codeFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // A. Read the file
        const fileContent = fs.readFileSync(req.file.path, 'utf-8');

        // B. The "Magic" Prompt
        // We put the prompt logic here instead of systemInstruction for simplicity in file reviews,
        // but you can separate it if you prefer.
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

        // C. Call Gemini (Using the syntax from your Healbot project)
        const result = await genAI.models.generateContent({
            model: "gemini-2.5-flash", // Using the Thinking model you wanted
            contents: [{
                role: 'user',
                parts: [{ text: finalPrompt }]
            }],
            generationConfig: {
                temperature: 0.7, 
                maxOutputTokens: 8000, 
            }
        });

        // D. Extract Response (Using the path from your project)
        const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Error: No response generated.";
        
        // E. Extract Score & Save
        const scoreMatch = responseText.match(/SCORE:\s*(\d+)\/10/);
        const score = scoreMatch ? parseInt(scoreMatch[1]) : 0;

        const newReport = new Report({
            filename: req.file.originalname,
            codeContent: fileContent,
            aiResponse: responseText,
            score: score
        });
        await newReport.save();

        // F. Cleanup
        fs.unlinkSync(req.file.path);
        res.json(newReport);

    } catch (error) {
        console.error("❌ Analysis Error:", error.message);
        res.status(500).json({ error: 'Failed to analyze code', details: error.message });
    }
});

// --- HISTORY ROUTE (Unchanged) ---
router.get('/history', async (req, res) => {
    try {
        const reports = await Report.find().sort({ createdAt: -1 }).limit(10);
        res.json(reports);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

module.exports = router;