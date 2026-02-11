let balance;

onmessage = function (e) {
    if (e.data instanceof SharedArrayBuffer) {
        balance = new Int32Array(e.data);
        return;
    }

    const { type, amount, lock } = e.data;

    if (lock) {
        // With Atomics — safe
        if (type === "deposit") Atomics.add(balance, 0, amount);
        else Atomics.sub(balance, 0, amount);
    } else {
        // Without lock — intentional race condition for demo
        const tmp = balance[0] + (type === "deposit" ? amount : -amount);
        balance[0] = tmp;
    }

    postMessage("update");
};
