import React from 'react';
import { Shield, Target, Users, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function LandingPage() {
  return (
    <div className="flex-grow flex flex-col">
      {/* Notice Section */}
      <div className="bg-yellow-50 border-b border-yellow-100 px-4 py-2 text-center text-xs text-yellow-800 font-bold uppercase tracking-widest z-20">
        Note: The displayed company content on this page is editable placeholder content for demonstration.
      </div>

      {/* Hero Section */}
      <section className="flex-grow bg-white flex items-center px-4 sm:px-6 lg:px-12 py-16 lg:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="z-10 relative">
            <span className="inline-block px-3 py-1 bg-red-50 text-[#E31837] text-xs font-bold uppercase tracking-widest rounded-full mb-6 border border-red-100">
              Candidate Assessment Portal
            </span>
            <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-[1.1] mb-6">
              Precision in every <span className="text-[#E31837]">career</span> move.
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed mb-8 max-w-md">
              Secure candidate testing environment for technical, behavioral, and cognitive assessment modules. Designed for the next generation of automotive leaders.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <Button 
                variant="secondary" 
                size="lg" 
                onClick={() => document.querySelector<HTMLButtonElement>('header button')?.click()}
              >
                Take Test
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="outline" size="lg">
                Portal Demo
              </Button>
            </div>
          </div>
          
          <div className="relative hidden lg:block z-10">
            <div className="w-full aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black opacity-10"></div>
              <div className="absolute bottom-8 left-8 flex items-end space-x-2">
                <div className="w-1 h-12 bg-[#E31837]"></div>
                <div className="w-1 h-8 bg-gray-300"></div>
                <div className="w-1 h-16 bg-gray-400"></div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center opacity-20">
                <div className="w-32 h-32 rounded-full border-8 border-gray-300"></div>
                <div className="mt-4 w-48 h-2 bg-gray-300 rounded"></div>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 bg-[#E31837] text-white p-6 shadow-xl rounded-sm">
              <p className="text-3xl font-bold">30+</p>
              <p className="text-[10px] uppercase font-semibold tracking-widest opacity-90 mt-1">Years of Legacy</p>
            </div>
          </div>
        </div>
        
        {/* Asymmetrical background shape */}
        <div className="absolute right-0 top-0 w-[45%] h-full bg-gray-50 -z-0 skew-x-[-12deg] translate-x-20 hidden lg:block"></div>
      </section>

      {/* Features / Legacy / About Grid */}
      <section className="bg-gray-100 py-16 px-4 sm:px-6 lg:px-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white p-8 rounded-sm border border-gray-200 shadow-sm transition-transform hover:-translate-y-1 duration-300">
            <div className="w-10 h-1 bg-[#E31837] mb-6"></div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3">About Honda Cars India</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              A subsidiary of the Japanese conglomerate Honda Motor Co., Ltd, delivering excellence in mobility solutions since 1995. We are committed to delivering joy and freedom of mobility.
            </p>
            <div className="flex items-center text-xs font-bold text-gray-900 uppercase tracking-wider">
              <Shield className="h-4 w-4 text-[#E31837] mr-2" />
              Uncompromising Quality
            </div>
          </div>

          <div className="bg-white p-8 rounded-sm border border-gray-200 shadow-sm transition-transform hover:-translate-y-1 duration-300">
            <div className="w-10 h-1 bg-gray-900 mb-6"></div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3">Our Legacy</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              Built on the philosophy of 'The Power of Dreams,' we've transformed the Indian premium car market with iconic models. Decades of engineering mastery.
            </p>
            <div className="flex items-center text-xs font-bold text-gray-900 uppercase tracking-wider">
              <Target className="h-4 w-4 text-gray-900 mr-2" />
              Relentless Pursuit
            </div>
          </div>

          <div className="bg-white p-8 rounded-sm border border-gray-200 shadow-sm transition-transform hover:-translate-y-1 duration-300">
            <div className="w-10 h-1 bg-[#E31837] mb-6"></div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3">Why Join Us</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              We foster a culture of respect, diversity, and innovation. Every candidate is a potential partner in our journey. Continuous learning opportunities await.
            </p>
            <div className="flex items-center text-xs font-bold text-gray-900 uppercase tracking-wider">
              <Users className="h-4 w-4 text-[#E31837] mr-2" />
              Collaborative Culture
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
