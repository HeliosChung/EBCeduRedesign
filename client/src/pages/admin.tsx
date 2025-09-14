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
import ProfileImageUpload from "@/components/ProfileImageUpload";
import type { Instructor, Category, Role, InsertInstructor, InsertCategory, InsertRole } from "@shared/schema";

// Form schemas
const instructorFormSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  title: z.string().min(1, "직책을 입력해주세요"),
  category: z.string().min(1, "카테고리를 선택해주세요"),
  imageUrl: z.string().optional(),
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

const roleFormSchema = z.object({
  name: z.string().min(1, "역할명을 입력해주세요"),
  displayName: z.string().min(1, "표시명을 입력해주세요"),
  description: z.string().optional(),
  isActive: z.string().default("true"),
});

type AdminInstructorForm = z.infer<typeof instructorFormSchema>;
type CategoryForm = z.infer<typeof categoryFormSchema>;
type RoleForm = z.infer<typeof roleFormSchema>;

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
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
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

  const roleForm = useForm<RoleForm>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: "",
      displayName: "",
      description: "",
      isActive: "true",
    },
  });

  // Queries
  const { data: instructors = [], isLoading } = useQuery<Instructor[]>({
    queryKey: ['/api/admin/instructors'],
    queryFn: async () => {
      const response = await fetch('/api/admin/instructors');
      if (!response.ok) {
        throw new Error('Failed to fetch instructors');
      }
      return response.json();
    },
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/admin/categories'],
  });

  const { data: categoryReferenceCounts = [] } = useQuery<Array<{ categoryName: string; count: number }>>({
    queryKey: ['/api/admin/categories/reference-counts'],
  });

  const { data: roles = [] } = useQuery<Role[]>({
    queryKey: ['/api/admin/roles'],
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (formData: AdminInstructorForm) => {
      console.log('강사 생성 API 호출 시작:', formData);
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

      console.log('API 요청 데이터:', instructorData);

      const response = await fetch('/api/admin/instructors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instructorData),
      });

      console.log('API 응답:', response.status, response.statusText);

      if (!response.ok) {
        const error = await response.text();
        console.error('API 오류:', error);
        throw new Error(error || 'Failed to create instructor');
      }

      const result = await response.json();
      console.log('API 성공:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('강사 생성 성공, 캐시 무효화 중...');
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      toast({ title: "강사가 성공적으로 추가되었습니다." });
      closeDialog();
    },
    onError: (error: any) => {
      console.error('강사 생성 실패:', error);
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
      // Invalidate all queries that might be affected by category changes
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories/reference-counts'] });
      toast({ title: "카테고리가 성공적으로 추가되었습니다." });
      closeCategoryDialog();
    },
    onError: (error: any) => {
      toast({ title: "카테고리 추가에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: CategoryForm }) => {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to update category');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all queries that might be affected by category changes
      // This is especially important for category name changes that trigger cascade updates
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories/reference-counts'] });
      // Also invalidate category-specific instructor queries
      queryClient.invalidateQueries({ queryKey: ['/api/instructors/category'] });
      toast({ title: "카테고리가 성공적으로 수정되었습니다." });
      closeCategoryDialog();
    },
    onError: (error: any) => {
      toast({ title: "카테고리 수정에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok && response.status !== 204) {
        if (response.status === 409) {
          // Handle referential integrity violation
          const errorData = await response.json();
          const error = new Error(errorData.message);
          (error as any).status = 409;
          (error as any).referenceCount = errorData.referenceCount;
          (error as any).categoryName = errorData.categoryName;
          throw error;
        }
        
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to delete category');
      }

      return null;
    },
    onSuccess: () => {
      // Invalidate all queries that might be affected by category deletion
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/instructors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories/reference-counts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/instructors/category'] });
      toast({ title: "카테고리가 성공적으로 삭제되었습니다." });
    },
    onError: (error: any) => {
      if (error.status === 409) {
        toast({ 
          title: "카테고리 삭제 불가", 
          description: error.message,
          variant: "destructive" 
        });
      } else {
        toast({ 
          title: "카테고리 삭제에 실패했습니다.", 
          description: error.message, 
          variant: "destructive" 
        });
      }
    },
  });

  // Role mutations
  const createRoleMutation = useMutation({
    mutationFn: async (formData: RoleForm) => {
      const response = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to create role');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/roles'] });
      toast({ title: "역할이 성공적으로 추가되었습니다." });
      closeRoleDialog();
    },
    onError: (error: any) => {
      toast({ title: "역할 추가에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: RoleForm }) => {
      const response = await fetch(`/api/admin/roles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to update role');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/roles'] });
      toast({ title: "역할이 성공적으로 수정되었습니다." });
      closeRoleDialog();
    },
    onError: (error: any) => {
      toast({ title: "역할 수정에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/roles/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok && response.status !== 204) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to delete role');
      }

      return null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/roles'] });
      toast({ title: "역할이 성공적으로 삭제되었습니다." });
    },
    onError: (error: any) => {
      toast({ title: "역할 삭제에 실패했습니다.", description: error.message, variant: "destructive" });
    },
  });

  // Helper function to get reference count for a category
  const getCategoryReferenceCount = (categoryName: string): number => {
    const refCount = categoryReferenceCounts.find(ref => ref.categoryName === categoryName);
    return refCount ? refCount.count : 0;
  };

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
    console.log('강사 폼 제출:', formData, '편집 중:', !!editingInstructor);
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

  const openEditCategoryDialog = (category: Category) => {
    setEditingCategory(category);
    categoryForm.setValue('name', category.name);
    categoryForm.setValue('displayName', category.displayName);
    setIsCategoryDialogOpen(true);
  };

  const onCategorySubmit = (formData: CategoryForm) => {
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, formData });
    } else {
      createCategoryMutation.mutate(formData);
    }
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm('정말로 이 카테고리를 삭제하시겠습니까?')) {
      deleteCategoryMutation.mutate(id);
    }
  };

  const closeCategoryDialog = () => {
    setIsCategoryDialogOpen(false);
    setEditingCategory(null);
    categoryForm.reset();
  };

  // Role handlers
  const openEditRoleDialog = (role: Role) => {
    setEditingRole(role);
    roleForm.setValue('name', role.name);
    roleForm.setValue('displayName', role.displayName);
    roleForm.setValue('description', role.description || '');
    roleForm.setValue('isActive', role.isActive);
    setIsRoleDialogOpen(true);
  };

  const onRoleSubmit = (formData: RoleForm) => {
    if (editingRole) {
      updateRoleMutation.mutate({ id: editingRole.id, formData });
    } else {
      createRoleMutation.mutate(formData);
    }
  };

  const handleDeleteRole = (id: string) => {
    if (confirm('정말로 이 역할을 삭제하시겠습니까?')) {
      deleteRoleMutation.mutate(id);
    }
  };

  const closeRoleDialog = () => {
    setIsRoleDialogOpen(false);
    setEditingRole(null);
    roleForm.reset();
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
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">강사 관리</h2>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-instructor">
                <Plus className="w-4 h-4 mr-2" />
                강사 추가
              </Button>
            </div>

            {isLoading ? (
              <div className="text-center py-20">
                <div className="text-lg font-medium">로딩 중...</div>
              </div>
            ) : (
              <div className="grid gap-4">
                {instructors.map((instructor) => (
                  <Card key={instructor.id} data-testid={`card-instructor-${instructor.id}`}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-medium" data-testid={`text-instructor-name-${instructor.id}`}>
                            {instructor.name}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-2" data-testid={`text-instructor-title-${instructor.id}`}>
                            {instructor.title}
                          </p>
                          <p className="text-sm text-muted-foreground" data-testid={`text-instructor-category-${instructor.id}`}>
                            카테고리: {instructor.category}
                          </p>
                          {instructor.experience && instructor.experience.length > 0 && (
                            <p className="text-sm text-muted-foreground mt-1" data-testid={`text-instructor-experience-${instructor.id}`}>
                              경험: {instructor.experience.slice(0, 2).join(', ')}{instructor.experience.length > 2 ? '...' : ''}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => openEditDialog(instructor)}
                            data-testid={`button-edit-instructor-${instructor.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleDelete(instructor.id)}
                            data-testid={`button-delete-instructor-${instructor.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {instructors.length === 0 && (
                  <div className="text-center py-20 text-muted-foreground">
                    <p>등록된 강사가 없습니다.</p>
                    <p className="mt-2 text-sm">새 강사를 추가해보세요.</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="categories" className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">카테고리 관리</h2>
              <Button onClick={() => setIsCategoryDialogOpen(true)} data-testid="button-add-category">
                <Plus className="w-4 h-4 mr-2" />
                카테고리 추가
              </Button>
            </div>

            <div className="grid gap-4">
              {categories.map((category) => (
                <Card key={category.id} data-testid={`card-category-${category.id}`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium" data-testid={`text-category-display-name-${category.id}`}>
                          {category.displayName}
                        </h3>
                        <p className="text-sm text-muted-foreground" data-testid={`text-category-name-${category.id}`}>
                          코드: {category.name}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-muted-foreground" data-testid={`text-category-reference-count-${category.id}`}>
                            강사 {getCategoryReferenceCount(category.name)}명 사용 중
                          </span>
                          {getCategoryReferenceCount(category.name) > 0 && (
                            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                              삭제 불가
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEditCategoryDialog(category)}
                          data-testid={`button-edit-category-${category.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteCategory(category.id)}
                          disabled={getCategoryReferenceCount(category.name) > 0}
                          className={getCategoryReferenceCount(category.name) > 0 ? "opacity-50 cursor-not-allowed" : ""}
                          data-testid={`button-delete-category-${category.id}`}
                          title={getCategoryReferenceCount(category.name) > 0 ? "이 카테고리를 사용하는 강사가 있어서 삭제할 수 없습니다" : "카테고리 삭제"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {categories.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                  <p>등록된 카테고리가 없습니다.</p>
                  <p className="mt-2 text-sm">새 카테고리를 추가해보세요.</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="roles" className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">역할 관리</h2>
              <Button onClick={() => setIsRoleDialogOpen(true)} data-testid="button-add-role">
                <Plus className="w-4 h-4 mr-2" />
                역할 추가
              </Button>
            </div>

            <div className="grid gap-4">
              {roles.map((role) => (
                <Card key={role.id} data-testid={`card-role-${role.id}`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-medium" data-testid={`text-role-display-name-${role.id}`}>
                            {role.displayName}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            role.isActive === "true" 
                              ? "bg-green-100 text-green-800" 
                              : "bg-gray-100 text-gray-800"
                          }`} data-testid={`text-role-status-${role.id}`}>
                            {role.isActive === "true" ? "활성" : "비활성"}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground" data-testid={`text-role-name-${role.id}`}>
                          코드: {role.name}
                        </p>
                        {role.description && (
                          <p className="text-sm text-muted-foreground mt-1" data-testid={`text-role-description-${role.id}`}>
                            {role.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEditRoleDialog(role)}
                          data-testid={`button-edit-role-${role.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteRole(role.id)}
                          data-testid={`button-delete-role-${role.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {roles.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                  <Shield className="w-16 h-16 mx-auto mb-4" />
                  <p>등록된 역할이 없습니다.</p>
                  <p className="mt-2 text-sm">새 역할을 추가해보세요.</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Main Instructor Add/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingInstructor ? '강사 정보 수정' : '새 강사 추가'}
              </DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">기본 정보</h3>
                    
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>이름 *</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="강사 이름을 입력하세요" data-testid="input-instructor-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>직책/타이틀 *</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="예: 시니어 풀스택 개발자" data-testid="input-instructor-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>카테고리 *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-instructor-category">
                                <SelectValue placeholder="카테고리를 선택하세요" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category.id} value={category.name}>
                                  {category.displayName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {editingInstructor ? (
                      <div>
                        <FormLabel className="text-sm font-medium">프로필 이미지</FormLabel>
                        <ProfileImageUpload
                          currentImageUrl={form.getValues("imageUrl")}
                          instructorId={editingInstructor.id}
                          onImageUpdate={(newImageUrl) => {
                            form.setValue("imageUrl", newImageUrl);
                          }}
                          className="mt-2"
                        />
                      </div>
                    ) : (
                      <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>프로필 이미지 URL</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="이미지 URL을 입력하세요" data-testid="input-instructor-image-url" />
                            </FormControl>
                            <FormMessage />
                            <p className="text-xs text-muted-foreground mt-1">
                              파일 업로드 기능은 강사 생성 후 편집 모드에서 사용 가능합니다.
                            </p>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {/* Professional Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">전문 정보</h3>
                    
                    <FormField
                      control={form.control}
                      name="experience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>경험 (쉼표로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예: 10년 웹 개발, 5년 프로젝트 관리, 스타트업 CTO" 
                              className="min-h-[80px]"
                              data-testid="textarea-instructor-experience"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="skills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>기술 스택 (쉼표로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예: React, Node.js, TypeScript, AWS" 
                              className="min-h-[80px]"
                              data-testid="textarea-instructor-skills"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="specializations"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>전문 분야 (쉼표로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예: 프론트엔드 개발, UI/UX 디자인, 팀 리더십" 
                              className="min-h-[80px]"
                              data-testid="textarea-instructor-specializations"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Additional Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">상세 정보</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="education"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>학력 (줄바꿈으로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예:&#10;서울대학교 컴퓨터공학과 학사&#10;스탠포드대학교 컴퓨터과학 석사" 
                              className="min-h-[100px]"
                              data-testid="textarea-instructor-education"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="teachingHistory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>강의 이력 (줄바꿈으로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예:&#10;2020-2023: ABC 부트캠프 메인 강사&#10;2018-2020: XYZ 대학교 외래교수" 
                              className="min-h-[100px]"
                              data-testid="textarea-instructor-teaching-history"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="publications"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>출간물 (줄바꿈으로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예:&#10;2023: 모던 웹 개발 가이드 (저서)&#10;2022: 실무자를 위한 React 패턴 (공저)" 
                              className="min-h-[100px]"
                              data-testid="textarea-instructor-publications"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="papers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>논문/연구 (줄바꿈으로 구분)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="예:&#10;2023: Scalable Web Architecture Patterns&#10;2022: Modern Frontend Performance Optimization" 
                              className="min-h-[100px]"
                              data-testid="textarea-instructor-papers"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="biography"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>소개글</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            placeholder="강사의 배경, 철학, 교육 접근 방식 등을 자유롭게 작성하세요" 
                            className="min-h-[120px]"
                            data-testid="textarea-instructor-biography"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={closeDialog}
                    data-testid="button-cancel-instructor"
                  >
                    취소
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-submit-instructor"
                    onClick={(e) => {
                      console.log('Submit 버튼 클릭됨');
                      // form.handleSubmit이 호출되도록 하기 위해 명시적으로 트리거
                      e.preventDefault();
                      form.handleSubmit(onSubmit)(e);
                    }}
                  >
                    {createMutation.isPending || updateMutation.isPending ? (
                      "저장 중..."
                    ) : (
                      editingInstructor ? "수정" : "추가"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Category Add/Edit Dialog */}
        <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? '카테고리 수정' : '새 카테고리 추가'}
              </DialogTitle>
            </DialogHeader>

            <Form {...categoryForm}>
              <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
                {editingCategory && getCategoryReferenceCount(editingCategory.name) > 0 && (
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Shield className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-orange-800">참조 무결성 주의사항</h4>
                        <p className="text-sm text-orange-700 mt-1">
                          이 카테고리를 사용하는 강사가 <strong>{getCategoryReferenceCount(editingCategory.name)}명</strong> 있습니다. 
                          카테고리 코드를 변경하면 해당 강사들의 데이터와 연결이 끊어질 수 있습니다.
                        </p>
                        <p className="text-xs text-orange-600 mt-2">
                          • 카테고리 코드 변경은 권장하지 않습니다<br/>
                          • 표시명만 변경하는 것을 고려해보세요
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <FormField
                  control={categoryForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>카테고리 코드 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="예: IT, Business, Design" data-testid="input-category-name" />
                      </FormControl>
                      {editingCategory && getCategoryReferenceCount(editingCategory.name) > 0 && (
                        <p className="text-xs text-orange-600 mt-1">
                          ⚠️ 이 코드를 변경하면 {getCategoryReferenceCount(editingCategory.name)}명의 강사 연결이 끊어집니다
                        </p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={categoryForm.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>표시명 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="예: IT & 프로그래밍, 비즈니스, 디자인" data-testid="input-category-display-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={closeCategoryDialog}
                    data-testid="button-cancel-category"
                  >
                    취소
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                    data-testid="button-submit-category"
                  >
                    {createCategoryMutation.isPending || updateCategoryMutation.isPending ? (
                      "저장 중..."
                    ) : (
                      editingCategory ? "수정" : "추가"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Role Add/Edit Dialog */}
        <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingRole ? '역할 수정' : '새 역할 추가'}
              </DialogTitle>
            </DialogHeader>

            <Form {...roleForm}>
              <form onSubmit={roleForm.handleSubmit(onRoleSubmit)} className="space-y-4">
                <FormField
                  control={roleForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>역할 코드 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="예: admin, manager, viewer" data-testid="input-role-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={roleForm.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>표시명 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="예: 관리자, 매니저, 뷰어" data-testid="input-role-display-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={roleForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>설명</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="이 역할에 대한 설명을 입력하세요" data-testid="input-role-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={roleForm.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>활성 상태 *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-role-status">
                            <SelectValue placeholder="활성 상태를 선택하세요" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="true">활성</SelectItem>
                          <SelectItem value="false">비활성</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={closeRoleDialog}
                    data-testid="button-cancel-role"
                  >
                    취소
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createRoleMutation.isPending || updateRoleMutation.isPending}
                    data-testid="button-submit-role"
                  >
                    {createRoleMutation.isPending || updateRoleMutation.isPending ? (
                      "저장 중..."
                    ) : (
                      editingRole ? "수정" : "추가"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      <Footer />
    </div>
  );
}

export default AdminPage;