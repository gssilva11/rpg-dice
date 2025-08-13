import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import Login from "./Login";
import RollDice from "./RollDice";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const theme = createTheme({
  palette: {
    primary: { main: "#4C6444", contrastText: "#CABA9C" },  // sage
    secondary: { main: "#8A6240", contrastText: "#CABA9C" },// brown
    info: { main: "#102820", contrastText: "#CABA9C" },     // deep green
    warning: { main: "#CABA9C", contrastText: "#102820" },  // sand
    error: { main: "#4D2D18", contrastText: "#CABA9C" },    // dark brown
    background: {
      default: "#102820",
      paper: "#CABA9C",
    },
    text: {
      primary: "#102820",
      secondary: "#4D2D18",
    },
  },
  typography: {
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, Arial, sans-serif",
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 700, letterSpacing: 0.2 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 12, paddingInline: 18, paddingBlock: 10 } } },
    MuiTableHead: { styleOverrides: { root: { backgroundColor: "#4C6444" } } },
    MuiTableCell: {
      styleOverrides: {
        head: { color: "#CABA9C", fontWeight: 700 },
        body: { color: "#102820" },
      },
    },
  },
});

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
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {playerName ? (
        <RollDice playerName={playerName} onLogout={handleLogout} />
      ) : (
        <Login onLogin={setPlayerName} />
      )}
    </ThemeProvider>
  );
}
