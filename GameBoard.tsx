import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { PlayerCircle } from "./PlayerCircle";
import { db, Player, ref, set, push, onValue, update, remove } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

interface GameBoardProps {
  gameCode: string;
  playerName: string;
  stake: number;
  onBack: () => void;
}

export const GameBoard = ({ gameCode, playerName, stake, onBack }: GameBoardProps) => {
  const [currentChoice, setCurrentChoice] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [round, setRound] = useState(1);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [sumChoices, setSumChoices] = useState<number>(0);
  const [average, setAverage] = useState<number>(0);
  const [target, setTarget] = useState<number>(0);
  const [winner, setWinner] = useState<Player | null>(null);

  const playerRef = useRef<any>(null);
  const playersListener = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!playerName || !gameCode) return;

    playerRef.current = push(ref(db, `games/${gameCode}/players`));

    set(playerRef.current, {
      name: playerName,
      score: 0,
      choice: null,
      isEliminated: false,
      stake: stake
    });

    playersListener.current = onValue(ref(db, `games/${gameCode}/players`), (snapshot) => {
      const data = snapshot.val() || {};
      const playersArray = Object.entries(data).map(([id, player]: [string, any]) => ({
        id,
        ...player
      }));
      setPlayers(playersArray);
      const current = playersArray.find(p => p.name === playerName);
      setCurrentPlayer(current || null);
    });

    return () => {
      if (playersListener.current) {
        playersListener.current();
      }
      if (playerRef.current) {
        remove(playerRef.current);
      }
    };
  }, [playerName, stake, gameCode]);

  const handleSubmitChoice = () => {
    const choice = parseInt(currentChoice);
    if (choice >= 0 && choice <= 100 && playerRef.current) {
      setHasSubmitted(true);
      update(playerRef.current, { choice });
      toast({ title: "Choix enregistré", description: `Votre choix: ${choice}` });
    }
  };

  const handleShowResults = () => {
    const validPlayers = players.filter(p => p.choice !== null && p.choice !== undefined);
    if (validPlayers.length < 1) return;

    const sum = validPlayers.reduce((acc, p) => acc + p.choice!, 0);
    const avg = sum / validPlayers.length;
    const tgt = avg * 0.8;

    setSumChoices(sum);
    setAverage(avg);
    setTarget(tgt);

    let minDistance = Infinity;
    let roundWinner = null;
    validPlayers.forEach(player => {
      const distance = Math.abs(player.choice! - tgt);
      if (distance < minDistance) {
        minDistance = distance;
        roundWinner = player;
      }
    });

    setWinner(roundWinner);
    validPlayers.forEach(player => {
      const isWinner = player.id === roundWinner?.id;
      const newScore = isWinner ? player.score : player.score - 1;
      const isEliminated = newScore <= -10;
      update(ref(db, `games/${gameCode}/players/${player.id}`), {
        score: newScore,
        isEliminated
      });
    });

    setShowResults(true);
    toast({ title: "Résultats calculés", description: `Gagnant: ${roundWinner?.name}` });
  };

  const handleNewRound = () => {
    players.forEach(player => {
      update(ref(db, `games/${gameCode}/players/${player.id}`), { choice: null });
    });
    setCurrentChoice("");
    setHasSubmitted(false);
    setShowResults(false);
    setRound(prev => prev + 1);
    setWinner(null);
  };

  const handleNewGame = () => {
    players.forEach(player => {
      update(ref(db, `games/${gameCode}/players/${player.id}`), {
        score: 0,
        choice: null,
        isEliminated: false
      });
    });
    setCurrentChoice("");
    setHasSubmitted(false);
    setShowResults(false);
    setRound(1);
    setWinner(null);
  };

  const handleBack = () => {
    if (playerRef.current) {
      remove(playerRef.current);
    }
    onBack();
  };

  const allPlayersSubmitted = players
    .filter(p => !p.isEliminated)
    .every(p => p.choice !== null && p.choice !== undefined);

  const isMaster = true;

  return (
    <div className="min-h-screen p-4 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button variant="ghost" onClick={handleBack} className="text-muted-foreground">
          ← Retour
        </Button>
        <h1 className="text-xl sm:text-2xl font-bold gradient-text text-center">
          MANCHE {round} | Code: {gameCode}
        </h1>
        <div className="w-20"></div>
      </div>

      <div className="max-w-4xl mx-auto space-y-8">
        {!hasSubmitted && !currentPlayer?.isEliminated && (
          <Card className="card-glow p-6 text-center space-y-4 animate-fade-in">
            <h2 className="text-lg sm:text-xl font-bold">Choisissez votre nombre</h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Entre 0 et 100 - Mise: {stake}€
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-xs mx-auto">
              <Input
                type="number"
                min="0"
                max="100"
                placeholder="0-100"
                value={currentChoice}
                onChange={(e) => setCurrentChoice(e.target.value)}
                className="neon-input text-center text-lg h-12 flex-1"
              />
              <Button variant="neon" onClick={handleSubmitChoice} disabled={!currentChoice} className="py-3 text-lg">
                VALIDER
              </Button>
            </div>
          </Card>
        )}

        {hasSubmitted && !showResults && (
          <Card className="card-glow p-6 text-center space-y-4 animate-fade-in">
            <div className="text-lg sm:text-xl font-bold">
              Choix enregistré : {currentChoice}
            </div>
            <p className="text-muted-foreground text-sm sm:text-base">
              En attente des autres joueurs... ({players.filter(p => p.choice !== null).length}/{players.filter(p => !p.isEliminated).length})
            </p>
            {isMaster && allPlayersSubmitted && (
              <Button variant="electric" onClick={handleShowResults} className="mt-4 py-3 text-lg">
                RÉVÉLER LES RÉSULTATS
              </Button>
            )}
          </Card>
        )}

        {showResults && (
          <>
            <Card className="p-6 text-center space-y-2">
              <h2 className="text-lg sm:text-xl font-bold text-green-500">Résultats de la manche</h2>
              <p>Somme des choix: {sumChoices}</p>
              <p>Moyenne: {average.toFixed(2)}</p>
              <p>Cible (×0.8): {target.toFixed(2)}</p>
              <p className="text-green-500">Gagnant: {winner?.name}</p>
            </Card>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
              <Button variant="electric" onClick={handleNewRound} className="py-3 text-lg flex-1 sm:flex-none">
                NOUVELLE MANCHE
              </Button>
              <Button variant="danger" onClick={handleNewGame} className="py-3 text-lg flex-1 sm:flex-none">
                NOUVELLE PARTIE
              </Button>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
          {players.map((player) => (
            <PlayerCircle
              key={player.id}
              name={player.name}
              score={player.score}
              choice={player.choice}
              showChoice={showResults}
              isWinner={showResults && winner?.id === player.id}
              isEliminated={player.isEliminated}
            />
          ))}
        </div>
      </div>
    </div>
  );
};