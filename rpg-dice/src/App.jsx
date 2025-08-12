import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import Login from "./Login";
import RollDice from "./RollDice";

export default function App() {
  const [playerName, setPlayerName] = useState(null);

  useEffect(() => {
    const savedName = Cookies.get("playerName");
    if (savedName) setPlayerName(savedName);
  }, []);

  const handleLogout = () => {
    Cookies.remove("playerName");
    setPlayerName(null);
  };

  return (
    <>
      {playerName ? (
        <RollDice playerName={playerName} onLogout={handleLogout} />
      ) : (
        <Login onLogin={setPlayerName} />
      )}
    </>
  );
}
