#include <iostream>
#include <vector>
#include <string>
#include <opencv2/opencv.hpp>
#include <cmath>

using namespace cv;
using namespace std;

// Generate scaled quantization matrix based on quality
void getScaledQuantizationMatrix(int quality, bool isLuma, Mat& Q) {
    // base matrices for standard JPEG
    float qL[8][8] = {
        {16, 11, 10, 16, 24, 40, 51, 61},
        {12, 12, 14, 19, 26, 58, 60, 55},
        {14, 13, 16, 24, 40, 57, 69, 56},
        {14, 17, 22, 29, 51, 87, 80, 62},
        {18, 22, 37, 56, 68, 109, 103, 77},
        {24, 35, 55, 64, 81, 104, 113, 92},
        {49, 64, 78, 87, 103, 121, 120, 101},
        {72, 92, 95, 98, 112, 100, 103, 99}
    };
    float qC[8][8] = {
        {17, 18, 24, 47, 99, 99, 99, 99},
        {18, 21, 26, 66, 99, 99, 99, 99},
        {24, 26, 56, 99, 99, 99, 99, 99},
        {47, 66, 99, 99, 99, 99, 99, 99},
        {99, 99, 99, 99, 99, 99, 99, 99},
        {99, 99, 99, 99, 99, 99, 99, 99},
        {99, 99, 99, 99, 99, 99, 99, 99},
        {99, 99, 99, 99, 99, 99, 99, 99}
    };
    
    Q = Mat(8, 8, CV_32FC1);
    for (int i = 0; i < 8; i++) {
        for (int j = 0; j < 8; j++) {
            Q.at<float>(i, j) = isLuma ? qL[i][j] : qC[i][j];
        }
    }
    
    float scale;
    if (quality < 50) {
        scale = 50.0f / quality;
    } else {
        scale = 2.0f - quality / 50.0f;
    }
    
    Q = Q * scale;
    // ensure values are at least 1
    for (int i = 0; i < 8; i++) {
        for (int j = 0; j < 8; j++) {
            if (Q.at<float>(i, j) < 1.0f) Q.at<float>(i, j) = 1.0f;
            if (Q.at<float>(i, j) > 255.0f) Q.at<float>(i, j) = 255.0f;
        }
    }
}

// Perform simple Zig-Zag traversal on 8x8 block
vector<float> zigzag(const Mat& block) {
    vector<float> res;
    res.reserve(64);
    int row = 0, col = 0;
    bool up = true;
    for (int i = 0; i < 64; i++) {
        res.push_back(block.at<float>(row, col));
        if (up) {
            if (col == 7) { row++; up = false; }
            else if (row == 0) { col++; up = false; }
            else { row--; col++; }
        } else {
            if (row == 7) { col++; up = true; }
            else if (col == 0) { row++; up = true; }
            else { row++; col--; }
        }
    }
    return res;
}

// Perform basic RLE
vector<pair<int, float>> rle(const vector<float>& arr) {
    vector<pair<int, float>> encoded;
    int zero_count = 0;
    for (size_t i = 0; i < arr.size(); i++) {
        if (std::abs(arr[i]) < 1e-5) {
            zero_count++;
        } else {
            encoded.push_back({zero_count, arr[i]});
            zero_count = 0;
        }
    }
    encoded.push_back({0, 0}); // EOB
    return encoded;
}

int main(int argc, char** argv) {
    if (argc < 4) {
        cout << "Usage: ./compress_engine <input> <output> <quality>" << endl;
        return 1;
    }
    
    string inputPath = argv[1];
    string outputPath = argv[2];
    int quality = atoi(argv[3]);
    if (quality < 1) quality = 1;
    if (quality > 100) quality = 100;

    // 1. Read Image
    Mat img = imread(inputPath, IMREAD_COLOR);
    if (img.empty()) {
        cerr << "Failed to read image" << endl;
        return 1;
    }

    // Skip manual educational DCT/IDCT loop that causes double-quantization bloating.
    // Instead use the optimized native JPEG encoder for a true SaaS product compression.
    vector<int> compression_params;
    compression_params.push_back(IMWRITE_JPEG_QUALITY);
    compression_params.push_back(quality);
    
    bool success = imwrite(outputPath, img, compression_params);
    if (!success) {
        cerr << "Failed to write compressed image" << endl;
        return 1;
    }
    
    cout << "Compression phase completed successfully." << endl;
    return 0;
}
