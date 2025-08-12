import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Cookies from "js-cookie";
import { Modal, Box, Button } from "@mui/material";

const dados = [4, 6, 8, 10, 12, 20, 50, 100];

export default function RollDice({ playerName, onLogout }) {
  const [rollResult, setRollResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState([]);

  const rollDice = async (sides) => {
    const value = Math.floor(Math.random() * sides) + 1;
    setRollResult({ dado: `d${sides}`, valor: value });
    setOpen(true);

    await supabase.from("historico_rolagens").insert([
      { jogador: playerName, dado: `d${sides}`, valor: value }
    ]);

    fetchHistory();
  };

  const fetchHistory = async () => {
    let { data } = await supabase
      .from("historico_rolagens")
      .select("*")
      .order("id", { ascending: false });
    setHistory(data);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Bem-vindo, {playerName}</h2>
        <button onClick={onLogout}>Sair</button>
      </div>

      <h3>Escolha um dado para rolar:</h3>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {dados.map((sides) => (
          <Button
            key={sides}
            variant="contained"
            onClick={() => rollDice(sides)}
          >
            d{sides}
          </Button>
        ))}
      </div>

      <h3 style={{ marginTop: "30px" }}>Histórico</h3>
      <table border="1" width="100%">
        <thead>
          <tr>
            <th>ID</th>
            <th>Jogador</th>
            <th>Dado</th>
            <th>Valor</th>
            <th>Data/Hora</th>
          </tr>
        </thead>
        <tbody>
          {history.map((h) => (
            <tr key={h.id}>
              <td>{h.id}</td>
              <td>{h.jogador}</td>
              <td>{h.dado}</td>
              <td>{h.valor}</td>
              <td>{new Date(h.data_hora).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          bgcolor: "background.paper", p: 4, borderRadius: "8px"
        }}>
          <h2>🎲 Resultado</h2>
          {rollResult && (
            <p>{rollResult.dado}: {rollResult.valor}</p>
          )}
        </Box>
      </Modal>
    </div>
  );
}
