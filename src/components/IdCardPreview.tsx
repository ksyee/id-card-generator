import React from "react";
import { User } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import logoLandscape from "../assets/25c2991e8fa93b3f186d21c2cc4dd073b25f3b55.png";
import logoPortrait from "../assets/aeebdbc01e5e7c228061d6c6b176e0ac85212887.png";
import { IdCardData } from "../types/id-card";

interface IdCardPreviewProps {
  data: IdCardData;
  containerId?: string;
}

export const IdCardPreview: React.FC<IdCardPreviewProps> = ({
  data,
  containerId = "card-container",
}) => {
  const layout = data.layout || "landscape";

  if (layout === 'portrait') {
    return (
      <div className="flex flex-col items-center justify-center p-4">
        {/* Portrait Card Container */}
        <div
          id={containerId}
          className="relative w-[320px] h-[500px] bg-white shadow-xl overflow-hidden border border-gray-200 flex flex-col items-center pt-9 pb-8 px-6 print:shadow-none print:border"
        >
          
          {/* Logo - Adjusted size and margin */}
          <div className="mb-6 w-20">
            <img src={logoPortrait} alt="Logo" className="w-full h-auto object-contain" />
          </div>

          {/* Photo Circle - Adjusted size */}
          <div className="relative mb-6">
            <div className="w-30 h-30 rounded-full border-2 border-red-600 overflow-hidden bg-white flex items-center justify-center shadow-sm">
              {data.photoUrl ? (
                <img 
                  src={data.photoUrl} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-16 h-16 text-gray-800" />
              )}
            </div>
          </div>

          {/* Details */}
          <div className="w-full flex flex-col items-center space-y-2 mb-auto">
             {/* Name/Dept */}
            {data.name && (
              <div className="text-center mb-5">
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{data.name}</h2>
                <p className="text-sm font-medium text-gray-500">{data.department}</p>
              </div>
            )}

            {/* Info Block - Left aligned with adjusted gap */}
            <div className="w-full pl-10 flex flex-col gap-2 text-sm font-semibold text-gray-700">
              <div className="flex gap-3">
                <span className="w-16 text-left text-gray-400 font-medium shrink-0">사원번호</span>
                <span className="tracking-wide">{data.employeeId || '2024001'}</span>
              </div>
              <div className="flex gap-3">
                <span className="w-16 text-left text-gray-400 font-medium shrink-0">생년월일</span>
                <span className="tracking-wide">{data.dob || '1990.01.01'}</span>
              </div>
              <div className="flex gap-3">
                <span className="w-16 text-left text-gray-400 font-medium shrink-0">연락처</span>
                <span className="tracking-wide">{data.contact || '010-1234-5678'}</span>
              </div>
            </div>
          </div>

          {/* QR Code - Adjusted position */}
          <div className="mt-4">
             <div className="border border-gray-200 p-1 bg-white rounded shadow-sm">
                <QRCodeSVG
                  value={data.employeeId || "N/A"}
                  size={56}
                  bgColor="#ffffff"
                  fgColor="#111827"
                />
             </div>
          </div>

        </div>
        <div className="mt-4 text-xs text-gray-400">
          세로형 디자인 (54 x 86 mm)
        </div>
      </div>
    );
  }

  // Landscape Design
  return (
    <div className="flex flex-col items-center justify-center p-4">
      {/* Landscape Card Container */}
      <div
        id={containerId}
        className="relative w-[500px] h-[320px] bg-white shadow-xl overflow-hidden border border-gray-200 flex flex-col p-8 print:shadow-none print:border"
      >
        
        {/* Top Section */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {data.name || '홍길동'}
            </h2>
            <p className="text-lg font-bold text-gray-600">
              {data.department || '마케팅본부'}
            </p>
          </div>
          <div className="border-2 border-gray-800 p-1 bg-white">
            <QRCodeSVG
              value={data.employeeId || "N/A"}
              size={80}
              bgColor="#ffffff"
              fgColor="#111827"
            />
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-0.5 bg-red-100 mb-6"></div>

        {/* Bottom Section */}
        <div className="flex justify-between items-end mt-auto">
          <div className="space-y-1.5 text-sm font-bold text-gray-800">
            <div className="flex items-center gap-2">
              <span className="text-gray-900 w-16 shrink-0">사원번호</span>
              <span className="text-left">{data.employeeId || '2024001'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-900 w-16 shrink-0">생년월일</span>
              <span className="text-left">{data.dob || '1990.01.01'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-900 w-16 shrink-0">연락처</span>
              <span className="text-left">{data.contact || '010-1234-5678'}</span>
            </div>
          </div>
          
          <div className="mb-1 w-44">
            <img src={logoLandscape} alt="Logo" className="w-full h-auto object-contain" />
          </div>
        </div>

      </div>
      <div className="mt-4 text-xs text-gray-400">
        가로형 디자인 (86 x 54 mm)
      </div>
    </div>
  );
};
