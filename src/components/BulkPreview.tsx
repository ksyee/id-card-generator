import React from "react";
import { Printer, ArrowLeft } from "lucide-react";
import { IdCardData } from "../types/id-card";
import { IdCardPreview } from "./IdCardPreview";
import { Button } from "./ui/button";

interface BulkPreviewProps {
  data: IdCardData[];
  onBack: () => void;
}

export const BulkPreview: React.FC<BulkPreviewProps> = ({ data, onBack }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print bg-white p-4 rounded-lg shadow-sm border mb-4 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack} size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            다시 업로드
          </Button>
          <h2 className="text-lg font-semibold">
            총 {data.length}개의 ID 카드 생성됨
          </h2>
        </div>
        <Button onClick={handlePrint}>
          <Printer className="w-4 h-4 mr-2" />
          일괄 인쇄
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8 print:block print:space-y-0">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex justify-center print:inline-block print:w-[50%] print:float-left print:mb-4 print:break-inside-avoid"
          >
            <div className="scale-90 origin-top">
              <IdCardPreview data={item} containerId={`card-container-${index}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Print Styles for Grid */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: white;
          }
          /* Ensure layout for print */
          .print\\:block {
            display: block !important;
          }
          .print\\:inline-block {
            display: inline-block !important;
          }
          .print\\:w-\\[50\\%\\] {
            width: 50% !important;
          }
          .print\\:float-left {
            float: left !important;
          }
          .print\\:mb-4 {
            margin-bottom: 1rem !important;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
};
