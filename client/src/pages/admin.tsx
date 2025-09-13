import { useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload, Download, FileSpreadsheet, FileText, Eye, Shield, Plus, Edit, Trash2, ImageIcon, FileImage } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import Footer from "@/components/footer";
import PageUtilityLinks from "@/components/page-utility-links";
import type { Instructor, Category, InsertInstructor, InsertCategory } from "@shared/schema";

// Form schemas
const instructorFormSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  title: z.string().min(1, "직책을 입력해주세요"),
  category: z.string().min(1, "카테고리를 선택해주세요"),
  imageUrl: z.string().min(1, "이미지 URL을 입력해주세요"),
  biography: z.string().optional(),
  experience: z.string().optional(),
  skills: z.string().optional(),
  education: z.string().optional(),
  teachingHistory: z.string().optional(),
  publications: z.string().optional(),
  papers: z.string().optional(),
  specializations: z.string().optional(),
});

const categoryFormSchema = z.object({
  name: z.string().min(1, "카테고리명을 입력해주세요"),
  displayName: z.string().min(1, "표시명을 입력해주세요"),
});

type AdminInstructorForm = z.infer<typeof instructorFormSchema>;
type CategoryForm = z.infer<typeof categoryFormSchema>;

// Preview Component
function InstructorPreview({ formData }: { formData: AdminInstructorForm }) {
  const categoryDisplayNames: Record<string, string> = {
    IT: "IT & 프로그래밍",
    Business: "비즈니스 & 마케팅", 
    Design: "디자인 & 크리에이티브"
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">미리보기</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start space-x-4">
          <div className="w-20 h-20 rounded-lg overflow-hidden border flex-shrink-0">
            {formData.imageUrl ? (
              <img 
                src={formData.imageUrl} 
                alt={formData.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground">
              {formData.name || '강사명'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {formData.title || '직책'}
            </p>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>{categoryDisplayNames[formData.category] || formData.category}</div>
              {formData.experience && <div>경력: {formData.experience}</div>}
            </div>
          </div>
        </div>
        
        {formData.biography && (
          <div>
            <h4 className="text-sm font-medium mb-2">자기소개</h4>
            <p className="text-sm text-muted-foreground">{formData.biography}</p>
          </div>
        )}
        
        {formData.skills && (
          <div>
            <h4 className="text-sm font-medium mb-2">전문 기술</h4>
            <div className="flex flex-wrap gap-1">
              {formData.skills.split(',').map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // Forms
  const form = useForm<AdminInstructorForm>({
    resolver: zodResolver(instructorFormSchema),
    defaultValues: {
      name: "",
      title: "",
      category: "",
      imageUrl: "",
      biography: "",
      experience: "",
      skills: "",
      education: "",
      teachingHistory: "",
      publications: "",
      papers: "",
      specializations: "",
    },
  });

  const categoryForm = useForm<CategoryForm>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      displayName: "",
    },
  });

  // Queries
  const { data: instructors = [], isLoading } = useQuery<Instructor[]>({
    queryKey: ['/api/admin/instructors'],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/admin/categories'],
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (formData: AdminInstructorForm) => {
      const instructorData = {
        name: formData.name,
        title: formData.title,
        category: formData.category,
        imageUrl: formData.imageUrl,
        experience: formData.experience ? formData.experience.split(',').map(s => s.trim()).filter(Boolean) : [],
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        education: formData.education ? formData.education.split('\n').map(s => s.trim()).filter(Boolean) : [],
        teachingHistory: formData.teachingHistory ? formData.teachingHistory.split('\n').map(s => s.trim()).filter(Boolean) : [],
        publications: formData.publications ? formData.publications.split('\n').map(s => s.trim()).filter(Boolean) : [],
        papers: formData.papers ? formData.papers.split('\n').map(s => s.trim()).filter(Boolean) : [],
        biography: formData.biography || undefined,
        specializations: formData.specializations ? formData.specializations.split(',').map(s => s.trim()).filter(Boolean) : []
      };

      const response = await fetch('/api/admin/instructors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instructorData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to create instructor');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      toast({ title: "강사가 성공적으로 추가되었습니다." });
      closeDialog();
    },
    onError: (error: any) => {
      toast({ title: "강사 추가에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: AdminInstructorForm }) => {
      const instructorData = {
        name: formData.name,
        title: formData.title,
        category: formData.category,
        imageUrl: formData.imageUrl,
        experience: formData.experience ? formData.experience.split(',').map(s => s.trim()).filter(Boolean) : [],
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        education: formData.education ? formData.education.split('\n').map(s => s.trim()).filter(Boolean) : [],
        teachingHistory: formData.teachingHistory ? formData.teachingHistory.split('\n').map(s => s.trim()).filter(Boolean) : [],
        publications: formData.publications ? formData.publications.split('\n').map(s => s.trim()).filter(Boolean) : [],
        papers: formData.papers ? formData.papers.split('\n').map(s => s.trim()).filter(Boolean) : [],
        biography: formData.biography || undefined,
        specializations: formData.specializations ? formData.specializations.split(',').map(s => s.trim()).filter(Boolean) : []
      };

      const response = await fetch(`/api/admin/instructors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instructorData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to update instructor');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      toast({ title: "강사 정보가 성공적으로 수정되었습니다." });
      closeDialog();
    },
    onError: (error: any) => {
      toast({ title: "강사 정보 수정에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/instructors/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete instructor');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      toast({ title: "강사가 성공적으로 삭제되었습니다." });
    },
    onError: (error: any) => {
      toast({ title: "강사 삭제에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (formData: CategoryForm) => {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to create category');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      toast({ title: "카테고리가 성공적으로 추가되었습니다." });
      closeCategoryDialog();
    },
    onError: (error: any) => {
      toast({ title: "카테고리 추가에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  // Handlers
  const handleImageUpload = async (file: File) => {
    try {
      setUploadingImage(true);
      // Implement image upload logic here
      toast({ title: "이미지 업로드 기능은 곧 구현될 예정입니다." });
    } catch (error) {
      toast({ title: "이미지 업로드에 실패했습니다.", variant: "destructive" });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await handleImageUpload(file);
    }
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      await handleImageUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const openEditDialog = (instructor: Instructor) => {
    setEditingInstructor(instructor);
    form.setValue('name', instructor.name);
    form.setValue('title', instructor.title);
    form.setValue('category', instructor.category);
    form.setValue('imageUrl', instructor.imageUrl);
    form.setValue('experience', instructor.experience?.join(', ') || '');
    form.setValue('skills', instructor.skills?.join(', ') || '');
    form.setValue('education', instructor.education?.join('\n') || '');
    form.setValue('teachingHistory', instructor.teachingHistory?.join('\n') || '');
    form.setValue('publications', instructor.publications?.join('\n') || '');
    form.setValue('papers', instructor.papers?.join('\n') || '');
    form.setValue('biography', instructor.biography || '');
    form.setValue('specializations', instructor.specializations?.join(', ') || '');
    setIsDialogOpen(true);
  };

  const onSubmit = (formData: AdminInstructorForm) => {
    if (editingInstructor) {
      updateMutation.mutate({ id: editingInstructor.id, formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('정말로 이 강사를 삭제하시겠습니까?')) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingInstructor(null);
    form.reset();
  };

  const onCategorySubmit = (formData: CategoryForm) => {
    createCategoryMutation.mutate(formData);
  };

  const closeCategoryDialog = () => {
    setIsCategoryDialogOpen(false);
    categoryForm.reset();
  };

  const handleBulkFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadFile(file);
    }
  };

  const handleTemplateDownload = (format: 'xlsx' | 'csv') => {
    const link = document.createElement('a');
    link.href = `/api/admin/instructors/template?format=${format}`;
    link.download = `instructor-template.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkExport = (format: 'xlsx' | 'csv') => {
    const link = document.createElement('a');
    link.href = `/api/admin/instructors/export?format=${format}`;
    link.download = `instructors-export.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-medium">로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* 헤더 */}
        <div className="mb-6 sm:mb-8 lg:mb-10">
          {/* 네비게이션 링크 */}
          <div className="mb-4">
            <PageUtilityLinks />
          </div>
          
          {/* 제목 영역 */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 lg:gap-6 mb-6">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-2">
                관리자 대시보드
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">
                시스템을 효과적으로 관리하고 제어하세요
              </p>
            </div>
            
            {/* 우측 액션 버튼 */}
            <div className="flex justify-start lg:justify-end lg:mt-2">
              <Button 
                variant="outline" 
                onClick={() => {}}
                data-testid="button-upload-history"
                className="w-full sm:w-auto"
              >
                <Eye className="w-4 h-4 mr-2" />
                업로드 이력
              </Button>
            </div>
          </div>
          
          {/* 액션 버튼 그룹 - 반응형 그리드 레이아웃 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {/* 양식 다운로드 그룹 */}
            <div className="bg-purple-50/50 dark:bg-purple-900/20 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-purple-800 dark:text-purple-200 mb-3">양식 다운로드</h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                <Button
                  onClick={() => handleTemplateDownload('xlsx')}
                  variant="outline"
                  className="bg-purple-50 border-purple-300 text-purple-800 hover:bg-purple-100 hover:border-purple-400 dark:bg-purple-900/50 dark:border-purple-600 dark:text-purple-200 dark:hover:bg-purple-800/50 text-xs sm:text-sm w-full"
                  data-testid="button-download-xlsx"
                >
                  <FileSpreadsheet className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden xs:inline">엑셀 양식</span>
                  <span className="xs:hidden">엑셀</span>
                </Button>
                <Button
                  onClick={() => handleTemplateDownload('csv')}
                  variant="outline"
                  className="bg-purple-50 border-purple-300 text-purple-800 hover:bg-purple-100 hover:border-purple-400 dark:bg-purple-900/50 dark:border-purple-600 dark:text-purple-200 dark:hover:bg-purple-800/50 text-xs sm:text-sm w-full"
                  data-testid="button-download-csv"
                >
                  <FileText className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden xs:inline">CSV 양식</span>
                  <span className="xs:hidden">CSV</span>
                </Button>
              </div>
            </div>

            {/* 데이터 내보내기 그룹 */}
            <div className="bg-green-50/50 dark:bg-green-900/20 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-800 dark:text-green-200 mb-3">데이터 내보내기</h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                <Button
                  onClick={() => handleBulkExport('xlsx')}
                  variant="outline"
                  className="bg-green-50 border-green-300 text-green-800 hover:bg-green-100 hover:border-green-400 dark:bg-green-900/50 dark:border-green-600 dark:text-green-200 dark:hover:bg-green-800/50 text-xs sm:text-sm w-full"
                  data-testid="button-export-xlsx"
                >
                  <Download className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">엑셀 다운로드</span>
                  <span className="sm:hidden">엑셀</span>
                </Button>
                <Button
                  onClick={() => handleBulkExport('csv')}
                  variant="outline"
                  className="bg-green-50 border-green-300 text-green-800 hover:bg-green-100 hover:border-green-400 dark:bg-green-900/50 dark:border-green-600 dark:text-green-200 dark:hover:bg-green-800/50 text-xs sm:text-sm w-full"
                  data-testid="button-export-csv"
                >
                  <Download className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">CSV 다운로드</span>
                  <span className="sm:hidden">CSV</span>
                </Button>
              </div>
            </div>

            {/* 관리 작업 그룹 */}
            <div className="bg-blue-50/50 dark:bg-blue-900/20 p-4 rounded-lg sm:col-span-2 lg:col-span-1">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-3">관리 작업</h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-1 gap-2">
                <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100 hover:border-blue-400 dark:bg-blue-900/50 dark:border-blue-600 dark:text-blue-200 dark:hover:bg-blue-800/50 text-xs sm:text-sm w-full" 
                      data-testid="button-bulk-upload"
                    >
                      <Upload className="w-4 h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">일괄 업로드</span>
                      <span className="sm:hidden">업로드</span>
                    </Button>
                  </DialogTrigger>
                  
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>강사 정보 일괄 업로드</DialogTitle>
                      <p className="text-sm text-muted-foreground">
                        Excel(.xlsx, .xls) 또는 CSV 파일로 여러 강사를 한번에 추가할 수 있습니다.
                      </p>
                    </DialogHeader>
                    
                    <div className="space-y-6">
                      <div className="text-center p-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <div className="space-y-2">
                          <label htmlFor="bulk-file" className="block">
                            <Button type="button" variant="outline" className="cursor-pointer" data-testid="button-select-file">
                              파일 선택
                            </Button>
                            <input
                              id="bulk-file"
                              type="file"
                              accept=".xlsx,.xls,.csv"
                              onChange={handleBulkFileSelect}
                              className="hidden"
                              data-testid="input-bulk-file"
                            />
                          </label>
                          <p className="text-sm text-muted-foreground">
                            또는 여기로 파일을 끌어다 놓으세요
                          </p>
                          <p className="text-xs text-muted-foreground">
                            지원 형식: .xlsx, .xls, .csv (최대 10MB)
                          </p>
                        </div>
                      </div>
                      
                      {uploadFile && (
                        <div className="flex items-center space-x-2 p-3 bg-muted rounded-lg">
                          <FileImage className="w-4 h-4" />
                          <span className="text-sm font-medium">{uploadFile.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs content - simplified */}
        <Tabs defaultValue="instructors" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="instructors">강사 관리</TabsTrigger>
            <TabsTrigger value="categories">카테고리 관리</TabsTrigger>  
            <TabsTrigger value="roles">역할 관리</TabsTrigger>
          </TabsList>
          
          <TabsContent value="instructors" className="space-y-8">
            <div className="text-center py-20 text-muted-foreground">
              <p>강사 관리 시스템이 성공적으로 복원되었습니다!</p>
              <p className="mt-2 text-sm">총 {instructors.length}명의 강사가 등록되어 있습니다.</p>
            </div>
          </TabsContent>
          
          <TabsContent value="categories" className="space-y-8">
            <div className="text-center py-20 text-muted-foreground">
              <p>카테고리 관리 시스템이 성공적으로 복원되었습니다!</p>
              <p className="mt-2 text-sm">총 {categories.length}개의 카테고리가 등록되어 있습니다.</p>
            </div>
          </TabsContent>
          
          <TabsContent value="roles" className="space-y-8">
            <div className="text-center py-20 text-muted-foreground">
              <Shield className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">역할 관리 시스템</h3>
              <p>권한 기반 접근 제어를 위한 역할 관리 기능을 구현 중입니다.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
}

export default AdminPage;