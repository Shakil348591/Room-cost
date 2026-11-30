import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';

export default function Header() {
  return (
    <header className="w-full bg-blue-100 border-b border-blue-200">
      <div className="max-w-[100rem] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <span className="font-paragraph text-lg font-semibold text-gray-800">
            Hostel Room Expenses
          </span>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
              R
            </div>
            <Menu className="w-6 h-6 text-gray-700 cursor-pointer" />
          </div>
        </div>
      </div>
    </header>
  );
}
