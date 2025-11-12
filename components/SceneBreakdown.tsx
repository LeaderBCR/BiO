import React, { useState, useMemo } from 'react';
import { Scene } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface SceneBreakdownProps {
  scenes: Scene[];
  fullVoiceOver: string | null;
  onRestart: () => void;
}

const sceneDetails: { [key: string]: { emoji: string; duration: string } } = {
  'Hook': { emoji: '🪝', duration: '0-5s' },
  'Demo': { emoji: '📸', duration: '5-15s' },
  'Review': { emoji: '💬', duration: '15-25s' },
  'CTA': { emoji: '🎯', duration: '25-30s' },
};

const SceneBreakdown: React.FC<SceneBreakdownProps> = ({ scenes, fullVoiceOver, onRestart }) => {
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates({ ...copiedStates, [id]: true });
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleDownload = (base64Image: string, title: string, index: number) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64Image}`;
    const safeTitle = title.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
    link.download = `ChungAI_Scene_${index + 1}_${safeTitle}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="max-w-4xl mx-auto bg-gray-800 p-8 rounded-lg shadow-2xl">
      <h2 className="text-3xl font-bold text-center mb-4 text-indigo-400">Video Storyboard của bạn đã hoàn tất!</h2>
      <p className="text-center text-gray-400 mb-10">Đây là storyboard hoàn chỉnh được AI tạo ra, bao gồm hình ảnh, lời thoại và gợi ý prompt video cho từng cảnh.</p>
      
      {fullVoiceOver && (
        <div className="mb-10 bg-gray-900/50 p-6 rounded-lg relative">
            <h3 className="text-xl font-semibold mb-3 text-indigo-300 flex items-center">
                <span className="text-2xl mr-3">🎙️</span>
                Gợi ý Lời thoại đầy đủ
            </h3>
            <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{fullVoiceOver}</p>
            <button
                onClick={() => copyToClipboard(fullVoiceOver, 'fullVoiceOver')}
                className="absolute top-4 right-4 p-2 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
                aria-label="Sao chép lời thoại"
            >
                {copiedStates['fullVoiceOver'] ? 'Đã chép!' : <ClipboardIcon className="w-5 h-5 text-gray-300" />}
            </button>
        </div>
      )}

      <div className="space-y-6">
        {scenes.map((scene, index) => {
          const formattedPrompt = useMemo(() => {
            try {
                const parsed = JSON.parse(scene.universalVideoPrompt);
                return JSON.stringify(parsed, null, 2);
            } catch (e) {
                return scene.universalVideoPrompt;
            }
          }, [scene.universalVideoPrompt]);

          return (
            <div key={index} className="bg-gray-900/50 p-6 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="w-full">
                <img 
                  src={`data:image/png;base64,${scene.image}`} 
                  alt={`Scene ${index + 1}: ${scene.title}`} 
                  className="rounded-lg shadow-lg w-full object-cover aspect-[9/16]"
                />
                 <button
                  onClick={() => handleDownload(scene.image, scene.title, index)}
                  className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-700 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-colors"
                  aria-label={`Tải ảnh cho cảnh ${scene.title}`}
                >
                  <DownloadIcon className="w-4 h-4" />
                  Tải ảnh xuống
                </button>
              </div>
              <div className="w-full flex flex-col h-full">
                <h4 className="text-xl font-bold text-indigo-400 flex items-center mb-2">
                  <span className="text-2xl mr-3">{sceneDetails[scene.title]?.emoji || '🎬'}</span>
                  {scene.title}
                  <span className="text-sm text-gray-500 ml-2">({sceneDetails[scene.title]?.duration})</span>
                </h4>
                <p className="text-gray-300 mb-4 flex-grow">{scene.description}</p>
                
                <div className="mt-auto">
                  <label className="block text-sm font-medium text-gray-400 mb-1">Gợi ý Prompt Video (JSON)</label>
                  <div className="relative">
                    <pre className="text-sm bg-gray-800 p-3 rounded-md text-gray-300 whitespace-pre-wrap break-words font-sans max-h-48 overflow-y-auto">
                      {formattedPrompt}
                    </pre>
                    <button
                      onClick={() => copyToClipboard(formattedPrompt, `prompt-${index}`)}
                      className="absolute top-2 right-2 p-2 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
                      aria-label="Sao chép prompt video"
                    >
                      {copiedStates[`prompt-${index}`] ? 'Đã chép!' : <ClipboardIcon className="w-5 h-5 text-gray-300" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

       <div className="mt-10 text-center">
          <button
            onClick={onRestart}
            className="inline-flex items-center justify-center py-3 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-colors"
          >
            <SparklesIcon className="h-5 w-5 mr-2" />
            Tạo một video khác
          </button>
      </div>

    </div>
  );
};

export default SceneBreakdown;