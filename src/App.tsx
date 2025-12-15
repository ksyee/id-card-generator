import React, { useState } from "react";
import { toast } from "sonner";
import {
  Download,
  CreditCard,
  Users,
  User,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "./components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import { IdCardData } from "./types/id-card";
import { IdCardPreview } from "./components/IdCardPreview";
import { IdCardForm } from "./components/IdCardForm";
import { BulkUpload } from "./components/BulkUpload";
import { BulkPreview } from "./components/BulkPreview";
import { Toaster } from "./components/ui/sonner";
import { LogoIcon } from "./components/LogoIcon";

const App: React.FC = () => {
  // Single Mode State
  const [formData, setFormData] = useState<IdCardData>({
    name: "",
    department: "",
    employeeId: "",
    dob: "",
    contact: "",
    photoUrl: null,
  });

  // Bulk Mode State
  const [bulkData, setBulkData] = useState<IdCardData[]>([]);
  const [isBulkPreviewMode, setIsBulkPreviewMode] =
    useState(false);
  const [activeTab, setActiveTab] = useState<"single" | "bulk">("single");

  // Single Preview Modal State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handleSingleChange = (
    field: keyof IdCardData,
    value: string | null,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleBulkDataLoaded = (data: IdCardData[]) => {
    setBulkData(data);
    setIsBulkPreviewMode(true);
    setActiveTab("bulk");
  };

  const handleIssue = () => {
    if (!formData.name) {
      toast.error("성명을 입력해주세요.");
      return;
    }
    setIsPreviewOpen(true);
  };

  const handleDownloadJpg = async () => {
    const element = document.getElementById("card-container");
    if (!element) {
      toast.error("카드 이미지를 찾을 수 없습니다.");
      return;
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 2, // High resolution
        useCORS: true, // Handle cross-origin images
        backgroundColor: "#ffffff",
        logging: false,
      });

      const image = canvas.toDataURL("image/jpeg", 1.0);
      const safeName = (formData.name || "").trim() || "preview";
      const safeId = (formData.employeeId || "").trim() || "id";
      const baseFileName = `${safeName}_${safeId}`;

      if (window.electronAPI) {
        const savedPath = await window.electronAPI.saveImage(
          image,
          `${baseFileName}.jpg`
        );
        if (savedPath) {
          toast.success("JPG 이미지가 저장되었습니다.");
        }
      } else {
        const link = document.createElement("a");
        link.href = image;
        link.download = `${baseFileName}.jpg`;
        link.click();
        toast.success("JPG 이미지가 저장되었습니다.");
      }
    } catch (error) {
      console.error("Image capture failed:", error);
      toast.error("이미지 저장 중 오류가 발생했습니다.");
    }
  };

  const handleDownloadPdf = async () => {
    const element = document.getElementById("card-container");
    if (!element) {
      toast.error("카드 이미지를 찾을 수 없습니다.");
      return;
    }

    try {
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

      const safeName = (formData.name || "").trim() || "preview";
      const safeId = (formData.employeeId || "").trim() || "id";
      const pdfFileName = `${safeName}_${safeId}.pdf`;

      const pdfData = pdf.output("datauristring");

      if (window.electronAPI?.savePdf) {
        const savedPath = await window.electronAPI.savePdf(pdfData, pdfFileName);
        if (savedPath) {
          toast.success("PDF가 저장되었습니다.");
          return;
        }
      }

      const pdfBlob = pdf.output("blob");
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = pdfFileName;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("PDF가 저장되었습니다.");
    } catch (error) {
      console.error("PDF 저장 실패:", error);
      toast.error("PDF 저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <div
      className="min-h-screen bg-gray-50 text-gray-900 font-sans min-w-[520px]"
      style={{ scrollbarGutter: "stable both-edges" }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header
          className={`flex flex-col items-center text-center gap-3 mb-8 pb-6 border-b border-gray-200 ${isBulkPreviewMode ? "no-print" : ""}`}
        >
          <div className="flex items-center gap-3">
            <LogoIcon className="w-14 h-14" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                ID Card Generator
              </h1>
              <p className="text-gray-500 text-sm">
                작업자 ID 카드 제작 시스템
              </p>
            </div>
          </div>
        </header>

        {/* Main Content */}
        {isBulkPreviewMode ? (
          <BulkPreview
            data={bulkData}
            onBack={() => {
              setIsBulkPreviewMode(false);
              setActiveTab("bulk");
            }}
          />
        ) : (
          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as "single" | "bulk")}
            className="space-y-6 w-full max-w-2xl mx-auto"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single" className="gap-2">
                <User className="w-4 h-4" />
                개별 발급
              </TabsTrigger>
              <TabsTrigger value="bulk" className="gap-2">
                <Users className="w-4 h-4" />
                일괄 발급 (Excel)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="single" className="space-y-4">
              <div className="space-y-6">
                <IdCardForm
                  data={formData}
                  onChange={handleSingleChange}
                />

                <Button
                  className="w-full h-14 text-lg font-bold shadow-lg"
                  size="lg"
                  onClick={handleIssue}
                >
                  <CreditCard className="w-6 h-6 mr-2" />
                  ID 카드 발급하기
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="bulk">
              <div className="w-full">
                <BulkUpload
                  onDataLoaded={handleBulkDataLoaded}
                />
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
      >
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>ID 카드 발급 미리보기</DialogTitle>
            <DialogDescription>
              아래 정보로 ID 카드를 발급하시겠습니까?
            </DialogDescription>
          </DialogHeader>

          <div
            className="flex justify-center py-6 bg-gray-50 rounded-lg"
            id="print-area-container"
          >
            <div id="print-area">
              <IdCardPreview data={formData} containerId="card-container" />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsPreviewOpen(false)}
            >
              취소
            </Button>
            <Button variant="outline" onClick={handleDownloadJpg}>
              <ImageIcon className="w-4 h-4 mr-2" />
              JPG로 저장
            </Button>
            <Button onClick={handleDownloadPdf}>
              <Download className="w-4 h-4 mr-2" />
              PDF로 저장
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster />

      {/* Print Styles */}
      <style>{`
        :root {
          scrollbar-gutter: stable both-edges;
        }

        @media print {
          /* General print resets */
          body * {
            visibility: hidden;
          }
          
          /* Single Mode Print Logic - Only print the card inside the dialog */
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: fixed;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            z-index: 9999;
          }

          /* Hide UI elements */
          .no-print, header, .bg-blue-50, button, input, [role="dialog"] > button {
            display: none !important;
          }

          /* Page settings */
          @page {
            size: auto;
            margin: 0mm;
          }
        }
      `}</style>
    </div>
  );
};

export default App;
