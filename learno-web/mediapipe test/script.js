import {
    FaceLandmarker,
    PoseLandmarker,
    ObjectDetector,
    FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/vision_bundle.mjs";

const video = document.getElementById("webcam");
const canvasElement = document.getElementById("output_canvas");
const canvasCtx = canvasElement.getContext("2d");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const loadingEl = document.getElementById("loading");
const statusOverlay = document.getElementById("status-overlay");

// Stats Elements
const totalTimeEl = document.getElementById("total-time");
const focusStateEl = document.getElementById("focus-state");
const focusScoreEl = document.getElementById("focus-score");

// Modal Elements
const resultsModal = document.getElementById("results-modal");
const modalTotalTime = document.getElementById("modal-total-time");
const modalFocusedTime = document.getElementById("modal-focused-time");
const modalScore = document.getElementById("modal-score");
const modalFeedback = document.getElementById("modal-feedback");
const closeModalBtn = document.getElementById("close-modal-btn");

let faceLandmarker;
let poseLandmarker;
let objectDetector;
let runningMode = "VIDEO";
let webcamRunning = false;
let lastVideoTime = -1;

// Session Tracking Variables
let sessionStartTime = 0;
let totalFocusedTimeMs = 0;
let lastFocusCheckTime = 0;
let isCurrentlyFocused = false;
let animationFrameId = null;
let statsIntervalId = null;
let lastNosePos = null;
let movementSpeed = 0;
let lastBodyPos = null;
let bodyMovementSpeed = 0;
let lastLeftWrist = null;
let lastRightWrist = null;
let leftWristSpeed = 0;
let rightWristSpeed = 0;

// Initialize Models
async function initializeModels() {
    loadingEl.classList.remove("hidden");
    statusOverlay.innerText = "Loading AI Models...";
    
    const filesetResolver = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
    );

    faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
        },
        outputFaceBlendshapes: true,
        runningMode,
        numFaces: 1
    });

    poseLandmarker = await PoseLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
            delegate: "GPU"
        },
        runningMode,
        numPoses: 1
    });

    objectDetector = await ObjectDetector.createFromOptions(filesetResolver, {
        baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite`,
            delegate: "GPU"
        },
        scoreThreshold: 0.5,
        runningMode
    });

    loadingEl.classList.add("hidden");
    statusOverlay.innerText = "Camera Off";
    startBtn.disabled = false;
}

initializeModels();

// Check if webcam is supported
const hasGetUserMedia = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

// Start Video Stream
async function enableCam() {
    if (!faceLandmarker || !poseLandmarker || !objectDetector) {
        console.warn("Wait! Models not loaded yet.");
        return;
    }

    if (!hasGetUserMedia()) {
        console.warn("getUserMedia() is not supported by your browser");
        return;
    }

    if (webcamRunning === true) return;
    
    webcamRunning = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;

    // Reset Tracker
    sessionStartTime = Date.now();
    totalFocusedTimeMs = 0;
    lastFocusCheckTime = Date.now();
    movementSpeed = 0;
    lastNosePos = null;
    bodyMovementSpeed = 0;
    lastBodyPos = null;
    leftWristSpeed = 0;
    rightWristSpeed = 0;
    lastLeftWrist = null;
    lastRightWrist = null;
    updateStatsUI();
    
    statsIntervalId = setInterval(updateStatsUI, 1000);

    const constraints = {
        video: true
    };

    statusOverlay.innerText = "Starting Camera...";
    
    try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        video.addEventListener("loadeddata", predictWebcam);
        statusOverlay.innerText = "Tracking...";
    } catch (err) {
        console.error("Error accessing webcam:", err);
        statusOverlay.innerText = "Camera Error";
        disableCam();
    }
}

// Stop Video Stream
function disableCam() {
    webcamRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    statusOverlay.innerText = "Camera Off";
    
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
        video.srcObject = null;
    }
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    if (statsIntervalId) {
        clearInterval(statsIntervalId);
    }
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    
    // Set final state
    focusStateEl.innerText = "Session Ended";
    focusStateEl.className = "stat-value state-unknown";

    // Show Analysis Modal
    const totalSessionMs = Date.now() - sessionStartTime;
    const percentage = totalSessionMs > 0 ? (totalFocusedTimeMs / totalSessionMs) * 100 : 0;
    
    modalTotalTime.innerText = formatTime(totalSessionMs);
    modalFocusedTime.innerText = formatTime(totalFocusedTimeMs);
    modalScore.innerText = `${percentage.toFixed(1)}%`;
    
    if (percentage >= 80) {
        modalFeedback.innerText = "Excellent focus! You're a concentration master. 🌟";
        modalFeedback.style.color = "var(--success-color)";
    } else if (percentage >= 50) {
        modalFeedback.innerText = "Good job! But there's room for improvement. 👍";
        modalFeedback.style.color = "var(--warning-color)";
    } else {
        modalFeedback.innerText = "You seemed quite distracted. Try to minimize interruptions next time! 🤔";
        modalFeedback.style.color = "var(--secondary-color)";
    }
    
    resultsModal.classList.remove("hidden");
}

startBtn.addEventListener("click", enableCam);
stopBtn.addEventListener("click", disableCam);

closeModalBtn.addEventListener("click", () => {
    resultsModal.classList.add("hidden");
});

// Calculate 2D distance between two points on the screen (ignore Z depth for accurate screen turning ratio)
function dist(p1, p2) {
    return Math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2);
}

// Head and Body Pose Estimation Logic
function analyzeConcentration(faceResults, poseResults, objectResults) {
    const now = Date.now();
    const dt = now - lastFocusCheckTime;
    lastFocusCheckTime = now;

    // Check for distracting objects (e.g. cell phone)
    let isUsingPhone = false;
    if (objectResults && objectResults.detections) {
        for (const detection of objectResults.detections) {
            for (const category of detection.categories) {
                if (category.categoryName === "cell phone") {
                    isUsingPhone = true;
                    break;
                }
            }
            if (isUsingPhone) break;
        }
    }

    if (!faceResults.faceLandmarks || faceResults.faceLandmarks.length === 0) {
        if (isUsingPhone) {
            setFocusState(false, "Using Phone");
            return;
        }
        // No face detected - likely distracted or away
        setFocusState(false, "No Face Detected");
        return;
    }

    const landmarks = faceResults.faceLandmarks[0];
    
    // Extrapolate simple Head Pose roughly using key landmarks
    const nose = landmarks[1];
    const leftEye = landmarks[33];
    const rightEye = landmarks[263];
    const topHead = landmarks[10];
    const bottomChin = landmarks[152];
    
    // Gaze approximation using distance ratio between eyes and nose
    const leftDist = dist(nose, leftEye);
    const rightDist = dist(nose, rightEye);
    const yawRatio = Math.abs(leftDist - rightDist) / Math.max(leftDist, rightDist);
    const topDist = dist(nose, topHead);
    const bottomDist = dist(nose, bottomChin);
    const pitchRatio = topDist / (topDist + bottomDist);
    
    // Very tight thresholds forcing the user to look only at the screen
    // 2D projection handles the scaling difference drastically when turning.
    const isYawFocused = yawRatio < 0.20; 
    const isPitchFocused = pitchRatio > 0.40 && pitchRatio < 0.55;

    // Movement tracking - check for excessive fidgeting
    if (lastNosePos) {
        const dx = nose.x - lastNosePos.x;
        const dy = nose.y - lastNosePos.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        // Exponential moving average to smooth the speed value
        movementSpeed = (movementSpeed * 0.8) + (distance * 0.2);
    }
    lastNosePos = { x: nose.x, y: nose.y };
    const isHeadMovingTooMuch = movementSpeed > 0.015;

    // Body movement tracking
    let isBodyMovingTooMuch = false;
    let isHandCoveringFace = false;
    let isHandMovingTooMuch = false;
    
    if (poseResults && poseResults.landmarks && poseResults.landmarks.length > 0) {
        const pose = poseResults.landmarks[0];
        
        // --- Shoulder Tracking ---
        const leftShoulder = pose[11];
        const rightShoulder = pose[12];
        
        if (leftShoulder && rightShoulder) {
            const bodyCenter = {
                x: (leftShoulder.x + rightShoulder.x) / 2,
                y: (leftShoulder.y + rightShoulder.y) / 2
            };

            if (lastBodyPos) {
                const bdx = bodyCenter.x - lastBodyPos.x;
                const bdy = bodyCenter.y - lastBodyPos.y;
                const bdist = Math.sqrt(bdx*bdx + bdy*bdy);
                bodyMovementSpeed = (bodyMovementSpeed * 0.8) + (bdist * 0.2);
            }
            lastBodyPos = bodyCenter;
            isBodyMovingTooMuch = bodyMovementSpeed > 0.015;
        }

        // --- Hand Movement Speed Tracking ---
        const leftWrist = pose[15];
        const rightWrist = pose[16];
        
        if (leftWrist && leftWrist.visibility > 0.5) {
            if (lastLeftWrist) {
                const dx = leftWrist.x - lastLeftWrist.x;
                const dy = leftWrist.y - lastLeftWrist.y;
                const distance = Math.sqrt(dx*dx + dy*dy);
                leftWristSpeed = (leftWristSpeed * 0.8) + (distance * 0.2);
            }
            lastLeftWrist = {x: leftWrist.x, y: leftWrist.y};
        }
        
        if (rightWrist && rightWrist.visibility > 0.5) {
            if (lastRightWrist) {
                const dx = rightWrist.x - lastRightWrist.x;
                const dy = rightWrist.y - lastRightWrist.y;
                const distance = Math.sqrt(dx*dx + dy*dy);
                rightWristSpeed = (rightWristSpeed * 0.8) + (distance * 0.2);
            }
            lastRightWrist = {x: rightWrist.x, y: rightWrist.y};
        }

        // Fidgeting threshold for hands
        if (leftWristSpeed > 0.03 || rightWristSpeed > 0.03) {
            isHandMovingTooMuch = true;
        }

        // --- Hands Raised Check (Playing with hands in frame) ---
        let isHandRaised = false;
        if (leftShoulder && rightShoulder) {
            // If wrists are higher than the chest area (smaller y = higher)
            const shoulderLevel = Math.max(leftShoulder.y, rightShoulder.y);
            const chestLevel = shoulderLevel + 0.15;

            if ((leftWrist && leftWrist.y < chestLevel && leftWrist.visibility > 0.5) || 
                (rightWrist && rightWrist.y < chestLevel && rightWrist.visibility > 0.5)) {
                isHandRaised = true;
            }
        }
        
        isHandCoveringFace = isHandRaised;
    }

    if (isUsingPhone) {
        setFocusState(false, "Using Phone");
    } else if (isHandCoveringFace) {
        setFocusState(false, "Playing with Hands");
    } else if (isHeadMovingTooMuch || isBodyMovingTooMuch || isHandMovingTooMuch) {
        setFocusState(false, "Excessive Movement (Fidgeting)");
    } else if (isYawFocused && isPitchFocused) {
        setFocusState(true, "Focused");
        totalFocusedTimeMs += dt;
    } else {
        setFocusState(false, "Distracted (Looking Away)");
    }
}

function setFocusState(isFocused, reason) {
    isCurrentlyFocused = isFocused;
    focusStateEl.innerText = reason;
    focusStateEl.className = isFocused ? "stat-value state-focused" : "stat-value state-distracted";
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function updateStatsUI() {
    if (!webcamRunning) return;
    
    const totalSessionMs = Date.now() - sessionStartTime;
    totalTimeEl.innerText = formatTime(totalSessionMs);
    
    const percentage = totalSessionMs > 0 ? (totalFocusedTimeMs / totalSessionMs) * 100 : 0;
    focusScoreEl.innerText = `${percentage.toFixed(1)}%`;
}

// Draw Landmarks nicely
function drawTracking(faceLandmarks, poseLandmarks) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    const drawOpts = {
        color: isCurrentlyFocused ? "rgba(16, 185, 129, 0.5)" : "rgba(245, 158, 11, 0.5)"
    };
    canvasCtx.fillStyle = drawOpts.color;

    // Draw Face Mesh
    if (faceLandmarks && faceLandmarks.length > 0) {
        const landmarks = faceLandmarks[0];
        for (let i = 0; i < landmarks.length; i+=5) { // draw subset for performance/look
            const pt = landmarks[i];
            canvasCtx.beginPath();
            canvasCtx.arc(pt.x * canvasElement.width, pt.y * canvasElement.height, 1, 0, 2 * Math.PI);
            canvasCtx.fill();
        }
    }

    // Draw upper body skeleton
    if (poseLandmarks && poseLandmarks.length > 0) {
        const pose = poseLandmarks[0];
        const jointsToDraw = [11, 12, 13, 14, 15, 16]; // Shoulders, elbows, wrists
        
        canvasCtx.fillStyle = isCurrentlyFocused ? "rgba(16, 185, 129, 0.8)" : "rgba(245, 158, 11, 0.8)";
        
        for (const index of jointsToDraw) {
            const pt = pose[index];
            if (pt) {
                canvasCtx.beginPath();
                canvasCtx.arc(pt.x * canvasElement.width, pt.y * canvasElement.height, 4, 0, 2 * Math.PI);
                canvasCtx.fill();
            }
        }
        
        // Connect shoulders
        if (pose[11] && pose[12]) {
            canvasCtx.beginPath();
            canvasCtx.moveTo(pose[11].x * canvasElement.width, pose[11].y * canvasElement.height);
            canvasCtx.lineTo(pose[12].x * canvasElement.width, pose[12].y * canvasElement.height);
            canvasCtx.strokeStyle = drawOpts.color;
            canvasCtx.lineWidth = 2;
            canvasCtx.stroke();
        }
    }

    canvasCtx.restore();
}

// Prediction Loop
async function predictWebcam() {
    if (!webcamRunning) return;

    // Set canvas size to video size
    canvasElement.width = video.videoWidth;
    canvasElement.height = video.videoHeight;

    let startTimeMs = performance.now();
    
    if (lastVideoTime !== video.currentTime) {
        lastVideoTime = video.currentTime;
        
        // Ensure all landmarkers are ready
        if (faceLandmarker && poseLandmarker && objectDetector) {
            const faceResults = faceLandmarker.detectForVideo(video, startTimeMs);
            const poseResults = poseLandmarker.detectForVideo(video, startTimeMs);
            const objectResults = objectDetector.detectForVideo(video, startTimeMs);
            
            analyzeConcentration(faceResults, poseResults, objectResults);
            drawTracking(faceResults.faceLandmarks, poseResults.landmarks);
        }
    }
    
    // Continue loop
    animationFrameId = window.requestAnimationFrame(predictWebcam);
}
