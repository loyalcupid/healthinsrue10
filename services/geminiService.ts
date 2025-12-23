
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, FileData } from "../types.ts";

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    health: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        summary: { type: Type.STRING },
        metrics: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              value: { type: Type.STRING },
              status: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        },
        predictions: { type: Type.ARRAY, items: { type: Type.STRING } },
        precautions: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    insurance: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        currentCoverageScore: { type: Type.NUMBER },
        missingCoverages: { type: Type.ARRAY, items: { type: Type.STRING } },
        gaps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              currentStatus: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              priority: { type: Type.STRING }
            }
          }
        },
        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    }
  },
  required: ["health", "insurance"]
};

export const analyzeReports = async (
  healthFiles: FileData[],
  insuranceFiles: FileData[]
): Promise<AnalysisResult> => {
  // 호출 시점에 인스턴스를 생성하여 환경 변수 로드 타이밍 문제 해결
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";

  const parts: any[] = [
    { text: `당신은 대한민국 전문 의료 분석가이자 보험 리모델링 전문가입니다.
    제공된 모든 파일(이미지 및 PDF)의 텍스트와 수치를 정밀하게 추출하여 분석하세요.
    
    [핵심 업무]
    1. 건강검진 결과 분석: 혈압, 혈당, 콜레스테롤 등 주요 수치를 읽고 한국 기준의 정상 여부를 판정하세요.
    2. 건강 위험 예측: 추출된 수치를 바탕으로 향후 10년 내 발생 확률이 높은 질병(예: 당뇨병, 심혈관 질환)을 예측하세요.
    3. 보험 증권 분석: 현재 가입된 보험의 '보장 내용'과 '가입 금액'을 파악하세요.
    4. 매칭 및 제안: 예측된 건강 위험에 대비해 현재 보험의 보장이 충분한지(암, 뇌질환, 심장질환 진단비 등) 비교하고, 부족한 담보와 보완책을 제시하세요.
    
    [응답 규칙]
    - 반드시 한국어로 답변하세요.
    - JSON 구조를 엄격히 따르며, 수치가 없는 항목은 공백으로 두지 말고 가능한 분석을 수행하세요.
    - 분석할 데이터가 부족하다면, 일반적인 건강 상식보다는 '추가 자료가 필요함'을 명시하되 분석 가능한 부분은 최대한 수행하세요.` }
  ];

  healthFiles.forEach(f => {
    parts.push({
      inlineData: { data: f.base64, mimeType: f.type }
    });
  });

  insuranceFiles.forEach(f => {
    parts.push({
      inlineData: { data: f.base64, mimeType: f.type }
    });
  });

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      thinkingConfig: { thinkingBudget: 2048 }
    }
  });

  if (!response.text) {
    throw new Error("AI 분석 결과가 없습니다. 파일의 해상도를 확인하고 다시 시도해주세요.");
  }

  try {
    return JSON.parse(response.text) as AnalysisResult;
  } catch (e) {
    console.error("JSON Parsing Error:", response.text);
    throw new Error("분석 결과를 처리하는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  }
};
