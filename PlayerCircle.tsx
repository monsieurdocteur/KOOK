interface PlayerCircleProps {
  name: string;
  score: number;
  isWinner?: boolean;
  isEliminated?: boolean;
  choice?: number;
  showChoice?: boolean;
}

export const PlayerCircle = ({ 
  name, 
  score, 
  isWinner = false, 
  isEliminated = false,
  choice,
  showChoice = false 
}: PlayerCircleProps) => {
  const getCircleClass = () => {
    if (isEliminated) return "player-circle loser";
    if (isWinner) return "player-circle winner";
    return "player-circle bg-card border-border";
  };

  const getScoreColor = () => {
    if (isEliminated) return "text-destructive";
    if (isWinner) return "text-success-foreground";
    if (score <= -8) return "text-destructive";
    if (score <= -5) return "text-amber-400";
    return "text-foreground";
  };

  return (
    <div className={`${getCircleClass()} animate-fade-in`}>
      <div className="text-center">
        <div className="text-sm font-bold text-foreground mb-1 truncate max-w-[100px]">
          {name}
        </div>
        
        {showChoice && choice !== undefined && (
          <div className="text-lg font-bold text-primary mb-1">
            {choice}
          </div>
        )}
        
        <div className={`text-xl font-bold ${getScoreColor()}`}>
          {score}
        </div>
        
        {isEliminated && (
          <div className="text-xs text-destructive mt-1 font-bold">
            ÉLIMINÉ
          </div>
        )}
      </div>
    </div>
  );
};