
import React, { useRef, useState, useEffect } from 'react';
import { ReportType } from '../types.ts';

interface CameraScannerProps {
  onClose: () => void;
  onCapture: (base64: string) => void;
  type: ReportType;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onClose, onCapture, type }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [isCapturing, setIsCapturing] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setPermissionState('granted');
    } catch (err) {
      console.error("Camera access denied:", err);
      setPermissionState('denied');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        setIsCapturing(true);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
        
        // 캡처 애니메이션 효과를 위해 지연 후 전달
        setTimeout(() => {
          onCapture(base64);
          stopCamera();
        }, 300);
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl relative">
        
        {permissionState === 'prompt' ? (
          <div className="p-10 text-center space-y-8">
            <div className={`w-24 h-24 mx-auto rounded-3xl flex items-center justify-center text-4xl shadow-xl shadow-blue-100 ${type === 'health' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'}`}>
              <i className="fas fa-shield-halved animate-pulse"></i>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-black text-slate-800">카메라 접근 권한이 필요합니다</h3>
              <p className="text-slate-500 leading-relaxed">
                리포트의 수치를 AI가 정확하게 분석하기 위해<br/>
                선명한 사진 촬영이 필요합니다.
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl text-xs text-slate-400 flex items-start gap-3 text-left">
              <i className="fas fa-info-circle mt-0.5 text-blue-500"></i>
              <span>촬영된 이미지는 분석 즉시 폐기되며, 개인정보 보호를 위해 안전하게 처리됩니다.</span>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={onClose}
                className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-bold transition-all"
              >
                취소
              </button>
              <button 
                onClick={startCamera}
                className={`flex-1 py-4 text-white rounded-2xl font-bold shadow-lg transition-all active:scale-95 ${type === 'health' ? 'bg-emerald-600 shadow-emerald-200' : 'bg-blue-600 shadow-blue-200'}`}
              >
                권한 허용하기
              </button>
            </div>
          </div>
        ) : permissionState === 'denied' ? (
          <div className="p-10 text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-red-50 text-red-500 rounded-3xl flex items-center justify-center text-3xl">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-800">카메라를 사용할 수 없습니다</h3>
              <p className="text-sm text-slate-500">브라우저 설정에서 카메라 권한을 허용하신 후 다시 시도해주세요.</p>
            </div>
            <button 
              onClick={onClose}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold"
            >
              확인
            </button>
          </div>
        ) : (
          <div className="relative aspect-[3/4] bg-black">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className={`w-full h-full object-cover transition-opacity duration-500 ${isCapturing ? 'opacity-50' : 'opacity-100'}`}
            />
            
            {/* Scanner Overlay UI */}
            <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40">
               <div className="w-full h-full border-2 border-white/50 rounded-lg relative overflow-hidden">
                 {/* Scanning Laser Line */}
                 <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_15px_#60a5fa] animate-[scan_3s_ease-in-out_infinite]"></div>
               </div>
            </div>

            {/* Controls */}
            <div className="absolute bottom-10 left-0 w-full flex items-center justify-around px-10 pointer-events-auto">
              <button 
                onClick={onClose}
                className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
              >
                <i className="fas fa-times"></i>
              </button>
              <button 
                onClick={capturePhoto}
                className="group relative w-20 h-20 bg-white rounded-full p-1 shadow-2xl active:scale-90 transition-all"
              >
                <div className={`w-full h-full rounded-full border-4 ${type === 'health' ? 'border-emerald-600' : 'border-blue-600'}`}></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-14 h-14 bg-slate-100 rounded-full group-hover:scale-105 transition-transform"></div>
                </div>
              </button>
              <div className="w-12"></div> {/* Spacer for balance */}
            </div>

            <div className="absolute top-6 left-0 w-full text-center">
              <span className="bg-black/50 backdrop-blur-md text-white text-[10px] font-bold px-4 py-2 rounded-full uppercase tracking-[0.2em]">
                {type === 'health' ? 'Health Report Scanner' : 'Insurance Policy Scanner'}
              </span>
            </div>
          </div>
        )}
        
        <canvas ref={canvasRef} className="hidden" />
      </div>
      
      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          50% { transform: translateY(400px); }
          100% { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default CameraScanner;
