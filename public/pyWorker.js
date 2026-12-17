// Loads Python (Pyodide) once, then runs code sent to it
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");

let pyodide;

// Start loading Python right away, then tell the page when it's ready
const ready = loadPyodide().then((p) => {
  pyodide = p;
  postMessage({ type: "ready" });
});

onmessage = async (e) => {
  await ready;
  let out = "";
  pyodide.setStdout({ batched: (s) => (out += s + "\n") });
  pyodide.setStderr({ batched: (s) => (out += s + "\n") });
  try {
    await pyodide.runPythonAsync(e.data);
    postMessage({ type: "result", out });
  } catch (err) {
    postMessage({ type: "result", out, error: err.message });
  }
};