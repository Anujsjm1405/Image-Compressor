# Image Compressor Application

A full-stack web application designed for image compression. It features a modern Glassmorphism frontend, a Node.js backend handling uploads, and a highly-optimized C++ custom compression engine using OpenCV.

## Features
- **Frontend**: Beautiful "Glassmorphism" styled UI for uploading images, intuitive drag-and-drop support, and a quality adjustment slider. Previews original vs compressed sizes in real-time.
- **Backend (Node.js)**: Accepts `multipart/form-data` image uploads using Express and Multer, and securely integrates with the C++ compression binary.
- **Core Engine (C++)**: An OpenCV-powered compression engine written in C++ running discrete cosine transforms (DCT) and quantization for high-performance localized compression output.

## Prerequisites
To run this project, make sure you have the following installed:
- [Node.js](https://nodejs.org/en/)
- [g++ (GCC)](https://gcc.gnu.org/)
- **OpenCV 4 Core Development Libraries**:
  - `sudo apt-get update && sudo apt-get install -y libopencv-dev`

## Setup & Installation

### 1. Compile the C++ Engine
Navigate to the `cpp/` directory and compile the C++ source file, explicitly linking the necessary OpenCV components.
```bash
cd cpp/
g++ compress.cpp -o compress_engine -I/usr/include/opencv4 -lopencv_core -lopencv_imgcodecs -lopencv_imgproc
cd ..
```

### 2. Install Node.js Backend Dependencies
Navigate back to the project root and install the Node.js libraries.
```bash
npm install
```

## Running the Application
Start the Node.js Express server:
```bash
npm start
```
By default, the web application runs at [http://localhost:3000](http://localhost:3000). 
Open this URL in your browser, adjust the compression level, and upload an image to see it in action!
