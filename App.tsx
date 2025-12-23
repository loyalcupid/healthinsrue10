
import React, { useState } from 'react';
import Uploader from './components/Uploader.tsx';
import ResultDashboard from './components/ResultDashboard.tsx';
import { analyzeReports } from './services/geminiService.ts';
import { AnalysisResult, FileData } from './types.ts';

const App: React.FC = () => {
  const [healthFiles, setHealthFiles] = useState<FileData[]>([]);
  const [insuranceFiles, setInsuranceFiles] = useState<FileData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingMessages = [
    "건강 리포트의 수치를 읽어오고 있습니다...",
    "주요 건강 지표를 정밀 분석 중입니다...",
    "보험 보장 범위를 꼼꼼하게 살피고 있습니다...",
    "건강 예측 결과와 보험 담보를 대조하는 중입니다...",
    "최적의 보험 리모델링 제안서를 작성하고 있습니다..."
  ];

  const handleReset = () => {
    setResult(null);
    setHealthFiles([]);
    setInsuranceFiles([]);
    setError(null);
  };

  const handleStartAnalysis = async () => {
    if (healthFiles.length === 0 && insuranceFiles.length === 0) {
      alert("최소 하나의 리포트를 업로드해주세요.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setLoadingStep(0);
    
    const loadingInterval = setInterval(() => {
      setLoadingStep(prev => (prev + 1) % loadingMessages.length);
    }, 2500);

    try {
      const analysis = await analyzeReports(healthFiles, insuranceFiles);
      setResult(analysis);
    } catch (err: any) {
      console.error(err);
      // API 키 누락 관련 에러 메시지 커스터마이징
      if (err.message?.includes("API Key") || !process.env.API_KEY) {
        setError("API 키가 설정되지 않았습니다. Vercel 프로젝트 설정(Settings > Environment Variables)에서 'API_KEY'를 추가하고 다시 배포해주세요.");
      } else {
        setError(err.message || "분석 중 오류가 발생했습니다. 선명한 파일을 업로드하거나 다시 시도해주세요.");
      }
    } finally {
      clearInterval(loadingInterval);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center text-white">
              <i className="fas fa-shield-heart"></i>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">MediGuard AI</h1>
          </div>
          {result && !isAnalyzing && (
            <button 
              onClick={handleReset}
              className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              초기화
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {!result && !isAnalyzing ? (
          <div className="space-y-12 py-8 animate-in slide-in-from-bottom-4 duration-700">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                당신의 건강에 딱 맞는 <br/>
                <span className="text-blue-600">보험을 디자인하세요</span>
              </h2>
              <p className="text-slate-500 text-lg">
                건강검진 결과와 보험 리포트를 AI가 분석하여 <br className="hidden md:block"/>
                부족한 보장을 찾아내고 질병을 예측해드립니다.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Uploader 
                label="건강검진 리포트" 
                icon="fa-notes-medical" 
                type="health"
                files={healthFiles}
                onFilesSelected={setHealthFiles}
              />
              <Uploader 
                label="보험 분석 리포트" 
                icon="fa-file-invoice-dollar" 
                type="insurance"
                files={insuranceFiles}
                onFilesSelected={setInsuranceFiles}
              />
            </div>

            {error && (
              <div className="max-w-xl mx-auto bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 text-center space-y-3">
                <div className="flex items-center justify-center gap-2 font-bold">
                  <i className="fas fa-exclamation-triangle text-xl"></i>
                  <span>분석을 시작할 수 없습니다</span>
                </div>
                <p className="text-sm opacity-90 leading-relaxed whitespace-pre-wrap">{error}</p>
              </div>
            )}

            <div className="flex justify-center pt-8">
              <button
                onClick={handleStartAnalysis}
                disabled={healthFiles.length === 0 && insuranceFiles.length === 0}
                className="group relative px-12 py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-bold text-lg shadow-2xl shadow-slate-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className="relative z-10 flex items-center gap-3">
                  AI 종합 분석 시작하기
                  <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-emerald-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              </button>
            </div>
          </div>
        ) : isAnalyzing ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-8">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-brain text-blue-600 text-2xl animate-bounce"></i>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-slate-800">분석 중...</h3>
              <p className="text-slate-500 text-lg transition-all duration-500 h-8">
                {loadingMessages[loadingStep]}
              </p>
            </div>
          </div>
        ) : (
          result && <ResultDashboard data={result} onReset={handleReset} />
        )}
      </main>
    </div>
  );
};

export default App;
