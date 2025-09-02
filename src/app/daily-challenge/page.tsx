'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Lock, Zap, Clock } from 'lucide-react';
import QuizPage from '../quiz/page'; // Re-use the quiz component

export default function DailyChallengePage() {
    const [canPlay, setCanPlay] = useState<boolean | null>(null);
    const [timeLeft, setTimeLeft] = useState('');
    const router = useRouter();

    useEffect(() => {
        const lastPlayed = localStorage.getItem('dailyChallengeLastPlayed');
        if (lastPlayed) {
            const lastPlayedDate = new Date(lastPlayed);
            const now = new Date();
            const diff = now.getTime() - lastPlayedDate.getTime();
            const hoursSince = diff / (1000 * 60 * 60);

            if (hoursSince < 24) {
                setCanPlay(false);
                const nextPlayTime = new Date(lastPlayedDate.getTime() + 24 * 60 * 60 * 1000);
                
                const updateTimer = () => {
                    const now_timer = new Date();
                    const diff_timer = nextPlayTime.getTime() - now_timer.getTime();
                    if (diff_timer <= 0) {
                        setCanPlay(true);
                        clearInterval(interval);
                        return;
                    }
                    const h = Math.floor(diff_timer / (1000 * 60 * 60));
                    const m = Math.floor((diff_timer % (1000 * 60 * 60)) / (1000 * 60));
                    const s = Math.floor((diff_timer % (1000 * 60)) / 1000);
                    setTimeLeft(`${h}h ${m}m ${s}s`);
                };

                const interval = setInterval(updateTimer, 1000);
                updateTimer();
                return () => clearInterval(interval);

            } else {
                setCanPlay(true);
            }
        } else {
            setCanPlay(true);
        }
    }, []);

    const handleStartChallenge = () => {
        localStorage.setItem('dailyChallengeLastPlayed', new Date().toISOString());
        router.push('/quiz?mode=daily');
    };

    if (canPlay === null) {
        return <div className="container mx-auto p-4 text-center">Loading...</div>;
    }

    if (!canPlay) {
        return (
            <div className="container mx-auto p-4 flex justify-center items-center h-[calc(100vh-8rem)]">
                <Card className="w-full max-w-md text-center shadow-lg animate-fade-in-down">
                    <CardHeader>
                        <div className="flex justify-center items-center gap-2">
                            <Lock className="h-8 w-8 text-destructive" />
                            <CardTitle className="text-3xl font-headline">Challenge Locked</CardTitle>
                        </div>
                        <CardDescription>You have already completed the daily challenge.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Alert>
                            <Clock className="h-4 w-4" />
                            <AlertTitle>Come back later!</AlertTitle>
                            <AlertDescription>
                                Next challenge available in:
                                <p className="font-bold text-2xl text-primary mt-2">{timeLeft}</p>
                            </AlertDescription>
                        </Alert>
                        <Button onClick={() => router.push('/')} className="mt-6 w-full">Go Home</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto p-4 flex justify-center items-center h-[calc(100vh-8rem)]">
             <Card className="w-full max-w-md text-center shadow-lg animate-fade-in-down">
                <CardHeader>
                    <div className="flex justify-center items-center gap-2">
                        <Zap className="h-8 w-8 text-accent" />
                        <CardTitle className="text-3xl font-headline">Daily Challenge</CardTitle>
                    </div>
                    <CardDescription>Ready for 5 brain-teasing questions?</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-6">You only get one attempt per day. Make it count!</p>
                    <Button onClick={handleStartChallenge} size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                        Start Challenge
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
