import React, { useState, useCallback } from 'react';
import ProductForm from './components/ProductForm';
import ScriptDisplay from './components/ScriptDisplay';
import SceneBreakdown from './components/SceneBreakdown';
import { ProductData, ScriptData, Scene } from './types';
import { generateScript, generateScenes } from './services/geminiService';

type AppState = 'FORM' | 'SCRIPT' | 'SCENES';

function App() {
  const [appState, setAppState] = useState<AppState>('FORM');
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [script, setScript] = useState<ScriptData | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [fullVoiceOver, setFullVoiceOver] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScriptGeneration = useCallback(async (data: ProductData) => {
    setIsLoading(true);
    setError(null);
    setProductData(data);
    try {
      const generatedScript = await generateScript(data);
      setScript(generatedScript);
      setAppState('SCRIPT');
    } catch (e: any) {
      setError(e.message || 'Đã có lỗi xảy ra khi tạo kịch bản.');
      setAppState('FORM'); // Stay on form if error
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRegenerateScript = useCallback(async () => {
    if (!productData) return;
    setIsLoading(true);
    setError(null);
    try {
      const generatedScript = await generateScript(productData);
      setScript(generatedScript);
    } catch (e: any) {
      setError(e.message || 'Đã có lỗi xảy ra khi tạo lại kịch bản.');
    } finally {
      setIsLoading(false);
    }
  }, [productData]);

  const handleSceneGeneration = useCallback(async (confirmedScript: ScriptData) => {
    if (!productData) {
        setError("Lỗi: Dữ liệu sản phẩm không tồn tại.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setScript(confirmedScript); // Save edited script
    try {
      const result = await generateScenes(confirmedScript, productData);
      setScenes(result.scenes);
      setFullVoiceOver(result.fullVoiceOver);
      setAppState('SCENES');
    } catch (e: any) {
      setError(e.message || 'Đã có lỗi xảy ra khi tạo hình ảnh minh họa.');
      setAppState('SCRIPT'); // Stay on script display if error
    } finally {
      setIsLoading(false);
    }
  }, [productData]);
  
  const handleRestart = () => {
      setAppState('FORM');
      setProductData(null);
      setScript(null);
      setScenes([]);
      setFullVoiceOver(null);
      setError(null);
      setIsLoading(false);
  }

  const renderContent = () => {
    switch (appState) {
      case 'SCRIPT':
        return (
          script && (
            <ScriptDisplay
              initialScript={script}
              onConfirm={handleSceneGeneration}
              onRegenerate={handleRegenerateScript}
              isLoading={isLoading}
              error={error}
            />
          )
        );
      case 'SCENES':
        return <SceneBreakdown scenes={scenes} fullVoiceOver={fullVoiceOver} onRestart={handleRestart} />;
      case 'FORM':
      default:
        return (
          <ProductForm
            onSubmit={handleScriptGeneration}
            isLoading={isLoading}
            error={error}
          />
        );
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      <header className="py-6">
        <h1 className="text-4xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
          Nổ Đơn AFF với Chung AI
        </h1>
        <p className="text-center text-gray-400 mt-2">Trợ lý AI giúp bạn tạo video affiliate marketing chuyển đổi cao.</p>
      </header>
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>
      <footer className="text-center py-4 text-gray-600 text-sm">
        <p>Powered by Chung AI - 0901611777</p>
      </footer>
    </div>
  );
}

export default App;