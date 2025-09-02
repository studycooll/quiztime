'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from '@/components/ui/skeleton';
import { LeaderboardEntry, Question } from '@/lib/types';
import { getExplanationAction } from '@/actions/quiz';
import { CheckCircle, XCircle, Home, Repeat, Trophy, Award, Brain, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type QuizResults = {
  score: number;
  coins: number;
  questions: Question[];
};

export default function ResultsPage() {
  const [results, setResults] = useState<QuizResults | null>(null);
  const [explanations, setExplanations] = useState<Record<number, string | null>>({});
  const [loadingExplanations, setLoadingExplanations] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const savedResults = sessionStorage.getItem('quizResults');
    if (savedResults) {
      const parsedResults: QuizResults = JSON.parse(savedResults);
      setResults(parsedResults);
    } else {
      // Handle case where user lands here directly
    }
  }, []);

  useEffect(() => {
    if (results) {
      const fetchExplanations = async () => {
        setLoadingExplanations(true);
        const newExplanations: Record<number, string | null> = {};
        for (let i = 0; i < results.questions.length; i++) {
          try {
            const explanation = await getExplanationAction({ question: results.questions[i].question, answer: results.questions[i].answer });
            newExplanations[i] = explanation;
          } catch (error) {
            newExplanations[i] = "Could not load explanation.";
          }
        }
        setExplanations(newExplanations);
        setLoadingExplanations(false);
      };
      fetchExplanations();
    }
  }, [results]);

  const handleSaveScore = () => {
    if (!playerName.trim()) {
      toast({ title: 'Please enter your name', variant: 'destructive' });
      return;
    }
    const savedScores = localStorage.getItem('leaderboard') || '[]';
    const scores: LeaderboardEntry[] = JSON.parse(savedScores);
    scores.push({ name: playerName, score: results!.score, date: new Date().toISOString() });
    localStorage.setItem('leaderboard', JSON.stringify(scores));
    setIsSaved(true);
    toast({ title: 'Score Saved!', description: 'Check your rank on the leaderboard.' });
  };
  
  const getMotivationalMessage = () => {
    if (!results) return { title: '', description: '', icon: <span /> };
    // Note: This calculation is an approximation. A more accurate one would need the exact timer values for each question.
    const maxScore = results.questions.length * (10 + 45); // Assuming average of 45s bonus
    const percentage = (results.score / maxScore) * 100;
    if (percentage > 80) return { title: "Maths Genius!", description: "You're a true number wizard!", icon: <Trophy className="h-12 w-12 text-yellow-500" /> };
    if (percentage > 50) return { title: "Great Job!", description: "You have a solid math mind.", icon: <Award className="h-12 w-12 text-primary" /> };
    if (percentage > 20) return { title: "Good Effort!", description: "Practice makes perfect. Keep it up!", icon: <Brain className="h-12 w-12 text-green-500" /> };
    return { title: "Keep Practicing!", description: "Every attempt is a step forward.", icon: <Target className="h-12 w-12 text-red-500" /> };
  };
  
  const motivationalMessage = getMotivationalMessage();

  if (!results) {
    return (
        <div className="container mx-auto p-4 flex justify-center items-center h-[calc(100vh-8rem)]">
             <Alert>
                <Trophy className="h-4 w-4" />
                <AlertTitle>No results found!</AlertTitle>
                <AlertDescription>
                    It seems you haven't completed a quiz yet.
                    <Button onClick={() => router.push('/')} className="mt-4 w-full">Go to Home</Button>
                </AlertDescription>
            </Alert>
        </div>
    );
  }

  return (
    <div className="container mx-auto p-4 animate-fade-in-down">
      <Card className="w-full max-w-3xl mx-auto shadow-lg">
        <CardHeader className="text-center items-center">
            {motivationalMessage.icon}
            <CardTitle className="text-3xl font-headline mt-2">{motivationalMessage.title}</CardTitle>
            <CardDescription>{motivationalMessage.description}</CardDescription>
            <div className="flex gap-8 pt-4">
                <div>
                    <p className="text-sm text-muted-foreground">Final Score</p>
                    <p className="text-3xl font-bold text-primary">{results.score}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Coins Earned</p>
                    <p className="text-3xl font-bold text-yellow-500">{results.coins}</p>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <Card>
                <CardHeader>
                    <CardTitle>Save Your Score</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                    <Input placeholder="Enter your name" value={playerName} onChange={(e) => setPlayerName(e.target.value)} disabled={isSaved} />
                    <Button onClick={handleSaveScore} disabled={isSaved}>
                        {isSaved ? 'Saved!' : 'Save'}
                    </Button>
                </CardContent>
            </Card>

            <div className="mt-6">
                <h3 className="text-xl font-bold mb-2 text-center">Review Your Answers</h3>
                <Accordion type="single" collapsible className="w-full">
                    {results.questions.map((q, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger>
                                <div className="flex items-center gap-2">
                                    {q.userAnswer === q.answer ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />}
                                    <span className="truncate flex-1 text-left">Q{index+1}: {q.question}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-4 bg-muted/50 rounded-md">
                                <p><strong>Your Answer:</strong> <span className={cn(q.userAnswer === q.answer ? 'text-green-600' : 'text-red-600')}>{q.userAnswer ?? 'Not answered'}</span></p>
                                <p><strong>Correct Answer:</strong> {q.answer}</p>
                                <div className="mt-4 pt-4 border-t">
                                    <h4 className="font-semibold">Explanation:</h4>
                                    {loadingExplanations ? (
                                        <Skeleton className="h-4 w-full mt-1" />
                                    ) : (
                                        <p className="text-sm text-muted-foreground">{explanations[index]}</p>
                                    )}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-center gap-4">
            <Button onClick={() => router.push('/quiz')} size="lg">
                <Repeat className="mr-2 h-4 w-4" /> Play Again
            </Button>
            <Button onClick={() => router.push('/')} variant="outline" size="lg">
                <Home className="mr-2 h-4 w-4" /> Go to Home
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
