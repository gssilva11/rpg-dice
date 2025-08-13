import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";
import Cookies from "js-cookie"; // <<< import cookie lib
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Modal,
  TextField,
  Stack,
  Grid,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { darken } from "@mui/material/styles";

const diceList = [4, 6, 8, 10, 12, 20, 50, 100];
const palette = ["#4C6444", "#8A6240", "#CABA9C", "#4D2D18", "#102820"]; // apenas suas cores

export default function RollDice({ playerName, onLogout }) {
  const [rollResult, setRollResult] = useState(null);
  const [openResult, setOpenResult] = useState(false);
  const [history, setHistory] = useState([]);
  const [openDeleteHistory, setOpenDeleteHistory] = useState(false);
  const [deleteConfirmHistory, setDeleteConfirmHistory] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);

  // Novos estados para personagens
  const [characters, setCharacters] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(playerName);

  // Modais para personagem
  const [openAddCharacter, setOpenAddCharacter] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState("");

  const [openDeleteCharacter, setOpenDeleteCharacter] = useState(false);
  const [deleteConfirmCharacter, setDeleteConfirmCharacter] = useState("");

  const diceButtons = useMemo(
    () =>
      diceList.map((sides, i) => {
        const base = palette[i % palette.length];
        const text = base.toLowerCase() === "#caba9c" ? "#102820" : "#CABA9C";
        return { sides, base, text };
      }),
    []
  );

  useEffect(() => {
    // Ler personagens do cookie
    try {
      const charsCookie = Cookies.get("characters");
      if (charsCookie) {
        const charsArray = JSON.parse(charsCookie);
        if (Array.isArray(charsArray) && charsArray.length > 0) {
          setCharacters(charsArray);
          if (!charsArray.includes(currentPlayer)) {
            setCurrentPlayer(charsArray[0]);
          }
        } else {
          setCharacters([playerName]);
          setCurrentPlayer(playerName);
        }
      } else {
        setCharacters([playerName]);
        setCurrentPlayer(playerName);
      }
    } catch (e) {
      console.error("Erro ao ler personagens do cookie", e);
      setCharacters([playerName]);
      setCurrentPlayer(playerName);
    }
  }, []);

  // Atualiza cookie quando characters mudam
  useEffect(() => {
    Cookies.set("characters", JSON.stringify(characters));
  }, [characters]);

  const handlePlayerChange = (event) => {
    setCurrentPlayer(event.target.value);
    setRollResult(null); // limpa texto ao trocar personagem
  };

  const rollDice = async (sides) => {
    const value = Math.floor(Math.random() * sides) + 1;
    setRollResult({ dado: `d${sides}`, valor: value });
    setOpenResult(true);

    await supabase.from("historico_rolagens").insert([
      { jogador: currentPlayer, dado: `d${sides}`, valor: value },
    ]);

    fetchHistory();
  };

  const fetchHistory = async () => {
    const { data } = await supabase
      .from("historico_rolagens")
      .select("*")
      .order("id", { ascending: false });
    setHistory(data || []);
  };

  const deleteHistory = async () => {
    if (deleteConfirmHistory === "EXCLUIR") {
      await supabase.from("historico_rolagens").delete().neq("id", 0);
      setOpenDeleteHistory(false);
      setDeleteConfirmHistory("");
      fetchHistory();
    }
  };

  const copyToClipboard = () => {
    if (rollResult) {
      const textToCopy = `${currentPlayer}: ${rollResult.dado} = ${rollResult.valor}`;
      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      });
    }
  };

  const handleAddCharacter = () => {
    const trimmedName = newCharacterName.trim();
    if (
      trimmedName &&
      !characters.includes(trimmedName) // evita duplicados
    ) {
      const updated = [...characters, trimmedName];
      setCharacters(updated);
      setCurrentPlayer(trimmedName);
      setNewCharacterName("");
      setOpenAddCharacter(false);
      setRollResult(null);
    }
  };

  const handleDeleteCharacter = () => {
    if (deleteConfirmCharacter === "EXCLUIR") {
      // Evita apagar último personagem
      if (characters.length <= 1) {
        alert("Não é possível apagar o último personagem.");
        return;
      }
      const updated = characters.filter((c) => c !== currentPlayer);
      setCharacters(updated);
      setCurrentPlayer(updated[0]);
      setDeleteConfirmCharacter("");
      setOpenDeleteCharacter(false);
      setRollResult(null);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage:
          "linear-gradient(rgba(16,40,32,.90), rgba(16,40,32,.90)), url('https://www.toptal.com/designers/subtlepatterns/uploads/old_map.png')",
        backgroundRepeat: "repeat",
        p: { xs: 2, md: 3 },
      }}
    >
      {/* Header */}
      <Paper
        elevation={6}
        sx={{
          p: 2,
          mb: 3,
          bgcolor: "#CABA9C",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
          flexWrap="wrap"
        >
          {/* Select de personagens */}
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
            <InputLabel id="select-player-label">Personagem</InputLabel>
            <Select
              labelId="select-player-label"
              id="select-player"
              value={currentPlayer}
              label="Personagem"
              onChange={handlePlayerChange}
              sx={{ fontWeight: 800, color: "#102820" }}
            >
              {characters.map((char) => (
                <MenuItem key={char} value={char}>
                  {char}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Grupo: adicionar/apagar personagem */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{ flex: 1 }}
          >
            <Button
              variant="outlined"
              onClick={() => setOpenAddCharacter(true)}
              sx={{
                borderColor: "#4D2D18",
                color: "#4D2D18",
                whiteSpace: "nowrap",
                "&:hover": {
                  borderColor: darken("#4D2D18", 0.2),
                  background: "rgba(77,45,24,.08)",
                },
              }}
            >
              + Adicionar personagem
            </Button>
            <Button
              variant="outlined"
              onClick={() => setOpenDeleteCharacter(true)}
              disabled={characters.length <= 1}
              sx={{
                borderColor: "#8A6240",
                color: "#8A6240",
                whiteSpace: "nowrap",
                "&:hover": {
                  borderColor: darken("#8A6240", 0.2),
                  background: "rgba(138,98,64,.08)",
                },
              }}
            >
              Apagar personagem
            </Button>
          </Stack>

          {/* Grupo: sair/excluir histórico */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
          >
            {/* <Button
              variant="outlined"
              onClick={onLogout}
              sx={{
                borderColor: "#4D2D18",
                color: "#4D2D18",
                "&:hover": {
                  borderColor: darken("#4D2D18", 0.2),
                  background: "rgba(77,45,24,.08)",
                },
              }}
            >
              Sair
            </Button> */}
            <Button
              variant="contained"
              onClick={() => setOpenDeleteHistory(true)}
              sx={{
                backgroundColor: "#8A6240",
                color: "#CABA9C",
                "&:hover": { backgroundColor: darken("#8A6240", 0.12) },
              }}
            >
              Excluir histórico
            </Button>
          </Stack>
        </Stack>
      </Paper>
      {/* Dice buttons */}
      <Paper elevation={6} sx={{ p: 2, mb: 3, bgcolor: "#CABA9C" }}>
        <Typography
          variant="h6"
          color="#102820"
          sx={{ fontWeight: 800, mb: 1 }}
        >
          Escolha um dado para rolar
        </Typography>

        {/* Bloco de texto com botão copiar */}
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          <TextField
            fullWidth
            sx={{ maxWidth: 608 }}
            value={
              rollResult
                ? `${currentPlayer}: ${rollResult.dado} = ${rollResult.valor}`
                : ""
            }
            InputProps={{
              readOnly: true,
              sx: {
                bgcolor: "#f5f5dc",
                fontWeight: "bold",
                color: "#4D2D18",
                userSelect: "all",
              },
            }}
            placeholder="Role um dado para gerar o texto"
          />
          <Button
            variant="contained"
            onClick={copyToClipboard}
            disabled={!rollResult}
            sx={{
              backgroundColor: "#4D2D18",
              color: "#CABA9C",
              whiteSpace: "nowrap",
              "&:hover": { backgroundColor: darken("#4D2D18", 0.12) },
            }}
          >
            {copySuccess ? "Copiado!" : "Copiar"}
          </Button>
        </Stack>

        <Grid container spacing={1.5}>
          {diceButtons.map(({ sides, base, text }) => (
            <Grid key={sides} item xs={6} sm={3} md={2}>
              <Button
                key={sides}
                variant="contained"
                onClick={() => rollDice(sides)}
                sx={{
                  background: "linear-gradient(135deg, #4C6444, #102820)",
                  color: "#CABA9C",
                  fontWeight: "bold",
                  borderRadius: "12px",
                  padding: "12px 20px",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #102820, #4C6444)",
                    transform: "scale(1.05)",
                    transition: "0.2s",
                  },
                }}
              >
                d{sides}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* History */}
      <Paper elevation={6} sx={{ p: 2, bgcolor: "#CABA9C" }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          mb={1}
        >
          <Typography variant="h6" color="#102820" sx={{ fontWeight: 800 }}>
            Histórico
          </Typography>
        </Stack>
        <Divider sx={{ mb: 1, borderColor: "#8A6240", opacity: 0.4 }} />
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ maxHeight: 520, bgcolor: "transparent" }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Jogador</TableCell>
                <TableCell>Dado</TableCell>
                <TableCell>Valor</TableCell>
                <TableCell>Data/Hora</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((h) => (
                <TableRow
                  key={h.id}
                  sx={{
                    "&:nth-of-type(odd)": { backgroundColor: "rgba(76,100,68,.08)" },
                    "&:last-child td, &:last-child th": { border: 0 },
                  }}
                >
                  <TableCell>{h.id}</TableCell>
                  <TableCell>{h.jogador}</TableCell>
                  <TableCell>{h.dado}</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>{h.valor}</TableCell>
                  <TableCell>{new Date(h.data_hora).toLocaleString()}</TableCell>
                </TableRow>
              ))}
              {history.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    align="center"
                    sx={{ py: 4, color: "#4D2D18" }}
                  >
                    Nenhuma rolagem ainda. Clique em um dado para começar.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Result modal */}
      <Modal open={openResult} onClose={() => setOpenResult(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "#CABA9C",
            p: 4,
            borderRadius: 3,
            boxShadow: 8,
            textAlign: "center",
            minWidth: 280,
          }}
        >
          <Typography
            variant="h5"
            color="#102820"
            sx={{ fontWeight: 800, mb: 1 }}
          >
            🎲 Resultado
          </Typography>
          {rollResult && (
            <Typography variant="h3" sx={{ fontWeight: 900, color: "#4D2D18" }}>
              {rollResult.dado}: {rollResult.valor}
            </Typography>
          )}
        </Box>
      </Modal>

      {/* Delete history modal */}
      <Modal open={openDeleteHistory} onClose={() => setOpenDeleteHistory(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "#CABA9C",
            p: 4,
            borderRadius: 3,
            boxShadow: 8,
            minWidth: 320,
          }}
        >
          <Typography variant="h6" color="#102820" sx={{ fontWeight: 800, mb: 1 }}>
            Confirmar exclusão do histórico
          </Typography>
          <Typography variant="body2" color="#4D2D18" sx={{ mb: 2 }}>
            Digite <b>EXCLUIR</b> para apagar todo o histórico.
          </Typography>
          <TextField
            fullWidth
            value={deleteConfirmHistory}
            onChange={(e) => setDeleteConfirmHistory(e.target.value)}
            placeholder="EXCLUIR"
            sx={{ mb: 2 }}
          />
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setOpenDeleteHistory(false)}
              sx={{
                borderColor: "#4D2D18",
                color: "#4D2D18",
                "&:hover": {
                  borderColor: darken("#4D2D18", 0.2),
                  background: "rgba(77,45,24,.08)",
                },
              }}
            >
              Cancelar
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={deleteHistory}
              disabled={deleteConfirmHistory !== "EXCLUIR"}
              sx={{
                backgroundColor: "#4D2D18",
                color: "#CABA9C",
                "&:hover": { backgroundColor: darken("#4D2D18", 0.12) },
              }}
            >
              Apagar
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Add character modal */}
      <Modal open={openAddCharacter} onClose={() => setOpenAddCharacter(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: "linear-gradient(135deg, #CABA9C, #b5a585)",
            border: "2px solid #8A6240",
            p: 4,
            borderRadius: 3,
            boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
            minWidth: 320,
          }}
        >
          <Typography variant="h6" color="#102820" sx={{ fontWeight: 800, mb: 1 }}>
            Adicionar personagem
          </Typography>
          <TextField
            fullWidth
            label="Nome do personagem"
            value={newCharacterName}
            onChange={(e) => setNewCharacterName(e.target.value)}
            autoFocus
            sx={{ mb: 2 }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCharacter();
              }
            }}
          />
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setOpenAddCharacter(false)}
              sx={{
                borderColor: "#4D2D18",
                color: "#4D2D18",
                "&:hover": {
                  borderColor: darken("#4D2D18", 0.2),
                  background: "rgba(77,45,24,.08)",
                },
              }}
            >
              Cancelar
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleAddCharacter}
              disabled={!newCharacterName.trim()}
              sx={{
                backgroundColor: "#4D2D18",
                color: "#CABA9C",
                "&:hover": { backgroundColor: darken("#4D2D18", 0.12) },
              }}
            >
              Adicionar
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Delete character modal */}
      <Modal open={openDeleteCharacter} onClose={() => setOpenDeleteCharacter(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: "linear-gradient(135deg, #CABA9C, #b5a585)",
            border: "2px solid #8A6240",
            p: 4,
            borderRadius: 3,
            boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
            minWidth: 320,
          }}
        >
          <Typography variant="h6" color="#102820" sx={{ fontWeight: 800, mb: 1 }}>
            Apagar personagem "{currentPlayer}"?
          </Typography>
          <Typography variant="body2" color="#4D2D18" sx={{ mb: 2 }}>
            Digite <b>EXCLUIR</b> para confirmar.
          </Typography>
          <TextField
            fullWidth
            value={deleteConfirmCharacter}
            onChange={(e) => setDeleteConfirmCharacter(e.target.value)}
            placeholder="EXCLUIR"
            autoFocus
            sx={{ mb: 2 }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && deleteConfirmCharacter === "EXCLUIR") {
                e.preventDefault();
                handleDeleteCharacter();
              }
            }}
          />
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setOpenDeleteCharacter(false)}
              sx={{
                borderColor: "#8A6240",
                color: "#8A6240",
                "&:hover": {
                  borderColor: darken("#8A6240", 0.2),
                  background: "rgba(138,98,64,.08)",
                },
              }}
            >
              Cancelar
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleDeleteCharacter}
              disabled={deleteConfirmCharacter !== "EXCLUIR"}
              sx={{
                backgroundColor: "#8A6240",
                color: "#CABA9C",
                "&:hover": { backgroundColor: darken("#8A6240", 0.12) },
              }}
            >
              Apagar
            </Button>
          </Stack>
        </Box>
      </Modal>
    </Box>
  );
}
