import dynamic from "next/dynamic";

const PasswordGenerator = dynamic(() => import("../components/PasswordGenerator"), { ssr: false });

export default function Home() {
  return (
    <div>
      <h2>Password Generator</h2>
      <PasswordGenerator onGen={(pw) => alert("Generated: " + pw)} />
      <a href="/login">Go to Vault</a>
    </div>
  );
}
