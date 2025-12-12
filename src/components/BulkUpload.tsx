import React, { useRef, useState } from "react";
import { Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { CardLayout, IdCardData } from "../types/id-card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";

interface BulkUploadProps {
  onDataLoaded: (data: IdCardData[]) => void;
}

export const BulkUpload: React.FC<BulkUploadProps> = ({ onDataLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewData, setPreviewData] = useState<IdCardData[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [selectedLayout, setSelectedLayout] = useState<'landscape' | 'portrait'>('landscape');

  const handleLayoutChange = (val: CardLayout) => {
    setSelectedLayout(val);
    if (previewData.length > 0) {
      setPreviewData(prev => prev.map(item => ({ ...item, layout: val })));
    }
  };

  const handleDownloadTemplate = () => {
    // Create a sample workbook
    const ws = XLSX.utils.json_to_sheet([
      {
        성명: '홍길동',
        소속: '경영지원팀',
        사원번호: '2024001',
        생년월일: '1990.01.01',
        연락처: '010-1234-5678'
      },
      {
        성명: '김철수',
        소속: '개발팀',
        사원번호: '2024002',
        생년월일: '1992.05.05',
        연락처: '010-9876-5432'
      }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ID_Card_Template");
    XLSX.writeFile(wb, "ID_Card_Template.xlsx");
    toast.success("템플릿이 다운로드되었습니다.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        // Map excel data to IdCardData structure
        const mappedData: IdCardData[] = data.map((row) => ({
          name: row['성명'] || row['Name'] || '',
          department: row['소속'] || row['Department'] || '',
          employeeId: row['사원번호'] || row['ID'] || '',
          dob: row['생년월일'] || row['DOB'] || '',
          contact: row['연락처'] || row['Contact'] || '',
          photoUrl: null, // Excel upload doesn't support images easily
          layout: selectedLayout
        })).filter(item => item.name); // Filter empty rows

        if (mappedData.length === 0) {
          toast.error("유효한 데이터가 없습니다.");
          return;
        }

        setPreviewData(mappedData);
        toast.success(`${mappedData.length}명의 데이터를 불러왔습니다.`);
      } catch (error) {
        console.error(error);
        toast.error("파일을 읽는 중 오류가 발생했습니다.");
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleConfirm = () => {
    // Apply selected layout to all items
    const finalData = previewData.map(item => ({
      ...item,
      layout: selectedLayout
    }));
    onDataLoaded(finalData);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="items-center text-center">
          <CardTitle>엑셀 파일 업로드</CardTitle>
          <CardDescription>
            지정된 양식의 엑셀 파일을 업로드하여 ID 카드를 일괄 생성합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 pb-4 border-b">
            <Label>일괄 적용할 디자인 타입</Label>
            <RadioGroup 
              value={selectedLayout} 
              onValueChange={(val) => handleLayoutChange(val as CardLayout)}
              className="flex gap-4"
            >
              <div
                className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-slate-50 w-full sm:w-auto"
                onClick={() => handleLayoutChange("landscape")}
              >
                <RadioGroupItem value="landscape" id="bulk-landscape" />
                <Label htmlFor="bulk-landscape" className="cursor-pointer font-normal">가로형 (Landscape)</Label>
              </div>
              <div
                className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-slate-50 w-full sm:w-auto"
                onClick={() => handleLayoutChange("portrait")}
              >
                <RadioGroupItem value="portrait" id="bulk-portrait" />
                <Label htmlFor="bulk-portrait" className="cursor-pointer font-normal">세로형 (Portrait)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center pt-2">
            <Button variant="outline" onClick={handleDownloadTemplate} className="gap-2">
              <Download className="w-4 h-4" />
              양식 다운로드
            </Button>
            
            <div className="flex-1 flex gap-2">
              <Input 
                ref={fileInputRef}
                type="file" 
                accept=".xlsx, .xls" 
                className="hidden"
                onChange={handleFileUpload}
              />
              <div 
                className="flex-1 h-10 px-3 py-2 rounded-md border border-input bg-background text-sm text-muted-foreground cursor-pointer hover:bg-accent hover:text-accent-foreground flex items-center truncate"
                onClick={() => fileInputRef.current?.click()}
              >
                {fileName ? (
                  <span className="text-foreground flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-green-600" />
                    {fileName}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    엑셀 파일 선택 (.xlsx)
                  </span>
                )}
              </div>
            </div>
          </div>

          <Alert variant="default" className="bg-blue-50 border-blue-200">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-800">안내사항</AlertTitle>
            <AlertDescription className="text-blue-700">
              엑셀 업로드 시 <strong>성명, 소속, 사원번호, 생년월일, 연락처</strong> 컬럼이 필요합니다. 
              사진은 기본 이미지로 설정됩니다.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {previewData.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>데이터 미리보기</CardTitle>
              <CardDescription>총 {previewData.length}명의 데이터가 확인되었습니다.</CardDescription>
            </div>
            <Button onClick={handleConfirm} className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              일괄 생성하기
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border max-h-[400px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>성명</TableHead>
                    <TableHead>소속</TableHead>
                    <TableHead>사원번호</TableHead>
                    <TableHead>생년월일</TableHead>
                    <TableHead>연락처</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell>{row.department}</TableCell>
                      <TableCell>{row.employeeId}</TableCell>
                      <TableCell>{row.dob}</TableCell>
                      <TableCell>{row.contact}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
