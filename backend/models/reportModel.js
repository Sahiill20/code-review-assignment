const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },
    codeContent: {
        type: String,
        required: true
    },
    aiResponse: {
        type: String, 
        required: true
    },
    score: {
        type: Number,
        default: 0
    },
    tags: [String], 
    
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Report', ReportSchema);