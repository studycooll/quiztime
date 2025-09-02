'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { LeaderboardEntry } from '@/lib/types';
import { Crown, Trophy, Home } from 'lucide-react';

export default function LeaderboardPage() {
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const router = useRouter();

  useEffect(() => {
    const savedScores = localStorage.getItem('leaderboard');
    if (savedScores) {
      const parsedScores: LeaderboardEntry[] = JSON.parse(savedScores);
      parsedScores.sort((a, b) => b.score - a.score);
      setScores(parsedScores);
    }
  }, []);

  return (
    <div className="container mx-auto p-4 animate-fade-in-down">
      <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2">
            <Trophy className="h-8 w-8 text-yellow-500" />
            <CardTitle className="text-3xl font-headline">Leaderboard</CardTitle>
          </div>
          <CardDescription>See who is the ultimate math champion!</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scores.length > 0 ? scores.map((entry, index) => (
                <TableRow key={index} className={index < 3 ? 'font-bold' : ''}>
                  <TableCell className="text-center">
                    {index === 0 && <Crown className="w-5 h-5 text-yellow-500 inline-block" />}
                    {index === 1 && <Crown className="w-5 h-5 text-gray-400 inline-block" />}
                    {index === 2 && <Crown className="w-5 h-5 text-amber-700 inline-block" />}
                    {index > 2 && index + 1}
                  </TableCell>
                  <TableCell>{entry.name}</TableCell>
                  <TableCell className="text-right">{entry.score}</TableCell>
                  <TableCell className="text-right">{new Date(entry.date).toLocaleDateString()}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                    No scores yet. Be the first to play!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="justify-center">
            <Button onClick={() => router.push('/')}>
                <Home className="mr-2 h-4 w-4" />
                Go Home
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
