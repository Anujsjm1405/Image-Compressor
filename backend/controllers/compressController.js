const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

exports.compressImage = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded' });
    }

    const inputPath = req.file.path;
    const quality = parseInt(req.body.quality) || 50;
    const outputFilename = `compressed_${req.file.filename}.jpg`;
    const outputPath = path.join(__dirname, '../output/', outputFilename);

    try {
        // Use sharp for compression
        await sharp(inputPath)
            .jpeg({ quality: quality })
            .toFile(outputPath);

        const originalStats = fs.statSync(inputPath);
        const compressedStats = fs.statSync(outputPath);
        
        const originalSizeKB = (originalStats.size / 1024).toFixed(2);
        const compressedSizeKB = (compressedStats.size / 1024).toFixed(2);
        
        // Read output image as base64 for preview
        const base64Data = fs.readFileSync(outputPath, { encoding: 'base64' });
        const imageUri = `data:image/jpeg;base64,${base64Data}`;

        res.json({
            originalSize: originalSizeKB,
            compressedSize: compressedSizeKB,
            base64Image: imageUri,
            downloadUrl: `/output/${outputFilename}`
        });
        
        // Optionally clean up input file
        // fs.unlinkSync(inputPath);
    } catch (error) {
        console.error('Compression error:', error);
        res.status(500).json({ error: 'Compression failed', details: error.message });
    }
};
