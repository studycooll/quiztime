"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ListChecks, Coins, ShieldHalf, SkipForward, Timer, Trophy, Zap } from "lucide-react"

type InstructionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InstructionDialog({ open, onOpenChange }: InstructionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline">How to Play</DialogTitle>
          <DialogDescription>
            Get ready to test your math skills!
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 text-sm">
          <div className="flex items-start gap-4">
            <ListChecks className="h-5 w-5 mt-1 text-primary shrink-0" />
            <div>
              <h3 className="font-semibold">Questions</h3>
              <p className="text-muted-foreground">Answer multiple-choice, true/false, and fill-in-the-blank questions across three difficulty levels: Easy, Medium, and Hard.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Timer className="h-5 w-5 mt-1 text-primary shrink-0" />
            <div>
              <h3 className="font-semibold">Timer</h3>
              <p className="text-muted-foreground">Each question has a 30-second timer. Think fast! A wrong answer or running out of time will cost you points.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Coins className="h-5 w-5 mt-1 text-primary shrink-0" />
            <div>
              <h3 className="font-semibold">Coins & Lifelines</h3>
              <p className="text-muted-foreground">Earn coins for correct answers. Spend them on lifelines: 50-50 (<ShieldHalf className="inline h-4 w-4"/>), Skip Question (<SkipForward className="inline h-4 w-4"/>), or Extra Time (<Timer className="inline h-4 w-4"/>).</p>
            </div>
          </div>
           <div className="flex items-start gap-4">
            <Trophy className="h-5 w-5 mt-1 text-primary shrink-0" />
            <div>
              <h3 className="font-semibold">Leaderboard</h3>
              <p className="text-muted-foreground">Compete for the top spot! Your score is saved after each game.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Zap className="h-5 w-5 mt-1 text-accent shrink-0" />
            <div>
              <h3 className="font-semibold">Daily Challenge</h3>
              <p className="text-muted-foreground">Face 5 tricky questions once a day for extra rewards!</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Got it!</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
