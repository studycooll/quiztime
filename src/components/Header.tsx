import Link from 'next/link';
import { Bot } from 'lucide-react';
import { ThemeSwitcher } from './ThemeSwitcher';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="flex items-center gap-2 mr-auto">
          <Bot className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg font-headline">QuizTime</span>
        </Link>
        <ThemeSwitcher />
      </div>
    </header>
  );
}
