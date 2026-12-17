import { useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { runJS } from "./runJS";
import { runPython, warmUpPython } from "./runPython";
import "./App.css";

const STARTER = {
  javascript: 'console.log("Hello, CodeSync!");',
  python: 'print("Hello, CodeSync!")',
};

function App() {
  const editorRef = useRef(null);
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("Output will appear here.");
  const [running, setRunning] = useState(false);

  function handleMount(editor) {
    editorRef.current = editor;
  }

  function handleLanguageChange(e) {
    const lang = e.target.value;
    setLanguage(lang);
    editorRef.current.setValue(STARTER[lang]);
    if (lang === "python") warmUpPython(); // start loading Python early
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