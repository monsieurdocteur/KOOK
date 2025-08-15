import { useState } from "react";
import { Lobby } from "@/components/Lobby";
import { GameBoard } from "@/components/GameBoard";

const Index = () => {
  const [playerName, setPlayerName] = useState<string | null>(null);
  const [stake, setStake] = useState<number>(0);
  const [gameCode, setGameCode] = useState<string | null>(null);

  const handleJoinGame = (code: string, name: string, stakeAmount: number) => {
    setGameCode(code);
    setPlayerName(name);
    setStake(stakeAmount);
  };

  const handleBack = () => {
    setPlayerName(null);
    setStake(0);
    setGameCode(null);
  };

  if (!playerName || !gameCode) {
    return <Lobby onJoinGame={handleJoinGame} />;
  }

  return <GameBoard gameCode={gameCode} playerName={playerName} stake={stake} onBack={handleBack} />;
};

export default Index;
