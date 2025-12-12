import React, { useState } from "react";
import { toast } from "sonner";
import {
  Printer,
  Download,
  CreditCard,
  Users,
  User,
  X,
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
import { IdCardData } from "./types/id-card";
import { IdCardPreview } from "./components/IdCardPreview";
import { IdCardForm } from "./components/IdCardForm";
import { BulkUpload } from "./components/BulkUpload";
import { BulkPreview } from "./components/BulkPreview";
import { Toaster } from "./components/ui/sonner";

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
  };

  const handleIssue = () => {
    if (!formData.name) {
      toast.error("성명을 입력해주세요.");
      return;
    }
    setIsPreviewOpen(true);
  };

  const handlePrint = async () => {
    if (window.electronAPI) {
      try {
        await window.electronAPI.print();
        toast.success('인쇄가 시작되었습니다.');
      } catch (error) {
        console.error('Print failed:', error);
        toast.error('인쇄 중 오류가 발생했습니다.');
      }
    } else {
      window.print();
    }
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

      if (window.electronAPI) {
        const savedPath = await window.electronAPI.saveImage(
          image,
          `id-card-${formData.name || "preview"}.jpg`
        );
        if (savedPath) {
          toast.success("JPG 이미지가 저장되었습니다.");
        }
      } else {
        const link = document.createElement("a");
        link.href = image;
        link.download = `id-card-${formData.name || "preview"}.jpg`;
        link.click();
        toast.success("JPG 이미지가 저장되었습니다.");
      }
    } catch (error) {
      console.error("Image capture failed:", error);
      toast.error("이미지 저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header
          className={`flex flex-col md:flex-row items-center justify-between mb-8 pb-6 border-b border-gray-200 ${isBulkPreviewMode ? "no-print" : ""}`}
        >
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="p-3 bg-blue-600 rounded-lg shadow-md">
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                ID Card Generator
              </h1>
              <p className="text-gray-500 text-sm">
                사원증 제작 시스템
              </p>
            </div>
          </div>
        </header>

        {/* Main Content */}
        {isBulkPreviewMode ? (
          <BulkPreview
            data={bulkData}
            onBack={() => setIsBulkPreviewMode(false)}
          />
        ) : (
          <Tabs
            defaultValue="single"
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
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              인쇄 / PDF 저장
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster />

      {/* Print Styles */}
      <style>{`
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
