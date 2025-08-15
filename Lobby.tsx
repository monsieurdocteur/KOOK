import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { db, ref, set } from "@/lib/firebase";
import { get } from "firebase/database";

interface LobbyProps {
  onJoinGame: (gameCode: string, playerName: string, stake: number) => void;
}

export const Lobby = ({ onJoinGame }: LobbyProps) => {
  const [joinCode, setJoinCode] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [stake, setStake] = useState("");

  const ensurePermanentGame = async (code: string) => {
    const snapshot = await get(ref(db, `games/${code}`));
    if (!snapshot.exists()) {
      await set(ref(db, `games/${code}`), {
        createdAt: Date.now(),
        permanent: true,
        players: {}
      });
    }
  };

  const createGame = async () => {
    if (!playerName || !stake) return alert("Veuillez entrer votre nom et mise");
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    await set(ref(db, `games/${code}`), {
      createdAt: Date.now(),
      players: {}
    });
    alert(`Partie créée ! Code : ${code}`);
    onJoinGame(code, playerName, parseFloat(stake));
  };

  const joinGame = async () => {
    if (!playerName || !stake) return alert("Veuillez entrer votre nom et mise");
    if (!joinCode.trim()) return alert("Entrez un code de partie");

    const codeToJoin = joinCode.trim().toUpperCase();

    if (codeToJoin === "0709") {
      await ensurePermanentGame("0709");
    }

    const snapshot = await get(ref(db, `games/${codeToJoin}`));
    if (!snapshot.exists()) {
      alert("Partie introuvable");
      return;
    }
    onJoinGame(codeToJoin, playerName, parseFloat(stake));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Titre */}
      <div className="text-center mb-6 px-2">
        <h1 className="aib-title text-4xl sm:text-5xl">JEU DU ROI DE CARREAU</h1>
        <p className="aib-subtitle text-base sm:text-lg">Alice in Borderland Edition</p>
        <div className="w-24 h-1 mx-auto mt-2 bg-gradient-to-r from-pink-500 to-red-600 rounded-full"></div>
      </div>

      {/* Carte d'entrée */}
      <Card className="p-6 space-y-4 w-full max-w-md sm:max-w-lg text-center">
        <h2 className="text-xl sm:text-2xl font-bold">Entrez dans l'arène</h2>
        <p className="text-muted-foreground text-sm sm:text-base">Votre identité et mise pour la partie</p>

        {/* Nom et mise */}
        <Input
          placeholder="Nom du joueur..."
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          className="text-center text-lg py-2"
        />
        <Input
          type="number"
          placeholder="Mise (€)..."
          value={stake}
          onChange={(e) => setStake(e.target.value)}
          className="text-center text-lg py-2"
        />

        {/* Bouton créer */}
        <Button variant="neon" onClick={createGame} className="w-full py-3 text-lg">
          CRÉER UNE PARTIE
        </Button>

        {/* Bloc rejoindre : en colonne sur mobile */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Code à rejoindre..."
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            className="text-center text-lg py-2 flex-1"
          />
          <Button onClick={joinGame} className="w-full sm:w-auto py-3 text-lg">
            REJOINDRE
          </Button>
        </div>
      </Card>

      {/* Règles */}
      <div className="mt-6 text-center text-sm sm:text-base text-muted-foreground space-y-1">
        <p>• Choisissez un nombre entre 0 et 100</p>
        <p>• Approchez-vous de la moyenne × 0.8</p>
        <p>• Évitez les doublons</p>
        <p>• Survivez jusqu'à la fin</p>
      </div>
    </div>
  );
};