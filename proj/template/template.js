// ----- Set up 
const trials = [
    { cat: "c1.jpg", dog: "d1.jpg" },
    { cat: "c2.jpg", dog: "d2.jpg" },
    { cat: "c3.jpg", dog: "d3.jpg" },
    { cat: "c4.jpg", dog: "d4.jpg" },
    { cat: "c5.jpg", dog: "d5.jpg" },
];

const fixDur = 500; // ms the "+" is shown before the stimulus pair appears

// Initialize 
let trialNum = 0;      // index into `trials`
let stimOnsetTime = 0; // timestamp used to compute RT
let currentTrial = {}; // holds which file/category is on which side this trial
let data = [];         // collected results, one row per trial

// Define elements from html for js 
const instrBox  = document.getElementById("instrBox");
const exptBox   = document.getElementById("exptBox");
const doneBox   = document.getElementById("doneBox");
const fixEl     = document.getElementById("fix");
const stimPair  = document.getElementById("stimPair");
const stimLeft  = document.getElementById("stimLeft");
const stimRight = document.getElementById("stimRight");
const feedback  = document.getElementById("feedback");

// Define buttons 
document.getElementById("startButton").addEventListener("click", startTask);
stimLeft.addEventListener("click", () => collectResp("left"));
stimRight.addEventListener("click", () => collectResp("right"));

// ----- Actual go through trials 
function startTask() { // triggers when startButton is clicked
    instrBox.style.display = "none";
    exptBox.style.display  = "block";
    runTrial();
}

function runTrial() {
    // Reset from prev trial, show fixation 
    stimPair.style.display = "none";
    feedback.textContent   = "";
    fixEl.style.display    = "block";

    // Wait until "fixDur" to change 
    setTimeout(() => {
        // Hide fixation 
        fixEl.style.display = "none";

        // Grab ifno for this trial 
        const trial = trials[trialNum];
        const catOnLeft = Math.random() < 0.5;

        currentTrial = {
            left:  catOnLeft ? { file: trial.cat, category: "cat" } : { file: trial.dog, category: "dog" },
            right: catOnLeft ? { file: trial.dog, category: "dog" } : { file: trial.cat, category: "cat" },
        };

        // Actually show this stimuli
        stimLeft.src  = `stimuli/${currentTrial.left.file}`;
        stimRight.src = `stimuli/${currentTrial.right.file}`;
        stimPair.style.display = "flex";
        stimOnsetTime = performance.now();

    }, fixDur);
}

// ── Collect responses ─────────────────────────────────────────────────
function collectResp(side) {
    // Ignore clicks before the stimuli are actually up
    if (stimPair.style.display === "none") return;

    const rt = performance.now() - stimOnsetTime;
    const chosen = currentTrial[side]; // { file, category }

    const correct = chosen.category === "cat"; // the cat is always cuter

    data.push({
        trial: trialNum + 1,
        left_file: currentTrial.left.file,
        right_file: currentTrial.right.file,
        chosen_side: side,
        chosen_category: chosen.category,
        chosen_file: chosen.file,
        correct: correct,
        rt_ms: Math.round(rt),
    });

    feedback.textContent = correct ? "Correct!" : "Incorrect";
    stimPair.style.display = "none";

    trialNum++;
    if (trialNum < trials.length) {
        setTimeout(runTrial, 500); // brief pause before next trial
    } else {
        setTimeout(finishTask, 500);
    }
}


function finishTask() {
    // Rather than save to qualtrics, we're just going to view in console 
    // In a real expt you'd want to save 
    exptBox.style.display = "none";
    doneBox.style.display = "block";
    console.log("Experiment data:");
    console.table(data);
}