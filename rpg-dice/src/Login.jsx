import { useState } from "react";
import Cookies from "js-cookie";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");

  const handleLogin = () => {
    if (name.trim()) {
      Cookies.set("playerName", name, { expires: 365 });
      onLogin(name);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Digite o nome do seu personagem</h2>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nome do personagem"
      />
      <button onClick={handleLogin}>Entrar</button>
    </div>
  );
}
