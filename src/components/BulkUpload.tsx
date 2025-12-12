import React, { useRef, useState } from "react";
import JSZip from "jszip";
import { Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2, Images } from "lucide-react";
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
  const zipInputRef = useRef<HTMLInputElement>(null);
  const [previewData, setPreviewData] = useState<IdCardData[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [selectedLayout, setSelectedLayout] = useState<'landscape' | 'portrait'>('landscape');
  const [isZipLoading, setIsZipLoading] = useState(false);

  const handleLayoutChange = (val: CardLayout) => {
    setSelectedLayout(val);
    if (previewData.length > 0) {
      setPreviewData(prev => prev.map(item => ({ ...item, layout: val })));
    }
  };

  const normalizeKey = (value: string | null | undefined) =>
    String(value ?? "").trim().toLowerCase();

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (previewData.length === 0) {
      toast.error("먼저 엑셀 데이터를 불러와 주세요.");
      e.target.value = "";
      return;
    }

    setIsZipLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(arrayBuffer);
      const items: { key: string; dataUrl: string }[] = [];

      for (const fileName of Object.keys(zip.files)) {
        const entry = zip.files[fileName];
        if (entry.dir) continue;
        const ext = fileName.split(".").pop()?.toLowerCase();
        if (!ext || !["jpg", "jpeg", "png", "webp"].includes(ext)) continue;

        const baseName = fileName.split("/").pop() || fileName;
        const key = normalizeKey(baseName.replace(/\.[^.]+$/, ""));
        const base64 = await entry.async("base64");
        const mime = ext === "jpg" ? "jpeg" : ext;
        const dataUrl = `data:image/${mime};base64,${base64}`;
        items.push({ key, dataUrl });
      }

      if (items.length === 0) {
        toast.error("ZIP에서 이미지 파일을 찾지 못했습니다.");
        return;
      }

      const imageMap = new Map<string, string>();
      items.forEach(({ key, dataUrl }) => imageMap.set(key, dataUrl));

      let matched = 0;
      setPreviewData(prev =>
        prev.map(item => {
          const match = imageMap.get(normalizeKey(item.employeeId));
          if (match) {
            matched += 1;
            return { ...item, photoUrl: match };
          }
          return item;
        }),
      );

      toast.success(`사진이 매칭되었습니다. (${matched}/${previewData.length})`);
    } catch (error) {
      console.error("ZIP 처리 실패:", error);
      toast.error("ZIP 파일을 처리하는 중 오류가 발생했습니다.");
    } finally {
      setIsZipLoading(false);
      e.target.value = "";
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
          photoUrl: null, // 사진은 ZIP 업로드로만 처리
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
        <CardHeader>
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
            <div className="w-full">
              <RadioGroupItem value="landscape" id="bulk-landscape" className="sr-only peer" />
              <Label
                htmlFor="bulk-landscape"
                className="cursor-pointer font-normal flex items-center space-x-2 border rounded-lg p-4 w-full hover:bg-slate-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:ring-2 peer-data-[state=checked]:ring-blue-100"
              >
                <span className="h-3 w-3 rounded-full border border-muted-foreground flex-shrink-0 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-600/10" />
                <span className="flex-1">가로형 카드</span>
              </Label>
            </div>
            <div className="w-full">
              <RadioGroupItem value="portrait" id="bulk-portrait" className="sr-only peer" />
              <Label
                htmlFor="bulk-portrait"
                className="cursor-pointer font-normal flex items-center space-x-2 border rounded-lg p-4 w-full hover:bg-slate-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:ring-2 peer-data-[state=checked]:ring-blue-100"
              >
                <span className="h-3 w-3 rounded-full border border-muted-foreground flex-shrink-0 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-600/10" />
                <span className="flex-1">세로형 카드</span>
              </Label>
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
            <AlertDescription className="text-blue-700 space-y-2">
              <p>
                엑셀 업로드 시 <strong>성명, 소속, 사원번호, 생년월일, 연락처</strong> 컬럼이 필요합니다.
              </p>
              <p>
                사진은 엑셀에서 제외하고, 엑셀 업로드 후 <strong>사원번호와 동일한 파일명</strong>을 가진 이미지들로 ZIP을 만들어 업로드하세요
                (지원 확장자: jpg, jpeg, png, webp).
              </p>
            </AlertDescription>
          </Alert>

          <div className="pt-4 border-t space-y-3">
            <div className="flex items-center justify-between space-x-4">
              <div className="space-y-1">
                <Label>사진 ZIP 업로드 (사원번호=파일명)</Label>
                <p className="text-sm text-muted-foreground">
                  엑셀 업로드를 먼저 완료한 뒤, 사원번호를 파일명으로 한 이미지들을 ZIP으로 압축하여 업로드하세요.
                  (예: 2024001.jpg, 2024002.png).
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  ref={zipInputRef}
                  type="file"
                  accept=".zip"
                  className="hidden"
                  onChange={handleZipUpload}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => zipInputRef.current?.click()}
                  disabled={isZipLoading}
                >
                  {isZipLoading ? (
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Images className="w-4 h-4" />
                  )}
                  사진 ZIP 업로드
                </Button>
              </div>
            </div>
          </div>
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
