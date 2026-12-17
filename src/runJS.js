export function runJS(code, timeout = 3000) {
  return new Promise((resolve) => {
    // This text is the code that runs inside the worker
    const workerSource = `
      const logs = [];
      console.log = (...args) => logs.push(args.join(" "));
      try {
        new Function(${JSON.stringify(code)})();
        postMessage({ logs });
      } catch (e) {
        postMessage({ logs, error: e.message });
      }
    `;

    const blob = new Blob([workerSource], { type: "text/javascript" });
    const worker = new Worker(URL.createObjectURL(blob));

    // The page holds the stopwatch: kill the worker if it takes too long
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ logs: [], error: "Timed out after " + timeout / 1000 + " seconds" });
    }, timeout);

    // If the worker finishes in time, send back its result
    worker.onmessage = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data);
    };
  });
}