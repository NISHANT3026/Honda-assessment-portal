import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 px-4 sm:px-6 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:space-x-6">
        <span className="text-xs font-medium">&copy; {new Date().getFullYear()} Honda Cars India Ltd. (Placeholder)</span>
        <div className="hidden sm:block h-3 w-[1px] bg-gray-700"></div>
        <Link to="/privacy" className="text-[10px] uppercase hover:text-white transition-colors tracking-widest">Privacy Policy</Link>
        <Link to="/support" className="text-[10px] uppercase hover:text-white transition-colors tracking-widest">Candidate Support</Link>
      </div>
      <div className="flex items-center space-x-4">
        <div className="w-6 h-6 rounded-full border border-gray-700 flex items-center justify-center hover:border-[#E31837] cursor-pointer group transition-colors">
          <div className="w-2 h-2 bg-gray-700 group-hover:bg-[#E31837] transition-colors rounded-sm"></div>
        </div>
        <div className="w-6 h-6 rounded-full border border-gray-700 flex items-center justify-center hover:border-[#E31837] cursor-pointer group transition-colors">
          <div className="w-2 h-2 bg-gray-700 group-hover:bg-[#E31837] transition-colors rounded-sm"></div>
        </div>
      </div>
    </footer>
  );
}
