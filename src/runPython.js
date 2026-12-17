let worker = null;
let ready = null;

// Create the Python worker only once, and keep it alive
function start() {
  if (!worker) {
    worker = new Worker("/pyWorker.js");
    ready = new Promise((resolve) => {
      worker.addEventListener("message", (e) => {
        if (e.data.type === "ready") resolve();
      });
    });
  }
}

// Call this early so Python loads while the user is typing
export function warmUpPython() {
  start();
}

export async function runPython(code, timeout = 3000) {
  start();
  await ready; // loading time does not count toward the timeout
  const w = worker;

  return new Promise((resolve) => {
    // The page holds the stopwatch, same idea as the JS worker
    const timer = setTimeout(() => {
      w.terminate();
      worker = null; // a fresh worker is created on the next run
      ready = null;
      resolve({ out: "", error: "Timed out after " + timeout / 1000 + " seconds" });
    }, timeout);

    w.onmessage = (e) => {
      if (e.data.type === "result") {
        clearTimeout(timer);
        resolve(e.data);
      }
    };
    w.postMessage(code);
  });
}