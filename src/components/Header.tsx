import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

export default function Header() {
  return (
    <header className="w-full bg-background border-b border-primary/10">
      <div className="max-w-[100rem] mx-auto px-8 py-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" />
            <span className="font-heading text-3xl text-primary">
              प्रगति ट्रैकर
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              to="/" 
              className="font-paragraph text-base text-primary hover:opacity-70 transition-opacity"
            >
              होम
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
