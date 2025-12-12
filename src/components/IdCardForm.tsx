import React, { useRef } from "react";
import { Upload, Trash2 } from "lucide-react";
import { IdCardData } from "../types/id-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

interface IdCardFormProps {
  data: IdCardData;
  onChange: (field: keyof IdCardData, value: string | null) => void;
}

export const IdCardForm: React.FC<IdCardFormProps> = ({ data, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const layout = data.layout || 'landscape';

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange('photoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    onChange('photoUrl', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>ID 카드 정보 입력</CardTitle>
        <CardDescription>
          사원증에 들어갈 정보를 정확하게 입력해주세요.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Layout Selection */}
        <div className="space-y-3">
          <Label>디자인 타입</Label>
          <RadioGroup 
            value={layout} 
            onValueChange={(val) => onChange('layout', val)}
            className="flex gap-4"
          >
            <div
              className={`flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-slate-50 w-full transition-all ${layout === 'landscape' ? 'border-primary ring-2 ring-primary/30 bg-slate-50' : ''}`}
              onClick={() => onChange('layout', 'landscape')}
            >
              <RadioGroupItem value="landscape" id="landscape" />
              <Label htmlFor="landscape" className="cursor-pointer font-normal flex-1">가로형 카드</Label>
            </div>
            <div
              className={`flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-slate-50 w-full transition-all ${layout === 'portrait' ? 'border-primary ring-2 ring-primary/30 bg-slate-50' : ''}`}
              onClick={() => onChange('layout', 'portrait')}
            >
              <RadioGroupItem value="portrait" id="portrait" />
              <Label htmlFor="portrait" className="cursor-pointer font-normal flex-1">세로형 카드</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Photo Upload Section */}
        <div className="space-y-2">
          <Label>증명사진</Label>
          <div className="flex items-center gap-4">
            <div 
              className="w-20 h-20 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {data.photoUrl ? (
                <img src={data.photoUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <Upload className="w-6 h-6 text-gray-400" />
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                사진 업로드
              </Button>
              {data.photoUrl && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleRemovePhoto}
                  className="w-full"
                >
                  <Trash2 className="w-3 h-3 mr-2" /> 삭제
                </Button>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
          </div>
          <p className="text-xs text-muted-foreground">권장 사이즈: 300x300px 이상, JPG/PNG</p>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">성명</Label>
            <Input 
              id="name" 
              placeholder="김둘리" 
              value={data.name} 
              onChange={(e) => onChange('name', e.target.value)} 
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="department">소속</Label>
            <Input 
              id="department" 
              placeholder="예: 생산팀" 
              value={data.department} 
              onChange={(e) => onChange('department', e.target.value)} 
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="employeeId">사원번호</Label>
            <Input 
              id="employeeId" 
              placeholder="1002024010101" 
              value={data.employeeId} 
              onChange={(e) => onChange('employeeId', e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="dob">생년월일</Label>
              <Input 
                id="dob" 
                type="text"
                placeholder="1990.01.01" 
                value={data.dob} 
                onChange={(e) => onChange('dob', e.target.value)} 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact">연락처</Label>
              <Input 
                id="contact" 
                placeholder="010-1234-5678" 
                value={data.contact} 
                onChange={(e) => onChange('contact', e.target.value)} 
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
