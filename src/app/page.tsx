'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen, Bot, Gamepad2, Trophy, Zap } from 'lucide-react';
import { InstructionDialog } from '@/components/InstructionDialog';

export default function Home() {
  const [isInstructionOpen, setIsInstructionOpen] = useState(false);

  return (
    <>
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] p-4">
        <Card className="w-full max-w-md text-center shadow-2xl animate-fade-in-down">
          <CardHeader>
            <div className="flex justify-center items-center gap-2">
              <Bot className="h-10 w-10 text-primary" />
              <CardTitle className="text-4xl font-headline font-bold text-primary">
                QuizTime
              </CardTitle>
            </div>
            <CardDescription className="pt-2">Your Daily Dose of Maths Fun!</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Link href="/quiz" passHref>
              <Button size="lg" className="w-full font-bold text-lg py-8">
                <Gamepad2 className="mr-2 h-6 w-6" />
                Start Game
              </Button>
            </Link>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" size="lg" onClick={() => setIsInstructionOpen(true)}>
                <BookOpen className="mr-2 h-5 w-5" />
                Instructions
              </Button>
              <Link href="/leaderboard" passHref>
                <Button variant="outline" size="lg" className="w-full">
                  <Trophy className="mr-2 h-5 w-5" />
                  Leaderboard
                </Button>
              </Link>
            </div>
            <Link href="/daily-challenge" passHref>
              <Button size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold">
                 <Zap className="mr-2 h-5 w-5" />
                 Daily Challenge
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      <InstructionDialog open={isInstructionOpen} onOpenChange={setIsInstructionOpen} />
    </>
  );
}
