import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

interface PlayerNameFormProps {
  onSubmit: (name: string, stake: number) => void;
}

export const PlayerNameForm = ({ onSubmit }: PlayerNameFormProps) => {
  const [name, setName] = useState("");
  const [stake, setStake] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stakeNumber = parseFloat(stake);
    if (name.trim() && !isNaN(stakeNumber) && stakeNumber > 0) {
      onSubmit(name.trim(), stakeNumber);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-5xl font-bold gradient-text text-glow">
              JEU DE LA MOYENNE
            </h1>
            <p className="text-xl text-muted-foreground">
              Alice in Borderland Edition
            </p>
          </div>
          
          <div className="w-32 h-1 mx-auto bg-gradient-to-r from-primary via-accent to-secondary rounded-full animate-glow-pulse"></div>
        </div>

        <Card className="card-glow p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">Entrez dans l'arène</h2>
            <p className="text-muted-foreground">
              Votre identité et mise pour la partie
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              placeholder="Nom du joueur..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="neon-input text-center text-lg h-12"
              maxLength={20}
              autoFocus
            />
            
            <Input
              type="number"
              placeholder="Mise (€)..."
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              className="neon-input text-center text-lg h-12"
              min="0.01"
              step="0.01"
            />
            
            <Button 
              type="submit" 
              variant="neon" 
              size="xl"
              className="w-full"
              disabled={!name.trim() || !stake || isNaN(parseFloat(stake)) || parseFloat(stake) <= 0}
            >
              ENTRER DANS LE JEU
            </Button>
          </form>

          <div className="text-xs text-muted-foreground text-center space-y-1">
            <p>• Choisissez un nombre entre 0 et 100</p>
            <p>• Approchez-vous de la moyenne × 0.8</p>
            <p>• Évitez les doublons</p>
            <p>• Survivez jusqu'à la fin</p>
          </div>
        </Card>
      </div>
    </div>
  );
};