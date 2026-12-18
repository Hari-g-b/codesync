import { useRef, useState } from "react";
import * as Y from "yjs";
import { WebrtcProvider } from "y-webrtc";
import { MonacoBinding } from "y-monaco";
import Editor from "@monaco-editor/react";
import { runJS } from "./runJS";
import { runPython, warmUpPython } from "./runPython";
import "./App.css";

const STARTER = {
  javascript: 'console.log("Hello, CodeSync!");',
  python: 'print("Hello, CodeSync!")',
};

// The room is the text after # in the link. Create one if missing.
function getRoomId() {
  if (!window.location.hash) {
    window.location.hash = Math.random().toString(36).slice(2, 8);
  }
  return window.location.hash.slice(1);
}
const ROOM_ID = getRoomId();

function App() {
  const editorRef = useRef(null);
  const syncRef = useRef(null);
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("Output will appear here.");
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleMount(editor) {
    editorRef.current = editor;

    // If a previous connection exists, close it first
    if (syncRef.current) syncRef.current.destroy();

    const ydoc = new Y.Doc();
    const provider = new WebrtcProvider("codesync-" + ROOM_ID, ydoc);
    const yText = ydoc.getText("code");

    new MonacoBinding(yText, editor.getModel(), new Set([editor]), provider.awareness);

    provider.awareness.setLocalStateField("user", {
      name: "User " + Math.floor(Math.random() * 100),
    });

    syncRef.current = provider;
  }

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLanguageChange(e) {
    const lang = e.target.value;
    setLanguage(lang);
    editorRef.current.setValue(STARTER[lang]);
    if (lang === "python") warmUpPython();
  }

  async function handleRun() {
    const code = editorRef.current.getValue();
    setRunning(true);

    if (language === "javascript") {
      setOutput("Running...");
      const result = await runJS(code);
      let text = result.logs.join("\n");
      if (result.error) text += "\nError: " + result.error;
      setOutput(text || "(no output)");
    } else {
      setOutput("Loading Python (first time takes a few seconds)...");
      const result = await runPython(code);
      let text = result.out || "";
      if (result.error) text += "\nError: " + result.error;
      setOutput(text || "(no output)");
    }

    setRunning(false);
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>CodeSync</h1>
        <div className="controls">
          <button onClick={handleCopy}>
            {copied ? "Copied!" : "Copy invite link"}
          </button>
          <select value={language} onChange={handleLanguageChange}>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>
          <button onClick={handleRun} disabled={running}>
            {running ? "Running..." : "Run"}
          </button>
        </div>
      </header>

      <Editor
        height="60vh"
        language={language}
        defaultValue={STARTER.javascript}
        theme="vs-dark"
        onMount={handleMount}
      />

      <pre className="output">{output}</pre>
    </div>
  );
}

export default App;