import React from 'react';
import { Shield } from 'lucide-react';

export function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <div className="bg-white p-8 rounded-sm border border-gray-200 shadow-sm">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Privacy Notice</h1>
        </div>
        
        <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
          <p>
            <strong>Last Updated:</strong> {new Date().toLocaleDateString()}
          </p>
          <p>
            This is a placeholder for the organization's official privacy and data protection policy.
          </p>
          <h2 className="text-lg font-bold text-gray-900 mt-6">1. Data Collection</h2>
          <p>
            We collect candidate assessment information solely for evaluation purposes. This may include names, references, and assessment scores.
          </p>
          
          <h2 className="text-lg font-bold text-gray-900 mt-6">2. Data Retention (TODO)</h2>
          <p>
            {/* TODO [DATA_PRIVACY]: Detail specific retention timelines here (e.g., 90 days after assessment completion). */}
            Candidate data will be securely retained for the duration of the evaluation period and then anonymized or deleted according to standard HR compliance rules.
          </p>

          <h2 className="text-lg font-bold text-gray-900 mt-6">3. Security</h2>
          <p>
            All assessment submissions are encrypted in transit. Assessment administrators are required to authenticate using secure identity providers.
          </p>
        </div>
      </div>
    </div>
  );
}
