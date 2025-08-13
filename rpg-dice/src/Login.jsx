import { useState } from "react";
import Cookies from "js-cookie";
import {
  Box, Card, CardContent, Typography,
  TextField, Button, Stack
} from "@mui/material";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");

  const handleLogin = () => {
    const trimmed = name.trim();
    if (trimmed) {
      Cookies.set("playerName", trimmed, { expires: 365 });
      onLogin(trimmed);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage:
          "linear-gradient(rgba(16,40,32,.88), rgba(16,40,32,.88)), url('https://www.toptal.com/designers/subtlepatterns/uploads/old_map.png')",
        backgroundRepeat: "repeat",
        display: "grid",
        placeItems: "center",
        p: 2,
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 420, bgcolor: "#CABA9C", boxShadow: 8 }}>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5" color="text.primary" textAlign="center">
              Entre para rolar os dados
            </Typography>
            <TextField
              label="Nome do personagem"
              variant="outlined"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              fullWidth
            />
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={handleLogin}
            >
              Entrar
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
