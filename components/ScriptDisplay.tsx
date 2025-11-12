
import React, { useState, useEffect } from 'react';
import { ScriptData } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { Spinner } from './ui/Spinner';

interface ScriptDisplayProps {
  initialScript: ScriptData;
  onConfirm: (script: ScriptData) => void;
  onRegenerate: () => void;
  isLoading: boolean;
  error: string | null;
}

const ScriptDisplay: React.FC<ScriptDisplayProps> = ({ initialScript, onConfirm, onRegenerate, isLoading, error }) => {
  const [script, setScript] = useState<ScriptData>(initialScript);

  useEffect(() => {
    setScript(initialScript);
  }, [initialScript]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>, field: keyof ScriptData) => {
    setScript(prev => ({ ...prev, [field]: e.target.value }));
  };

  const scriptSections: { key: keyof ScriptData; label: string; duration: string; emoji: string }[] = [
    { key: 'hook', label: 'Hook', duration: '0-5s', emoji: '🪝' },
    { key: 'demo', label: 'Demo Sản phẩm', duration: '5-15s', emoji: '📸' },
    { key: 'review', label: 'Cảm nhận thật', duration: '15-25s', emoji: '💬' },
    { key: 'cta', label: 'Kêu gọi hành động (CTA)', duration: '25-30s', emoji: '🎯' },
  ];

  return (
    <div className="max-w-4xl mx-auto bg-gray-800 p-8 rounded-lg shadow-2xl">
      <h2 className="text-2xl font-bold text-center mb-6 text-indigo-400">Kịch bản của bạn đã sẵn sàng!</h2>
      <p className="text-center text-gray-400 mb-8">Chỉnh sửa lại nội dung nếu cần, sau đó AI sẽ tạo hình ảnh minh họa cho từng cảnh.</p>

      <div className="space-y-6">
        {scriptSections.map(({ key, label, duration, emoji }) => (
          <div key={key}>
            <label htmlFor={key} className="flex items-center text-lg font-medium text-gray-300 mb-2">
              <span className="text-2xl mr-3">{emoji}</span>
              {label} <span className="text-sm text-gray-500 ml-2">({duration})</span>
            </label>
            <textarea
              id={key}
              value={script[key]}
              onChange={(e) => handleChange(e, key)}
              rows={4}
              className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        ))}
      </div>
      
      {error && (
        <div className="mt-6 text-red-400 text-sm p-3 bg-red-900/50 rounded-md">
            {error}
        </div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <button
          onClick={onRegenerate}
          disabled={isLoading}
          className="w-full flex justify-center items-center py-3 px-4 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Đang tạo lại...' : 'Tạo lại kịch bản khác'}
        </button>
        <button
          onClick={() => onConfirm(script)}
          disabled={isLoading}
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? <Spinner /> : <><SparklesIcon className="h-5 w-5 mr-2" /> Tạo các cảnh minh họa</>}
        </button>
      </div>
    </div>
  );
};

export default ScriptDisplay;
