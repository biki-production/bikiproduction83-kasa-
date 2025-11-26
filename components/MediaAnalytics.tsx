
import React from 'react';
import { AnalyticsData } from '../types';
import Spinner from './Spinner';
import { InsightIcon, MetricIcon, SummaryIcon, RefreshIcon } from './icons';

interface MediaAnalyticsProps {
  analyticsData: AnalyticsData | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const AnalyticsCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-gray-800/70 p-5 rounded-xl border border-gray-700/50">
        <div className="flex items-center gap-3 mb-3">
            {icon}
            <h4 className="text-md font-semibold text-gray-200">{title}</h4>
        </div>
        <div className="text-gray-400 text-sm space-y-2">
            {children}
        </div>
    </div>
);

const MediaAnalytics: React.FC<MediaAnalyticsProps> = ({ analyticsData, isLoading, error, onRetry }) => {
  return (
    <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-5">AI-Powered Analytics</h3>
      
      {isLoading && (
        <div className="flex flex-col items-center justify-center h-48">
          <Spinner />
          <p className="mt-4 text-gray-400">Analyzing media with Gemini...</p>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center justify-center h-48 text-center bg-red-900/20 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400">{error}</p>
          <button 
            onClick={onRetry}
            className="mt-4 flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-colors"
          >
            <RefreshIcon className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && analyticsData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnalyticsCard title="Content Summary" icon={<SummaryIcon className="w-5 h-5 text-indigo-400" />}>
                <p>{analyticsData.summary}</p>
            </AnalyticsCard>
            
            <AnalyticsCard title="Engagement Insights" icon={<InsightIcon className="w-5 h-5 text-indigo-400" />}>
                <ul className="list-disc list-inside space-y-1">
                    {analyticsData.engagementInsights.map((insight, index) => (
                        <li key={index}>{insight}</li>
                    ))}
                </ul>
            </AnalyticsCard>

            <AnalyticsCard title="Performance Metrics" icon={<MetricIcon className="w-5 h-5 text-indigo-400" />}>
                <ul className="list-disc list-inside space-y-1">
                    {analyticsData.performanceMetrics.map((metric, index) => (
                        <li key={index}>{metric}</li>
                    ))}
                </ul>
            </AnalyticsCard>
        </div>
      )}
    </div>
  );
};

export default MediaAnalytics;
