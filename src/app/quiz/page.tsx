'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import * as Tone from 'tone';
import { getQuizQuestionsAction, getExplanationAction, getDailyChallengeQuestionsAction } from '@/actions/quiz';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Question } from '@/lib/types';
import { Coins, HelpCircle, ShieldHalf, SkipForward, Timer, XCircle, Sparkles, ArrowLeft, ArrowRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams } from 'next/navigation';

const DIFFICULTIES: ('easy' | 'medium' | 'hard')[] = ['easy', 'medium', 'hard'];
const QUESTIONS_PER_DIFFICULTY = 5;

const getTimeForDifficulty = (difficulty: 'easy' | 'medium' | 'hard') => {
  switch (difficulty) {
    case 'easy':
      return 30;
    case 'medium':
      return 45;
    case 'hard':
      return 60;
    default:
      return 30;
  }
};

// Helper to handle fill in the blank answers.
// This is not perfect, as it won't handle complex math answers well.
const isFillInBlankCorrect = (userInput: string, correctAnswer: string) => {
    const userNum = parseFloat(userInput.trim());
    const correctNum = parseFloat(correctAnswer.trim());
    if(!isNaN(userNum) && !isNaN(correctNum)) {
        return Math.abs(userNum - correctNum) < 0.01;
    }
    return userInput.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
}


function Quiz() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const isDailyChallenge = mode === 'daily';

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [difficultyIndex, setDifficultyIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(10);
  const [timer, setTimer] = useState(getTimeForDifficulty(DIFFICULTIES[0]));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [status, setStatus] = useState<'loading' | 'playing' | 'error'>('loading');
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplanationLoading, setIsExplanationLoading] = useState(false);
  
  const [lifelines, setLifelines] = useState({
    fiftyFifty: 1,
    skip: 1,
    extraTime: 1,
  });

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sounds = useRef<{ correct?: Tone.Synth, wrong?: Tone.MonoSynth, lifeline?: Tone.Synth }>({});
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    sounds.current.correct = new Tone.Synth().toDestination();
    sounds.current.wrong = new Tone.MonoSynth({ oscillator: { type: 'fatsawtooth' }, envelope: { attack: 0.01, decay: 0.4, sustain: 0, release: 0.4 } }).toDestination();
    sounds.current.lifeline = new Tone.Synth({ oscillator: { type: 'pulse', width: 0.2 }, envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.1 } }).toDestination();
    
    // Cleanup tones on unmount
    return () => {
        sounds.current.correct?.dispose();
        sounds.current.wrong?.dispose();
        sounds.current.lifeline?.dispose();
    }
  }, []);

   const resetGame = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setDifficultyIndex(0);
    setScore(0);
    setCoins(10);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setExplanation(null);
    setStatus('loading');
    setTimer(getTimeForDifficulty(DIFFICULTIES[0]));
     setLifelines({
      fiftyFifty: 1,
      skip: 1,
      extraTime: 1,
    });
  }, []);

  useEffect(() => {
      resetGame();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadQuestions = useCallback(async (difficulty: 'easy' | 'medium' | 'hard') => {
    setStatus('loading');
    try {
      const data = await getQuizQuestionsAction(difficulty, QUESTIONS_PER_DIFFICULTY);
      const formattedQuestions = data.questions.map(q => ({ ...q, userAnswer: undefined }));
      setQuestions(prev => [...prev, ...formattedQuestions]);
      setStatus('playing');
    } catch (err) {
      setStatus('error');
      toast({ title: 'Error', description: 'Could not load questions. Please try again later.', variant: 'destructive' });
    }
  }, [toast]);
  
  const loadDailyChallengeQuestions = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getDailyChallengeQuestionsAction();
      const formattedQuestions = data.questions.map(q => ({ ...q, userAnswer: undefined }));
      setQuestions(formattedQuestions);
      setStatus('playing');
    } catch (err) {
      setStatus('error');
      toast({ title: 'Error', description: 'Could not load daily challenge. Please try again later.', variant: 'destructive' });
    }
  }, [toast]);

  useEffect(() => {
    if (isDailyChallenge) {
        if(questions.length === 0) loadDailyChallengeQuestions();
    } else {
        if(questions.length < (difficultyIndex + 1) * QUESTIONS_PER_DIFFICULTY) {
            loadQuestions(DIFFICULTIES[difficultyIndex]);
        }
    }
  }, [difficultyIndex, loadQuestions, isDailyChallenge, loadDailyChallengeQuestions, questions.length]);
  
  const handleAnswer = useCallback(async (answer: string | null) => {
    if (isAnswered) return;
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsAnswered(true);
    setSelectedAnswer(answer);
    
    const currentQ = questions[currentQuestionIndex];
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].userAnswer = answer ?? undefined;
    setQuestions(updatedQuestions);

    let isCorrect = answer?.trim().toLowerCase() === currentQ.answer.trim().toLowerCase();

    if (currentQ.type === 'Fill-in-the-blank' && answer) {
        isCorrect = isFillInBlankCorrect(answer, currentQ.answer);
    }

    if (isCorrect) {
      sounds.current.correct?.triggerAttackRelease('C5', '8n');
      setScore(prev => prev + 10 + timer);
      setCoins(prev => prev + 5);
    } else {
      sounds.current.wrong?.triggerAttackRelease('C3', '4n');
      setScore(prev => prev - 5);
    }
    
    setIsExplanationLoading(true);
    try {
        const result = await getExplanationAction({ question: currentQ.question, answer: currentQ.answer });
        setExplanation(result);
    } catch (error) {
        setExplanation("Sorry, I couldn't get an explanation right now.");
    } finally {
        setIsExplanationLoading(false);
    }
  }, [isAnswered, questions, currentQuestionIndex, timer]);

  const startTimer = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          handleAnswer(null); // Automatically submit as time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [handleAnswer]);

  useEffect(() => {
    if (status === 'playing' && !isAnswered) {
      startTimer();
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [status, isAnswered, startTimer, currentQuestionIndex]);

  const handleNextQuestion = useCallback(() => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setExplanation(null);
    
    const nextIndex = currentQuestionIndex + 1;
    let nextDifficultyIndex = difficultyIndex;

    if (!isDailyChallenge && nextIndex >= questions.length && difficultyIndex < DIFFICULTIES.length - 1) {
        nextDifficultyIndex = difficultyIndex + 1;
    }
    
    setTimer(getTimeForDifficulty(DIFFICULTIES[nextDifficultyIndex]));

    if (nextIndex < questions.length) {
        setCurrentQuestionIndex(nextIndex);
    } else if (!isDailyChallenge && difficultyIndex < DIFFICULTIES.length - 1) {
        setDifficultyIndex(prev => prev + 1);
        setCurrentQuestionIndex(nextIndex);
    } else {
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        const finalResults = { score, coins, questions };
        sessionStorage.setItem('quizResults', JSON.stringify(finalResults));
        router.push('/results');
    }
  }, [currentQuestionIndex, questions, difficultyIndex, router, score, coins, isDailyChallenge]);
  
  const handlePreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setIsAnswered(false);
      setSelectedAnswer(null);
      setExplanation(null);
      
      const prevIndex = currentQuestionIndex - 1;
      let prevDifficultyIndex = difficultyIndex;

      if (!isDailyChallenge && prevIndex < difficultyIndex * QUESTIONS_PER_DIFFICULTY) {
          prevDifficultyIndex = difficultyIndex - 1;
      }
      setTimer(getTimeForDifficulty(DIFFICULTIES[prevDifficultyIndex]));
      setCurrentQuestionIndex(prevIndex);
    }
  }, [currentQuestionIndex, difficultyIndex, isDailyChallenge]);

  const useFiftyFifty = useCallback(() => {
    if (coins < 10 || lifelines.fiftyFifty <= 0) {
        toast({ title: "Not enough coins or lifelines!", variant: 'destructive' });
        return;
    }
    sounds.current.lifeline?.triggerAttackRelease('G5', '16n');
    setCoins(c => c - 10);
    setLifelines(l => ({ ...l, fiftyFifty: l.fiftyFifty - 1 }));

    const currentQ = questions[currentQuestionIndex];
    const wrongOptions = currentQ.options.filter(opt => opt !== currentQ.answer);
    const optionsToKeep = [currentQ.answer, wrongOptions[Math.floor(Math.random() * wrongOptions.length)]];
    
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex] = {
        ...currentQ,
        options: currentQ.options.map(opt => optionsToKeep.includes(opt) ? opt : `_remove_`)
    };
    setQuestions(newQuestions);
  }, [coins, lifelines.fiftyFifty, questions, currentQuestionIndex, toast]);

  const useSkip = useCallback(() => {
    if (coins < 15 || lifelines.skip <= 0) {
        toast({ title: "Not enough coins or lifelines!", variant: 'destructive' });
        return;
    }
    sounds.current.lifeline?.triggerAttackRelease('A5', '16n');
    setCoins(c => c - 15);
    setLifelines(l => ({ ...l, skip: l.skip - 1 }));
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    handleNextQuestion();
  }, [coins, lifelines.skip, handleNextQuestion, toast]);

  const useExtraTime = useCallback(() => {
    if (coins < 5 || lifelines.extraTime <= 0) {
        toast({ title: "Not enough coins or lifelines!", variant: 'destructive' });
        return;
    }
    sounds.current.lifeline?.triggerAttackRelease('B5', '16n');
    setCoins(c => c - 5);
    setLifelines(l => ({ ...l, extraTime: l.extraTime - 1 }));
    setTimer(t => t + 10);
  }, [coins, lifelines.extraTime, toast]);

  if (status === 'loading' && questions.length === 0) {
    return (
      <div className="container mx-auto p-4 flex justify-center items-center h-[calc(100vh-8rem)]">
        <Card className="w-full max-w-2xl p-8">
            <Skeleton className="h-8 w-3/4 mb-6" />
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        </Card>
      </div>
    );
  }

  if (status === 'error') {
     return (
        <div className="container mx-auto p-4 flex justify-center items-center h-[calc(100vh-8rem)]">
            <Alert variant="destructive" className="max-w-md">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                    Failed to load questions. Please check your connection and try again.
                    <Button onClick={() => router.push('/')} className="mt-4 w-full">Go Home</Button>
                </AlertDescription>
            </Alert>
        </div>
     );
  }

  const currentQ = questions[currentQuestionIndex];
  if (!currentQ) return <div className="container mx-auto p-4 text-center">Loading...</div>;
  const totalQuestions = isDailyChallenge ? questions.length : DIFFICULTIES.length * QUESTIONS_PER_DIFFICULTY;
  
  const getButtonClass = (option: string) => {
    if (!isAnswered) return 'bg-secondary hover:bg-secondary/80 text-secondary-foreground';
    if (option === currentQ.answer) return 'bg-green-500 hover:bg-green-600 text-white';
    if (option === selectedAnswer) return 'bg-red-500 hover:bg-red-600 text-white';
    return 'bg-secondary disabled:opacity-50 text-secondary-foreground';
  };

  return (
    <div className="container mx-auto p-4 animate-fade-in-down">
      <Card className="w-full max-w-3xl mx-auto shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-center mb-4 gap-4">
            <div className="flex items-center gap-2 text-lg font-bold">
              <Coins className="h-6 w-6 text-yellow-500" />
              <span>{coins}</span>
            </div>
             <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Button>
            <div className="flex items-center gap-2 text-lg font-bold">
              <Timer className="h-6 w-6 text-destructive" />
              <span>{timer}s</span>
            </div>
          </div>
          <Progress value={((currentQuestionIndex + 1) / totalQuestions) * 100} className="w-full" />
          <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
             <div className="text-center flex-1">
                <p className="text-sm text-muted-foreground">Score</p>
                <p className="text-2xl font-bold">{score}</p>
            </div>
            <div className="text-center flex-1">Question {currentQuestionIndex + 1} / {totalQuestions} ({isDailyChallenge ? "Daily Challenge" : DIFFICULTIES[difficultyIndex]})</div>
             <div className="flex-1"></div>
          </div>
        </CardHeader>
        <CardContent>
          <Card className="min-h-[150px] flex items-center justify-center p-6 text-center bg-muted/50 mb-6">
            <CardTitle className="text-xl md:text-2xl font-medium">{currentQ.question}</CardTitle>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {currentQ.type === 'Fill-in-the-blank' ? (
              <form onSubmit={(e) => { e.preventDefault(); handleAnswer(e.currentTarget.answer.value); }} className="md:col-span-2 flex gap-2">
                <input name="answer" disabled={isAnswered} className={cn("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm")} />
                <Button type="submit" disabled={isAnswered}>Submit</Button>
              </form>
            ) : (
                currentQ.options.map((option, index) => (
                    option === '_remove_' ? <div key={index} /> :
                    <Button
                        key={index}
                        onClick={() => handleAnswer(option)}
                        disabled={isAnswered}
                        className={cn('h-auto py-4 text-lg whitespace-normal justify-start text-black', getButtonClass(option))}
                    >
                        <span className="mr-4 font-bold">{String.fromCharCode(65 + index)}</span>
                        <span>{option}</span>
                    </Button>
                ))
            )}
          </div>
          
           {isAnswered && (
            <Alert className="mt-6 animate-fade-in-down">
                <Sparkles className="h-4 w-4" />
                <AlertTitle>AI Explanation</AlertTitle>
                <AlertDescription>
                    <p className="font-bold mb-2">The correct answer is: {currentQ.answer}</p>
                    {isExplanationLoading ? <Skeleton className="h-4 w-3/4" /> : explanation}
                </AlertDescription>
            </Alert>
           )}

            {isAnswered && (
                <div className="flex justify-between mt-4">
                    <Button variant="outline" onClick={handlePreviousQuestion} disabled={currentQuestionIndex === 0}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Previous
                    </Button>
                    <Button onClick={handleNextQuestion}>
                        Next
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )}

          <div className="flex justify-center gap-4 mt-8 pt-4 border-t">
            <Button variant="outline" onClick={useFiftyFifty} disabled={isAnswered || coins < 10 || lifelines.fiftyFifty <= 0 || currentQ.type !== 'MCQ'}>
              <ShieldHalf className="mr-2 h-4 w-4" /> 50-50 ({lifelines.fiftyFifty}) <span className="ml-2 font-bold text-yellow-600">-10<Coins className="inline h-3 w-3"/></span>
            </Button>
            <Button variant="outline" onClick={useSkip} disabled={isAnswered || coins < 15 || lifelines.skip <= 0}>
              <SkipForward className="mr-2 h-4 w-4" /> Skip ({lifelines.skip}) <span className="ml-2 font-bold text-yellow-600">-15<Coins className="inline h-3 w-3"/></span>
            </Button>
            <Button variant="outline" onClick={useExtraTime} disabled={isAnswered || coins < 5 || lifelines.extraTime <= 0}>
              <Timer className="mr-2 h-4 w-4" /> +10s ({lifelines.extraTime}) <span className="ml-2 font-bold text-yellow-600">-5<Coins className="inline h-3 w-3"/></span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function QuizPage() {
    return (
        <React.Suspense fallback={<div className="container mx-auto p-4 text-center">Loading...</div>}>
            <Quiz />
        </React.Suspense>
    )
}
