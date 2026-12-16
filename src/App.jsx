import { useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import "./App.css";

function App() {
  const editorRef = useRef(null);
  const [output, setOutput] = useState("Output will appear here.");

  function handleMount(editor) {
    editorRef.current = editor;
  }

  function handleRun() {
    const code = editorRef.current.getValue();
    setOutput("Got your code (" + code.length + " characters).\nRunning it comes in the next step.");
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>CodeSync</h1>
        <button onClick={handleRun}>Run</button>
      </header>

      <Editor
        height="60vh"
        defaultLanguage="javascript"
        defaultValue={'console.log("Hello, CodeSync!");'}
        theme="vs-dark"
        onMount={handleMount}
      />

      <pre className="output">{output}</pre>
    </div>
  );
}

export default App;