
import React, { useRef, useState } from 'react';
import { FileData, ReportType } from '../types.ts';
import CameraScanner from './CameraScanner.tsx';

interface UploaderProps {
  label: string;
  icon: string;
  type: ReportType;
  onFilesSelected: (files: FileData[]) => void;
  files: FileData[];
}

const Uploader: React.FC<UploaderProps> = ({ label, icon, type, onFilesSelected, files }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showScanner, setShowScanner] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newFiles: FileData[] = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const base64 = await fileToBase64(file);
      newFiles.push({ base64, type: file.type });
    }
    onFilesSelected([...files, ...newFiles]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleCapture = (base64: string) => {
    onFilesSelected([...files, { base64, type: 'image/jpeg' }]);
    setShowScanner(false);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center transition-all hover:shadow-md">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transform -rotate-3 transition-transform hover:rotate-0 ${type === 'health' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
        <i className={`fas ${icon} text-2xl`}></i>
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-1">{label}</h3>
      <p className="text-sm text-slate-400 text-center mb-6">
        이미지, PDF 또는 직접 촬영
      </p>

      <div className="w-full grid grid-cols-2 gap-3">
        <button
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center justify-center py-4 px-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl font-bold text-xs transition-all border border-slate-100 gap-2"
        >
          <i className="fas fa-folder-open text-lg"></i>
          파일 찾기
        </button>
        <button
          onClick={() => setShowScanner(true)}
          className={`flex flex-col items-center justify-center py-4 px-2 rounded-2xl font-bold text-xs transition-all text-white gap-2 shadow-lg ${
            type === 'health' 
              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' 
              : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'
          }`}
        >
          <i className="fas fa-camera text-lg"></i>
          직접 촬영
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {files.length > 0 && (
        <div className="mt-6 w-full pt-6 border-t border-slate-50">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">분석 대기 파일 ({files.length})</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {files.map((f, idx) => (
              <div key={idx} className="relative group">
                {f.type === 'application/pdf' ? (
                  <div className="w-14 h-14 bg-red-50 text-red-500 flex items-center justify-center rounded-xl border border-red-100">
                    <i className="fas fa-file-pdf text-xl"></i>
                  </div>
                ) : (
                  <img 
                    src={`data:${f.type};base64,${f.base64}`} 
                    className="w-14 h-14 object-cover rounded-xl border border-slate-100 shadow-sm"
                    alt="preview"
                  />
                )}
                <button 
                  onClick={() => onFilesSelected(files.filter((_, i) => i !== idx))}
                  className="absolute -top-2 -right-2 bg-slate-900 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] z-10 opacity-0 group-hover:opacity-100 transition-all shadow-md"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showScanner && (
        <CameraScanner 
          onClose={() => setShowScanner(false)} 
          onCapture={handleCapture}
          type={type}
        />
      )}
    </div>
  );
};

export default Uploader;
