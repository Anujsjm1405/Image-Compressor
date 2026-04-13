const uploadBox = document.getElementById('upload-box');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const fileNameDisplay = document.getElementById('file-name');
const qualitySlider = document.getElementById('quality');
const qualityVal = document.getElementById('quality-val');
const compressBtn = document.getElementById('compress-btn');
const spinner = document.getElementById('spinner');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');

// Preview Elements
const previewArea = document.getElementById('preview-area');
const originalImg = document.getElementById('original-img');
const compressedImg = document.getElementById('compressed-img');
const origSizeTxt = document.getElementById('orig-size');
const compSizeTxt = document.getElementById('comp-size');
const percentSavedTxt = document.getElementById('percent-saved');
const downloadBtn = document.getElementById('download-btn');

let selectedFile = null;

// Event Listeners for Drag and Drop
uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('dragover');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        handleFileSelect(e.dataTransfer.files[0]);
    }
});

// Click to Browse
browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});
uploadBox.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', function() {
    if (this.files.length) {
        handleFileSelect(this.files[0]);
    }
});

function handleFileSelect(file) {
    if (!file.type.match('image.*')) {
        alert("Please upload a valid image file (JPEG, PNG).");
        return;
    }
    
    selectedFile = file;
    fileNameDisplay.textContent = file.name;
    compressBtn.disabled = false;
    
    // Preview Original
    const reader = new FileReader();
    reader.onload = (e) => {
        originalImg.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Slider live text
qualitySlider.addEventListener('input', (e) => {
    qualityVal.textContent = e.target.value + '%';
});

// Compress Button Logic
compressBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    // UI Updates to processing state
    compressBtn.disabled = true;
    compressBtn.querySelector('span').style.display = 'none';
    spinner.style.display = 'block';
    
    progressContainer.style.opacity = '1';
    progressBar.style.width = '30%';

    previewArea.classList.remove('fade-in');
    previewArea.classList.add('fade-hidden');

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('quality', qualitySlider.value);

    // Make API Call
    try {
        progressBar.style.width = '60%';
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Server returned ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        progressBar.style.width = '100%';

        if (data.error) {
            throw new Error(data.error);
        }

        // Show Previews
        compressedImg.src = data.base64Image;
        origSizeTxt.textContent = `${data.originalSize} KB`;
        compSizeTxt.textContent = `${data.compressedSize} KB`;

        let saved = ((data.originalSize - data.compressedSize) / data.originalSize * 100).toFixed(1);
        if (saved > 0) {
            percentSavedTxt.textContent = `${saved}%`;
            percentSavedTxt.parentElement.classList.add('highlighted');
            percentSavedTxt.style.color = 'var(--success)';
        } else {
            percentSavedTxt.textContent = `0% (Larger)`;
            percentSavedTxt.parentElement.classList.remove('highlighted');
            percentSavedTxt.style.color = '#ff4d4f';
        }
        
        downloadBtn.href = data.downloadUrl;
        
        setTimeout(() => {
            previewArea.classList.remove('fade-hidden');
            previewArea.classList.add('fade-in');
            progressContainer.style.opacity = '0';
        }, 500);

    } catch (err) {
        console.error(err);
        alert('Compression failed: ' + err.message);
        progressContainer.style.opacity = '0';
    } finally {
        setTimeout(() => {
            progressBar.style.width = '0%';
            
            // Reset Button State
            compressBtn.disabled = false;
            compressBtn.querySelector('span').style.display = 'block';
            spinner.style.display = 'none';
        }, 500);
    }
});
