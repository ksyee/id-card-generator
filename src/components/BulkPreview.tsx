import React, { useState } from "react";
import { ArrowLeft, Download, Image as ImageIcon } from "lucide-react";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { IdCardData } from "../types/id-card";
import { IdCardPreview } from "./IdCardPreview";
import { Button } from "./ui/button";

interface BulkPreviewProps {
  data: IdCardData[];
  onBack: () => void;
}

export const BulkPreview: React.FC<BulkPreviewProps> = ({ data, onBack }) => {
  const [isSavingImages, setIsSavingImages] = useState(false);

  const handleDownloadBulkImages = async () => {
    if (!window.electronAPI?.saveImagesBatch) {
      toast.error("Electron 환경에서만 폴더 선택 저장을 지원합니다.");
      return;
    }

    setIsSavingImages(true);
    const items: { dataUrl: string; fileName: string }[] = [];

    try {
      for (let index = 0; index < data.length; index += 1) {
        const element = document.getElementById(`card-container-${index}`);
        if (!element) continue;

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        });

      const image = canvas.toDataURL("image/jpeg", 1.0);
        const safeName = String(data[index].name || "").trim() || `card-${index + 1}`;
        const safeId = String(data[index].employeeId || "").trim() || `id-${index + 1}`;
        const fileName = `${safeName}_${safeId}.jpg`;

        items.push({ dataUrl: image, fileName });
      }

      if (items.length === 0) {
        toast.error("저장할 카드를 찾지 못했습니다.");
        return;
      }

      const savedDir = await window.electronAPI.saveImagesBatch(items);
      if (savedDir) {
        toast.success("선택한 폴더에 JPG가 저장되었습니다.");
      } else {
        toast.info("저장이 취소되었습니다.");
      }
    } catch (error) {
      console.error("JPG 일괄 저장 실패:", error);
      toast.error("JPG 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSavingImages(false);
    }
  };

  const handleDownloadBulkPdf = async () => {
    const element = document.getElementById("bulk-grid");
    if (!element) return;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: canvas.width >= canvas.height ? "landscape" : "portrait",
      unit: "px",
      format: [canvas.width, canvas.height],
    });

    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save("bulk-id-cards.pdf");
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
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleDownloadBulkImages}
            size="sm"
            className="gap-2"
            disabled={isSavingImages}
          >
            {isSavingImages ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <ImageIcon className="w-4 h-4" />
            )}
            JPG 일괄 저장
          </Button>
          <Button onClick={handleDownloadBulkPdf} size="sm" className="gap-2" disabled={isSavingImages}>
            <Download className="w-4 h-4" />
            PDF 저장
          </Button>
        </div>
      </div>

      <div
        id="bulk-grid"
        className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center print:block print:space-y-0 relative"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}
      >
        {data.map((item, index) => (
          <div
            key={index}
            className="flex justify-center print:inline-block print:w-[50%] print:float-left print:mb-4 print:break-inside-avoid"
            style={{
              minWidth: item.layout === "portrait" ? "320px" : "480px",
            }}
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
