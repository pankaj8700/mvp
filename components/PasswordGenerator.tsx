import React, { useState } from "react";

const lookAlikes = /[Il1O0]/g;

function generatePassword(length: number, options: { letters: boolean; numbers: boolean; symbols: boolean; excludeLookAlikes: boolean; }) {
  let chars = "";
  if (options.letters) chars += "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz";
  if (options.numbers) chars += "23456789";
  if (options.symbols) chars += "!@#$%^&*";

  let password = "";
  while (password.length < length) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    const randomIndex = array[0] % chars.length;
    const char = chars[randomIndex];
    if (options.excludeLookAlikes && lookAlikes.test(char)) continue;
    password += char;
  }
  return password;
}

export default function PasswordGenerator({ onGen }: { onGen: (pw: string) => void }) {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    letters: true,
    numbers: true,
    symbols: false,
    excludeLookAlikes: true,
  });
  const [generated, setGenerated] = useState("");

  const handleGenerate = () => {
    const pw = generatePassword(length, options);
    setGenerated(pw);
    onGen(pw);
  };

  return (
    <div>
      <label>
        Length: <input type="range" min={8} max={32} value={length} onChange={e => setLength(Number(e.target.value))} /> {length}
      </label>
      <div>
        <label><input type="checkbox" checked={options.letters} onChange={e => setOptions({ ...options, letters: e.target.checked })} /> Letters</label>
        <label><input type="checkbox" checked={options.numbers} onChange={e => setOptions({ ...options, numbers: e.target.checked })} /> Numbers</label>
        <label><input type="checkbox" checked={options.symbols} onChange={e => setOptions({ ...options, symbols: e.target.checked })} /> Symbols</label>
        <label><input type="checkbox" checked={options.excludeLookAlikes} onChange={e => setOptions({ ...options, excludeLookAlikes: e.target.checked })} /> Exclude look-alikes</label>
      </div>
      <button onClick={handleGenerate}>Generate</button>
      <input type="text" readOnly value={generated} />
    </div>
  );
}
