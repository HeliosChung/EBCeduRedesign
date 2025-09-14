import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Upload, X, Camera, Link as LinkIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ProfileImageUploadProps {
  currentImageUrl?: string;
  instructorId?: string;
  onImageUpdate?: (newImageUrl: string) => void;
  className?: string;
}

export default function ProfileImageUpload({ 
  currentImageUrl, 
  instructorId, 
  onImageUpdate,
  className = ""
}: ProfileImageUploadProps) {
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url');
  const [imageUrl, setImageUrl] = useState(currentImageUrl || "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl || null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // 파일 검증
  const validateFile = (file: File): string | null => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      return "JPG, PNG, WEBP, GIF 파일만 업로드 가능합니다.";
    }

    if (file.size > maxSize) {
      return "파일 크기는 5MB 이하여야 합니다.";
    }

    return null;
  };

  // 파일 선택 핸들러
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      setUploadError(error);
      return;
    }

    setSelectedFile(file);
    setUploadError("");

    // 미리보기 생성
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // 파일 업로드 처리
  const handleFileUpload = async () => {
    if (!selectedFile || !instructorId) return;

    setIsUploading(true);
    setUploadError("");

    try {
      // 1. Presigned URL 요청
      const response = await apiRequest('POST', '/api/me/profile-image/upload-url') as unknown as { uploadURL: string };
      const { uploadURL } = response;

      // 2. 파일을 Object Storage에 직접 업로드
      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: selectedFile,
        headers: {
          'Content-Type': selectedFile.type
        }
      });

      if (!uploadResponse.ok) {
        throw new Error('파일 업로드에 실패했습니다.');
      }

      // 3. 서버에 이미지 경로 저장 및 ACL 설정
      const updateResponse = await apiRequest('PUT', '/api/me/profile-image', {
        imageUrl: uploadURL,
        instructorId: instructorId
      }) as unknown as { objectPath: string };
      const { objectPath } = updateResponse;

      // 4. 성공 처리 - URL 스키마 통일
      const finalUrl = objectPath.startsWith('/objects/') ? `/api${objectPath}` : objectPath;
      setImageUrl(finalUrl);
      setPreviewUrl(finalUrl);
      onImageUpdate?.(finalUrl);
      
      toast({
        title: "프로필 이미지 업로드 완료",
        description: "프로필 이미지가 성공적으로 업로드되었습니다."
      });

    } catch (error: any) {
      const errorMessage = error.message || '파일 업로드 중 오류가 발생했습니다.';
      setUploadError(errorMessage);
      toast({
        title: "업로드 실패",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  // URL 업데이트 처리 (ACL 정책 적용)
  const handleUrlUpdate = async () => {
    if (!imageUrl.trim() || !instructorId) return;

    setIsUploading(true);
    setUploadError("");

    try {
      // 외부 URL 입력 시에도 ACL 정책 적용
      const response = await apiRequest('PUT', '/api/me/profile-image', {
        imageUrl: imageUrl.trim(),
        instructorId: instructorId,
        isExternalUrl: true
      }) as unknown as { objectPath: string };
      const { objectPath } = response;

      // 성공 처리
      const finalUrl = objectPath.startsWith('/objects/') ? `/api${objectPath}` : objectPath;
      setPreviewUrl(finalUrl);
      onImageUpdate?.(finalUrl);
      
      toast({
        title: "프로필 이미지 URL 업데이트",
        description: "이미지 URL이 성공적으로 적용되었습니다."
      });
    } catch (error: any) {
      const errorMessage = error.message || 'URL 업데이트 중 오류가 발생했습니다.';
      setUploadError(errorMessage);
      toast({
        title: "URL 업데이트 실패",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  // 파일/미리보기 제거
  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(currentImageUrl || null);
    setImageUrl(currentImageUrl || "");
    setUploadError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card className={className}>
      <CardContent className="p-4 space-y-4">
        {/* 업로드 방법 선택 */}
        <div className="flex space-x-2">
          <Button
            type="button"
            variant={uploadMethod === 'url' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setUploadMethod('url')}
            data-testid="button-method-url"
          >
            <LinkIcon className="w-4 h-4 mr-1" />
            URL 입력
          </Button>
          <Button
            type="button"
            variant={uploadMethod === 'file' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setUploadMethod('file')}
            data-testid="button-method-file"
          >
            <Camera className="w-4 h-4 mr-1" />
            파일 업로드
          </Button>
        </div>

        {/* URL 입력 방식 */}
        {uploadMethod === 'url' && (
          <div className="space-y-2">
            <Label htmlFor="image-url">이미지 URL</Label>
            <div className="flex space-x-2">
              <Input
                id="image-url"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                data-testid="input-image-url"
              />
              <Button
                type="button"
                onClick={handleUrlUpdate}
                disabled={!imageUrl.trim() || isUploading || !instructorId}
                data-testid="button-update-url"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    적용 중...
                  </>
                ) : (
                  "적용"
                )}
              </Button>
            </div>
          </div>
        )}

        {/* 파일 업로드 방식 */}
        {uploadMethod === 'file' && (
          <div className="space-y-2">
            <Label htmlFor="file-upload">이미지 파일 선택</Label>
            <div className="flex space-x-2">
              <Input
                id="file-upload"
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                ref={fileInputRef}
                data-testid="input-file-upload"
              />
              {selectedFile && (
                <Button
                  type="button"
                  onClick={handleFileUpload}
                  disabled={isUploading || !instructorId}
                  data-testid="button-upload-file"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      업로드 중...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-1" />
                      업로드
                    </>
                  )}
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WEBP, GIF 파일만 업로드 가능 (최대 5MB)
            </p>
          </div>
        )}

        {/* 미리보기 */}
        {previewUrl && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>미리보기</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSelection}
                data-testid="button-clear-preview"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="w-32 h-32 rounded-lg overflow-hidden border">
              <img
                src={previewUrl}
                alt="프로필 이미지 미리보기"
                className="w-full h-full object-cover"
                data-testid="img-preview"
                onError={() => setUploadError("이미지를 로드할 수 없습니다.")}
              />
            </div>
          </div>
        )}

        {/* 오류 메시지 */}
        {uploadError && (
          <Alert variant="destructive" data-testid="alert-upload-error">
            <AlertDescription>{uploadError}</AlertDescription>
          </Alert>
        )}

        {/* 선택된 파일 정보 */}
        {selectedFile && (
          <div className="text-sm text-muted-foreground" data-testid="text-file-info">
            선택된 파일: {selectedFile.name} ({Math.round(selectedFile.size / 1024)}KB)
          </div>
        )}
      </CardContent>
    </Card>
  );
}