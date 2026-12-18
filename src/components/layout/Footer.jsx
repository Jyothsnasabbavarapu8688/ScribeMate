import React from 'react';
import { Link } from 'react-router-dom';
import { ScribeMateLogo } from './Navbar';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <ScribeMateLogo dark />
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              ScribeMate — An Inclusive Assistance and Volunteer Matching Platform designed to connect persons with disabilities, students, and elderly individuals with verified volunteers and consent-bound caregivers.
            </p>
            <p className="text-xs font-semibold text-teal-300">
              “Find the Right Assistance, at the Right Time.”
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3.5">Platform</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><a href="/#services" className="hover:text-white transition">Assistance Services</a></li>
              <li><a href="/#how-it-works" className="hover:text-white transition">How It Works</a></li>
              <li><a href="/#verification" className="hover:text-white transition">Volunteer Verification</a></li>
              <li><a href="/#faq" className="hover:text-white transition">FAQ & Support</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3.5">Governance & Accessibility</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/accessibility-statement" className="hover:text-white transition">Accessibility Commitment (WCAG 2.2 AA)</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition">Privacy & Data Protection</Link></li>
              <li><Link to="/terms" className="hover:text-white transition">Terms & Exam Scribe Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ScribeMate. Inclusive Assistance Platform.</p>
          <p>
            ScribeMate coordinates planned assistance and is not an emergency-response service.
          </p>
        </div>
      </div>
    </footer>
  );
}
