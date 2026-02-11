let sharedBuffer;
let balance;
let worker1;
let worker2;
let running = false;

function init(startValue = 1000) {
    // If already initialized, reset first
    reset();

    sharedBuffer = new SharedArrayBuffer(4);
    balance = new Int32Array(sharedBuffer);
    balance[0] = startValue;

    document.getElementById("balance").textContent = balance[0];

    worker1 = new Worker("worker.js");
    worker2 = new Worker("worker.js");

    worker1.postMessage(sharedBuffer);
    worker2.postMessage(sharedBuffer);

    worker1.onmessage = onWorkerMessage;
    worker2.onmessage = onWorkerMessage;
}

function onWorkerMessage(msg) {
    // Keep UI responsive by reading the shared buffer when any worker reports update
    document.getElementById("balance").textContent = balance ? balance[0] : "—";
    document.getElementById("status").textContent = msg.data || "update";
}

function start(useAtomics) {
    if (running) return;
    const it = Number(document.getElementById("iterations").value) || 1000;
    const startValue = Number(document.getElementById("startValue").value) || 1000;

    init(startValue);
    running = true;
    setButtonsEnabled(false);

    // Send many messages; minimal payload
    for (let i = 0; i < it; i++) {
        worker1.postMessage({ type: "withdraw", amount: 1, lock: useAtomics });
        worker2.postMessage({ type: "deposit", amount: 1, lock: useAtomics });
    }

    // Re-enable after a short timeout to allow workers to process messages
    // (workers will still run; this keeps the demo simple)
    setTimeout(() => {
        running = false;
        setButtonsEnabled(true);
        // final read
        document.getElementById("balance").textContent = balance[0];
        document.getElementById("status").textContent = "done";
    }, 500);
}

function startNoLock() { start(false); }
function startWithLock() { start(true); }

function reset() {
    if (worker1) { worker1.terminate(); worker1 = null; }
    if (worker2) { worker2.terminate(); worker2 = null; }
    sharedBuffer = null;
    balance = null;
    running = false;
    document.getElementById("balance").textContent = "—";
    document.getElementById("status").textContent = "idle";
    setButtonsEnabled(true);
}

function setButtonsEnabled(enabled) {
    document.getElementById("btnNoLock").disabled = !enabled;
    document.getElementById("btnWithLock").disabled = !enabled;
    document.getElementById("btnReset").disabled = !enabled && running;
}

// Wire UI
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btnNoLock").addEventListener("click", startNoLock);
    document.getElementById("btnWithLock").addEventListener("click", startWithLock);
    document.getElementById("btnReset").addEventListener("click", () => {
        reset();
        // reset startValue display
        document.getElementById("startValue").value = 1000;
    });

    // initial UI state
    setButtonsEnabled(true);
    document.getElementById("balance").textContent = "—";
});
