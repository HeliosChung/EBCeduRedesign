import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Upload, ImageIcon, ArrowLeft, Eye, Camera, FileImage, FileSpreadsheet, FileText, Download, Users, Settings, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertInstructorSchema } from "@shared/schema";
import { Link } from "wouter";
import PageUtilityLinks from "@/components/page-utility-links";
import Footer from "@/components/footer";
import type { Instructor, InsertInstructor, Category, InsertCategory, Role, InsertRole, Permission, InsertPermission } from "@shared/schema";
import { z } from "zod";

// 관리자 폼을 위한 스키마 (문자열 입력용)
const adminInstructorSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  title: z.string().min(1, "직책을 입력해주세요"),
  category: z.string().min(1, "카테고리를 선택해주세요"),
  imageUrl: z.string().optional(),
  skills: z.string().optional(),
  experience: z.string().optional(),
  education: z.string().optional(),
  teachingHistory: z.string().optional(),
  publications: z.string().optional(),
  papers: z.string().optional(),
  biography: z.string().optional(),
  specializations: z.string().optional()
});

// 카테고리 추가 폼 스키마
const categorySchema = z.object({
  name: z.string().min(1, "카테고리명을 입력해주세요"),
  displayName: z.string().min(1, "표시명을 입력해주세요"),
  description: z.string().optional(),
  icon: z.string().optional(),
  color: z.string().optional()
});

// 역할 추가/수정 폼 스키마
const roleSchema = z.object({
  name: z.string().min(1, "역할명을 입력해주세요"),
  displayName: z.string().min(1, "표시명을 입력해주세요"),
  description: z.string().optional(),
  isActive: z.string().optional()
});

type AdminInstructorForm = z.infer<typeof adminInstructorSchema>;
type CategoryForm = z.infer<typeof categorySchema>;
type RoleForm = z.infer<typeof roleSchema>;

function InstructorPreview({ formData }: { formData: Partial<AdminInstructorForm> }) {
  const categoryMap: Record<string, string> = {
    IT: "IT & 프로그래밍",
    Business: "비즈니스 & 마케팅", 
    Design: "디자인 & 크리에이티브"
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          미리보기
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start space-x-4">
          <div className="w-20 h-20 rounded-lg overflow-hidden border flex-shrink-0">
            {formData.imageUrl ? (
              <img 
                src={formData.imageUrl} 
                alt="프로필 미리보기"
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
              {formData.name || "강사 이름"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {formData.title || "직책/타이틀"}
            </p>
            <Badge variant="secondary" className="mt-2">
              {formData.category ? categoryMap[formData.category] : "카테고리"}
            </Badge>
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
                <Badge key={index} variant="outline" className="text-xs">
                  {skill.trim()}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadResults, setUploadResults] = useState<any>(null);
  const [changesetId, setChangesetId] = useState<string | null>(null);
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [showRollbackDialog, setShowRollbackDialog] = useState(false);
  
  // RBAC 관리 상태들
  const [activeTab, setActiveTab] = useState("instructors");
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isEditingRole, setIsEditingRole] = useState(false);
  
  // 카테고리 자동 생성 관련 상태들
  const [missingCategories, setMissingCategories] = useState<Array<{ category: string; instructors: Array<{ line: number; name: string }> }>>([]);
  const [currentMissingCategoryIndex, setCurrentMissingCategoryIndex] = useState(0);
  const [showCategoryConfirmDialog, setShowCategoryConfirmDialog] = useState(false);
  const [showCategoryInputDialog, setShowCategoryInputDialog] = useState(false);
  const [newCategoryDisplayName, setNewCategoryDisplayName] = useState("");
  const [pendingUploadData, setPendingUploadData] = useState<any>(null);
  const [originalUploadFile, setOriginalUploadFile] = useState<File | null>(null);

  const { data: instructors, isLoading } = useQuery<Instructor[]>({
    queryKey: ['/api/instructors'],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: uploadHistory, refetch: refetchHistory } = useQuery({
    queryKey: ['/api/admin/uploads'],
    enabled: showHistoryDialog,
  });

  // RBAC 관련 쿼리들
  const { data: roles } = useQuery<Role[]>({
    queryKey: ['/api/admin/roles'],
    enabled: activeTab === 'roles',
  });

  const { data: permissions } = useQuery<Permission[]>({
    queryKey: ['/api/admin/permissions'],
    enabled: activeTab === 'roles',
  });

  const { data: rolePermissions } = useQuery<Permission[]>({
    queryKey: ['/api/admin/roles', selectedRole?.id, 'permissions'],
    enabled: !!selectedRole,
  });

  const form = useForm<AdminInstructorForm>({
    resolver: zodResolver(adminInstructorSchema),
    defaultValues: {
      name: "",
      title: "",
      category: "",
      imageUrl: "",
      skills: "",
      experience: "",
      education: "",
      teachingHistory: "",
      publications: "",
      papers: "",
      biography: "",
      specializations: ""
    }
  });

  const categoryForm = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      displayName: "",
      description: "",
      icon: "",
      color: ""
    }
  });

  const roleForm = useForm<RoleForm>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: "",
      displayName: "",
      description: "",
      isActive: "true"
    }
  });

  // 실시간 폼 데이터 감시
  const watchedValues = useWatch({
    control: form.control
  });

  const createMutation = useMutation({
    mutationFn: async (formData: AdminInstructorForm) => {
      // 폼 데이터를 서버 스키마에 맞게 변환
      const instructorData: InsertInstructor = {
        name: formData.name,
        title: formData.title,
        category: formData.category,
        imageUrl: formData.imageUrl || "/api/placeholder/150/150",
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        experience: formData.experience ? formData.experience.split('\n').map(s => s.trim()).filter(Boolean) : [],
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
        body: JSON.stringify(instructorData)
      });

      if (!response.ok) {
        throw new Error('Failed to create instructor');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "강사가 성공적으로 추가되었습니다." });
    },
    onError: () => {
      toast({ title: "강사 추가에 실패했습니다.", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: AdminInstructorForm }) => {
      // 폼 데이터를 서버 스키마에 맞게 변환
      const instructorData: Partial<InsertInstructor> = {
        name: formData.name,
        title: formData.title,
        category: formData.category,
        imageUrl: formData.imageUrl || "/api/placeholder/150/150",
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        experience: formData.experience ? formData.experience.split('\n').map(s => s.trim()).filter(Boolean) : [],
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
        body: JSON.stringify(instructorData)
      });

      if (!response.ok) {
        throw new Error('Failed to update instructor');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      setIsDialogOpen(false);
      setEditingInstructor(null);
      form.reset();
      toast({ title: "강사 정보가 성공적으로 수정되었습니다." });
    },
    onError: () => {
      toast({ title: "강사 정보 수정에 실패했습니다.", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/instructors/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete instructor');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      toast({ title: "강사가 성공적으로 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "강사 삭제에 실패했습니다.", variant: "destructive" });
    }
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (formData: CategoryForm) => {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create category');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      setIsCategoryDialogOpen(false);
      categoryForm.reset();
      toast({ title: "카테고리가 성공적으로 추가되었습니다." });
    },
    onError: (error: Error) => {
      toast({ title: error.message || "카테고리 추가에 실패했습니다.", variant: "destructive" });
    }
  });

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);

    setUploadingImage(true);
    try {
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to upload image');
      }

      const data = await response.json();
      return data.url;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      const imageUrl = await uploadImage(file);
      form.setValue('imageUrl', imageUrl);
      toast({ title: "이미지가 성공적으로 업로드되었습니다." });
    } catch (error) {
      toast({ title: "이미지 업로드에 실패했습니다.", variant: "destructive" });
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
    const file = event.dataTransfer.files?.[0];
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
    form.setValue('imageUrl', instructor.imageUrl || '');
    form.setValue('skills', instructor.skills?.join(', ') || '');
    form.setValue('experience', instructor.experience?.join('\n') || '');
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

  const bulkUploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/admin/instructors/bulk-upload?dryRun=true', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Upload failed');
      }
      
      return result;
    },
    onSuccess: (data) => {
      setUploadResults(data);
      
      // 먼저 존재하지 않는 카테고리 확인
      if (data.missingCategories && data.missingCategories.length > 0) {
        setMissingCategories(data.missingCategories);
        setCurrentMissingCategoryIndex(0);
        setPendingUploadData(data);
        // 원본 파일을 보존 (카테고리 생성 후 재업로드용)
        setOriginalUploadFile(uploadFile);
        setUploadFile(null);
        setShowCategoryConfirmDialog(true);
        return;
      }
      
      // 카테고리 문제가 없으면 기존 로직 진행
      setUploadFile(null);
      if (data.requiresConfirmation) {
        setChangesetId(data.changesetId);
        setRequiresConfirmation(true);
        setShowRollbackDialog(true);
      } else {
        // 자동 커밋
        commitMutation.mutate(data.changesetId);
      }
    },
    onError: (error: Error) => {
      toast({ 
        title: "업로드 실패", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const commitMutation = useMutation({
    mutationFn: async (changesetId: string) => {
      const response = await fetch('/api/admin/instructors/bulk-upload/commit', {
        method: 'POST',
        body: JSON.stringify({ changesetId }),
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Commit failed');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      toast({ 
        title: "업로드 완료", 
        description: "강사 정보가 성공적으로 업로드되었습니다." 
      });
      setChangesetId(null);
      setRequiresConfirmation(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "커밋 실패", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const rollbackMutation = useMutation({
    mutationFn: async (changesetId: string) => {
      const response = await fetch('/api/admin/instructors/bulk-upload/rollback', {
        method: 'POST',
        body: JSON.stringify({ changesetId }),
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Rollback failed');
      }
      return result;
    },
    onSuccess: () => {
      toast({ 
        title: "롤백 완료", 
        description: "변경사항이 취소되었습니다." 
      });
      setChangesetId(null);
      setRequiresConfirmation(false);
      setShowRollbackDialog(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "롤백 실패", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const restoreMutation = useMutation({
    mutationFn: async (batchId: string) => {
      const response = await fetch(`/api/admin/uploads/${batchId}/restore`, {
        method: 'POST'
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Restore failed');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/instructors'] });
      refetchHistory();
      toast({ 
        title: "복구 완료", 
        description: "이전 상태로 성공적으로 복구되었습니다." 
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "복구 실패", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleBulkFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadFile(file);
      setUploadResults(null);
    }
  };

  const handleBulkUpload = () => {
    if (uploadFile) {
      bulkUploadMutation.mutate(uploadFile);
    }
  };

  const closeUploadDialog = () => {
    setIsUploadDialogOpen(false);
    setUploadFile(null);
    setUploadResults(null);
    setChangesetId(null);
    setRequiresConfirmation(false);
    setShowRollbackDialog(false);
    // 카테고리 관련 상태 초기화
    setMissingCategories([]);
    setCurrentMissingCategoryIndex(0);
    setShowCategoryConfirmDialog(false);
    setShowCategoryInputDialog(false);
    setNewCategoryDisplayName("");
    setPendingUploadData(null);
    setOriginalUploadFile(null);
  };

  const handleCommit = () => {
    if (changesetId) {
      commitMutation.mutate(changesetId);
    }
  };

  const handleRollback = () => {
    if (changesetId) {
      rollbackMutation.mutate(changesetId);
    }
  };

  const downloadErrorCSV = () => {
    if (!uploadResults?.errors) return;
    
    const csvContent = [
      ['라인', '이름', '상태', '오류 메시지'],
      ...uploadResults.errors.map((error: any) => [
        error.line,
        error.name,
        error.status,
        error.message
      ])
    ];
    
    const csvString = csvContent.map(row => 
      row.map((field: any) => `"${field}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `upload_errors_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 양식 다운로드 함수
  const handleTemplateDownload = (format: 'xlsx' | 'csv') => {
    const link = document.createElement('a');
    link.href = `/api/admin/instructors/template/${format}`;
    link.download = `강사등록양식.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 등록된 강사 일괄 다운로드 함수
  const handleBulkExport = (format: 'xlsx' | 'csv') => {
    const link = document.createElement('a');
    link.href = `/api/admin/instructors/export/${format}`;
    link.download = `등록강사목록.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 카테고리 생성 관련 함수들
  const handleCategoryConfirmYes = () => {
    setShowCategoryConfirmDialog(false);
    setShowCategoryInputDialog(true);
    setNewCategoryDisplayName(missingCategories[currentMissingCategoryIndex]?.category || "");
  };

  const handleCategoryConfirmNo = () => {
    // 현재 카테고리를 건너뛰고 다음 카테고리로 진행
    const nextIndex = currentMissingCategoryIndex + 1;
    if (nextIndex < missingCategories.length) {
      setCurrentMissingCategoryIndex(nextIndex);
    } else {
      // 모든 카테고리 처리 완료, 업로드 계속 진행
      setShowCategoryConfirmDialog(false);
      continueUploadWithoutMissingCategories();
    }
  };

  const handleCreateCategory = async () => {
    const currentCategory = missingCategories[currentMissingCategoryIndex];
    if (!currentCategory || !newCategoryDisplayName.trim()) return;

    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: currentCategory.category,
          displayName: newCategoryDisplayName.trim(),
          description: `자동 생성된 카테고리`,
          isActive: "true"
        })
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || '카테고리 생성에 실패했습니다.');
      }

      // 카테고리 목록 새로고침
      await queryClient.invalidateQueries({ queryKey: ['/api/categories'] });

      // 다음 카테고리로 진행
      const nextIndex = currentMissingCategoryIndex + 1;
      if (nextIndex < missingCategories.length) {
        setCurrentMissingCategoryIndex(nextIndex);
        setShowCategoryInputDialog(false);
        setShowCategoryConfirmDialog(true);
        setNewCategoryDisplayName("");
      } else {
        // 모든 카테고리 생성 완료, 업로드 재시도
        setShowCategoryInputDialog(false);
        retryUploadWithNewCategories();
      }

      toast({
        title: "카테고리 생성 완료",
        description: `'${newCategoryDisplayName}' 카테고리가 생성되었습니다.`
      });

    } catch (error: any) {
      toast({
        title: "카테고리 생성 실패",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const continueUploadWithoutMissingCategories = async () => {
    if (!pendingUploadData) return;
    
    try {
      // 기존 changeset 롤백 (부분적 데이터는 완전히 제거)
      if (pendingUploadData.changesetId) {
        await fetch('/api/admin/instructors/bulk-upload/rollback', {
          method: 'POST',
          body: JSON.stringify({ changesetId: pendingUploadData.changesetId }),
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      toast({
        title: "일부 업로드 취소",
        description: "선택하지 않은 카테고리의 강사 데이터는 업로드되지 않았습니다.",
        variant: "destructive"
      });
      
    } catch (error) {
      console.error('Error rolling back changeset:', error);
    }
    
    // 상태 초기화
    setMissingCategories([]);
    setCurrentMissingCategoryIndex(0);
    setPendingUploadData(null);
    setOriginalUploadFile(null);
    
    // 업로드 다이얼로그 닫기
    closeUploadDialog();
  };


  const retryUploadWithNewCategories = async () => {
    if (!originalUploadFile || !pendingUploadData) return;
    
    try {
      // 기존 changeset 롤백 (부분적 데이터 제거)
      if (pendingUploadData.changesetId) {
        await fetch('/api/admin/instructors/bulk-upload/rollback', {
          method: 'POST',
          body: JSON.stringify({ changesetId: pendingUploadData.changesetId }),
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      toast({
        title: "업로드 재시작",
        description: "새로 생성된 카테고리와 함께 업로드를 재시작합니다."
      });
      
      // 상태 초기화 (새 업로드 시작 전에)
      setMissingCategories([]);
      setCurrentMissingCategoryIndex(0);
      setPendingUploadData(null);
      const fileToUpload = originalUploadFile;  // 파일 참조 보존
      setOriginalUploadFile(null);
      
      // 모든 카테고리가 생성되었으므로 원본 파일로 새로 업로드
      setUploadFile(fileToUpload);
      bulkUploadMutation.mutate(fileToUpload);
      
    } catch (error: any) {
      toast({
        title: "업로드 재시작 실패",
        description: "업로드를 다시 시작하는데 문제가 발생했습니다.",
        variant: "destructive"
      });
      
      // 에러 시에도 상태 초기화
      setMissingCategories([]);
      setCurrentMissingCategoryIndex(0);
      setPendingUploadData(null);
      setOriginalUploadFile(null);
    }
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
          {/* 제목 영역 */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6 mb-6">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <PageUtilityLinks />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground">관리자 대시보드</h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">시스템을 효과적으로 관리하고 제어하세요</p>
              </div>
            </div>
            
            {/* 모바일에서는 별도 행으로, 데스크탑에서는 우측 정렬 */}
            <div className="flex justify-center lg:justify-end">
              <Button 
                variant="outline" 
                onClick={() => setShowHistoryDialog(true)}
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
                      data-testid="button-bulk-upload"
                      className="bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100 hover:border-blue-400 dark:bg-blue-900/50 dark:border-blue-600 dark:text-blue-200 dark:hover:bg-blue-800/50 text-xs sm:text-sm w-full"
                    >
                      <Upload className="w-4 h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">엑셀 일괄 업로드</span>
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
                    {/* 파일 업로드 영역 */}
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                        <div className="text-center">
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

                    {/* 필드 매핑 가이드 */}
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">Excel/CSV 파일 형식 가이드</h4>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p><strong>필수 컬럼:</strong> name(이름), title(직책), category(카테고리)</p>
                        <p><strong>선택 컬럼:</strong> imageUrl(사진링크), skills(기술스택), experience(경력), education(학력), 
                        teachingHistory(강의이력), publications(저서), papers(논문), biography(소개), specializations(전문분야)</p>
                        <p><strong>참고:</strong> 배열 데이터는 쉼표(,) 또는 세미콜론(;)으로 구분하여 입력하세요.</p>
                      </div>
                    </div>

                    {/* 업로드 결과 */}
                    {uploadResults && (
                      <div className="space-y-3">
                        <h4 className="font-medium">업로드 결과</h4>
                        <div className="grid grid-cols-4 gap-4 text-center">
                          <div className="p-3 bg-muted rounded-lg">
                            <div className="text-lg font-bold">{uploadResults.results.total}</div>
                            <div className="text-xs text-muted-foreground">총 항목</div>
                          </div>
                          <div className="p-3 bg-green-50 text-green-700 rounded-lg">
                            <div className="text-lg font-bold">{uploadResults.results.success}</div>
                            <div className="text-xs">성공</div>
                          </div>
                          <div className="p-3 bg-red-50 text-red-700 rounded-lg">
                            <div className="text-lg font-bold">{uploadResults.results.failed}</div>
                            <div className="text-xs">실패</div>
                          </div>
                          <div className="p-3 bg-yellow-50 text-yellow-700 rounded-lg">
                            <div className="text-lg font-bold">{uploadResults.results.duplicates}</div>
                            <div className="text-xs">중복</div>
                          </div>
                        </div>
                        
                        {uploadResults.results.details && uploadResults.results.details.length > 0 && (
                          <div className="max-h-40 overflow-y-auto border rounded-lg">
                            <table className="w-full text-sm">
                              <thead className="bg-muted">
                                <tr>
                                  <th className="text-left p-2">행</th>
                                  <th className="text-left p-2">이름</th>
                                  <th className="text-left p-2">상태</th>
                                  <th className="text-left p-2">메시지</th>
                                </tr>
                              </thead>
                              <tbody>
                                {uploadResults.results.details.map((detail: any, index: number) => (
                                  <tr key={index} className="border-t">
                                    <td className="p-2">{detail.line}</td>
                                    <td className="p-2">{detail.name}</td>
                                    <td className="p-2">
                                      <Badge 
                                        variant={detail.status === 'success' ? 'default' : 
                                                detail.status === 'duplicate' ? 'secondary' : 'destructive'}
                                      >
                                        {detail.status === 'success' ? '성공' : 
                                         detail.status === 'duplicate' ? '중복' : '실패'}
                                      </Badge>
                                    </td>
                                    <td className="p-2 text-xs text-muted-foreground">{detail.message}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex justify-between pt-4">
                      <div className="flex space-x-2">
                        {uploadResults?.errors && uploadResults.errors.length > 0 && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={downloadErrorCSV}
                            data-testid="button-download-errors"
                          >
                            오류 CSV 다운로드
                          </Button>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button type="button" variant="outline" onClick={closeUploadDialog} data-testid="button-upload-cancel">
                          {uploadResults ? '닫기' : '취소'}
                        </Button>
                        {!uploadResults && (
                          <Button 
                            onClick={handleBulkUpload}
                            disabled={!uploadFile || bulkUploadMutation.isPending}
                            data-testid="button-upload-submit"
                          >
                            {bulkUploadMutation.isPending ? '업로드 중...' : '업로드 시작'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

                <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      data-testid="button-add-category"
                      className="bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100 hover:border-blue-400 dark:bg-blue-900/50 dark:border-blue-600 dark:text-blue-200 dark:hover:bg-blue-800/50 text-xs sm:text-sm w-full"
                    >
                      <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">카테고리 추가</span>
                      <span className="sm:hidden">카테고리</span>
                    </Button>
                  </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>새 카테고리 추가</DialogTitle>
                  </DialogHeader>
                  
                  <Form {...categoryForm}>
                    <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
                      <FormField
                        control={categoryForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>카테고리명 (영문) *</FormLabel>
                            <FormControl>
                              <Input placeholder="예: DataScience" {...field} data-testid="input-category-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={categoryForm.control}
                        name="displayName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>표시명 (한국어) *</FormLabel>
                            <FormControl>
                              <Input placeholder="예: 데이터 사이언스" {...field} data-testid="input-category-display-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={categoryForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>설명</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="카테고리에 대한 간단한 설명을 입력하세요" 
                                rows={3}
                                {...field} 
                                data-testid="textarea-category-description"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={categoryForm.control}
                        name="icon"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>아이콘</FormLabel>
                            <FormControl>
                              <Input placeholder="예: Database" {...field} data-testid="input-category-icon" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={categoryForm.control}
                        name="color"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>색상 클래스</FormLabel>
                            <FormControl>
                              <Input placeholder="예: bg-blue-600 text-white" {...field} data-testid="input-category-color" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={closeCategoryDialog} data-testid="button-category-cancel">
                          취소
                        </Button>
                        <Button 
                          type="submit" 
                          data-testid="button-category-save"
                          disabled={createCategoryMutation.isPending}
                        >
                          {createCategoryMutation.isPending ? '추가 중...' : '카테고리 추가'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      onClick={() => setEditingInstructor(null)} 
                      data-testid="button-add-instructor" 
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm w-full xs:col-span-2 lg:col-span-1"
                    >
                      <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">새 강사 추가</span>
                      <span className="sm:hidden">강사 추가</span>
                    </Button>
                  </DialogTrigger>
              <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl">
                    {editingInstructor ? '강사 정보 수정' : '새 강사 추가'}
                  </DialogTitle>
                </DialogHeader>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* 폼 영역 */}
                  <div className="lg:col-span-2">
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        {/* 기본 정보 섹션 */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">기본 정보</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>이름 *</FormLabel>
                                    <FormControl>
                                      <Input placeholder="강사 이름" {...field} data-testid="input-instructor-name" />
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
                                      <Input placeholder="예: 시니어 개발자" {...field} data-testid="input-instructor-title" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>

                            <FormField
                              control={form.control}
                              name="category"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>카테고리 *</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-instructor-category">
                                        <SelectValue placeholder="카테고리 선택" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {categories && categories.map((category) => (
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

                            <FormField
                              control={form.control}
                              name="biography"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>자기소개</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder="강사의 배경과 전문성을 간단히 소개해주세요" 
                                      rows={3}
                                      {...field} 
                                      data-testid="textarea-biography"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </CardContent>
                        </Card>

                        {/* 이미지 업로드 섹션 */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Camera className="w-5 h-5" />
                              프로필 이미지
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <FormField
                              control={form.control}
                              name="imageUrl"
                              render={({ field }) => (
                                <FormItem>
                                  <div className="space-y-4">
                                    {/* 이미지 미리보기 */}
                                    {field.value && (
                                      <div className="w-32 h-32 rounded-lg overflow-hidden border mx-auto">
                                        <img 
                                          src={field.value} 
                                          alt="프로필 미리보기" 
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                    )}
                                    
                                    {/* 드래그 앤 드롭 영역 */}
                                    <div
                                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                                        dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
                                      }`}
                                      onDrop={handleDrop}
                                      onDragOver={handleDragOver}
                                      onDragLeave={handleDragLeave}
                                    >
                                      <FileImage className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                                      <p className="text-sm text-muted-foreground mb-4">
                                        이미지를 드래그하여 업로드하거나 파일을 선택하세요
                                      </p>
                                      <div className="flex items-center justify-center gap-4">
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={handleImageFileSelect}
                                          className="hidden"
                                          id="image-upload"
                                          data-testid="input-image-upload"
                                        />
                                        <label htmlFor="image-upload">
                                          <Button 
                                            type="button" 
                                            variant="outline" 
                                            asChild
                                            disabled={uploadingImage}
                                          >
                                            <span>
                                              {uploadingImage ? (
                                                <>업로드 중...</>
                                              ) : (
                                                <>
                                                  <Upload className="w-4 h-4 mr-2" />
                                                  파일 선택
                                                </>
                                              )}
                                            </span>
                                          </Button>
                                        </label>
                                      </div>
                                    </div>
                                    
                                    {/* URL 직접 입력 */}
                                    <div className="relative">
                                      <FormControl>
                                        <Input 
                                          placeholder="또는 이미지 URL을 직접 입력하세요" 
                                          {...field} 
                                          data-testid="input-image-url"
                                        />
                                      </FormControl>
                                    </div>
                                  </div>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </CardContent>
                        </Card>

                        {/* 전문성 섹션 */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">전문성 & 기술</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <FormField
                              control={form.control}
                              name="skills"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>전문 기술 (쉼표로 구분)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="React, Node.js, Python, AWS" {...field} data-testid="input-skills" />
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
                                  <FormLabel>특화 분야 (쉼표로 구분)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="웹 개발, 데이터 분석, AI/ML" {...field} data-testid="input-specializations" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </CardContent>
                        </Card>

                        {/* 경력 정보 섹션 */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">경력 정보</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <FormField
                              control={form.control}
                              name="experience"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>주요 경력 (줄바꿈으로 구분)</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder={`네이버 시니어 개발자 (2018-2023)\n스타트업 CTO 경험 (2015-2018)\n개발 경력 10년`}
                                      rows={4}
                                      {...field} 
                                      data-testid="textarea-experience"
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
                                      placeholder={`네이버 커넥트재단 강사 3년\n삼성 멀티캠퍼스 강사 2년\n부트캠프 멘토 경험`}
                                      rows={4}
                                      {...field} 
                                      data-testid="textarea-teaching-history"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </CardContent>
                        </Card>

                        {/* 학력 및 연구 섹션 */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">학력 & 연구</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <FormField
                              control={form.control}
                              name="education"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>학력 (줄바꿈으로 구분)</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder={`서울대학교 컴퓨터공학과 학사\nKAIST 소프트웨어대학원 석사`}
                                      rows={3}
                                      {...field} 
                                      data-testid="textarea-education"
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
                                  <FormLabel>저서 (줄바꿈으로 구분)</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder={`실전 React 개발 가이드 (2022)\nNode.js 백엔드 개발 실무 (2023)`}
                                      rows={3}
                                      {...field} 
                                      data-testid="textarea-publications"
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
                                  <FormLabel>논문 (줄바꿈으로 구분)</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder={`웹 프레임워크 성능 최적화 연구 (2023, 정보과학회)`}
                                      rows={3}
                                      {...field} 
                                      data-testid="textarea-papers"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </CardContent>
                        </Card>

                        <div className="flex justify-end space-x-3 pt-4">
                          <Button type="button" variant="outline" onClick={closeDialog} data-testid="button-cancel">
                            취소
                          </Button>
                          <Button 
                            type="submit" 
                            data-testid="button-save-instructor"
                            disabled={createMutation.isPending || updateMutation.isPending}
                          >
                            {createMutation.isPending || updateMutation.isPending 
                              ? '저장 중...' 
                              : editingInstructor ? '수정 완료' : '강사 추가'
                            }
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </div>

                  {/* 실시간 미리보기 */}
                  <div className="lg:col-span-1">
                    <div className="sticky top-4">
                      <InstructorPreview formData={watchedValues} />
                    </div>
                  </div>
                </div>
              </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* 메인 탭 메뉴 */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="instructors" className="flex items-center gap-2" data-testid="tab-instructors">
              <Users className="w-4 h-4" />
              강사 관리
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex items-center gap-2" data-testid="tab-roles">
              <Shield className="w-4 h-4" />
              역할 관리
            </TabsTrigger>
          </TabsList>

          {/* 강사 관리 탭 */}
          <TabsContent value="instructors" className="space-y-8">
            {/* 통계 카드 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-primary">
                {Array.isArray(instructors) ? instructors.length : 0}
              </div>
              <p className="text-sm text-muted-foreground">총 강사 수</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-blue-600">
                {Array.isArray(instructors) ? instructors.filter(i => i.category === 'IT').length : 0}
              </div>
              <p className="text-sm text-muted-foreground">IT 강사</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-green-600">
                {Array.isArray(instructors) ? instructors.filter(i => i.category === 'Business').length : 0}
              </div>
              <p className="text-sm text-muted-foreground">비즈니스 강사</p>
            </CardContent>
          </Card>
        </div>

        {/* 강사 목록 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(instructors) && instructors.map((instructor: Instructor) => (
            <Card key={instructor.id} className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`instructor-card-${instructor.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden border flex-shrink-0">
                    {instructor.imageUrl ? (
                      <img 
                        src={instructor.imageUrl} 
                        alt={instructor.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{instructor.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">{instructor.title}</p>
                    <Badge variant="secondary" className="mt-2">
                      {instructor.category === 'IT' ? 'IT & 프로그래밍' : 
                       instructor.category === 'Business' ? '비즈니스 & 마케팅' : 
                       '디자인 & 크리에이티브'}
                    </Badge>
                  </div>
                </div>
                
                {instructor.biography && (
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                    {instructor.biography}
                  </p>
                )}
                
                {instructor.skills && instructor.skills.length > 0 && (
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-1">
                      {instructor.skills.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {instructor.skills.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{instructor.skills.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="mt-4 flex justify-end space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => openEditDialog(instructor)}
                    data-testid={`button-edit-${instructor.id}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleDelete(instructor.id)}
                    data-testid={`button-delete-${instructor.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {(!instructors || !Array.isArray(instructors) || instructors.length === 0) && (
          <Card className="p-12">
            <div className="text-center">
              <ImageIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">아직 등록된 강사가 없습니다</h3>
              <p className="text-muted-foreground mb-6">첫 번째 강사를 추가하여 시작해보세요</p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                강사 추가하기
              </Button>
            </div>
          </Card>
        )}

        {/* 롤백 프롬프트 다이얼로그 */}
        <Dialog open={showRollbackDialog} onOpenChange={setShowRollbackDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>업로드 오류 발견</DialogTitle>
              <p className="text-sm text-muted-foreground">
                업로드 중 오류가 발견되었습니다. 변경 사항을 취소하고 이전 상태로 되돌리시겠습니까?
              </p>
            </DialogHeader>
            
            <div className="space-y-4">
              {uploadResults && (
                <div className="text-sm text-muted-foreground">
                  <p>총 {uploadResults.summary?.total}개 중 {uploadResults.summary?.failed}개 실패, {uploadResults.summary?.duplicates}개 중복</p>
                </div>
              )}
              
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={handleRollback}
                  disabled={rollbackMutation.isPending}
                  data-testid="button-confirm-rollback"
                >
                  예 - 되돌리기
                </Button>
                <Button 
                  onClick={() => setShowRollbackDialog(false)}
                  disabled={rollbackMutation.isPending}
                  data-testid="button-cancel-rollback"
                >
                  아니오 - 오류 확인
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 업로드 이력 관리 다이얼로그 */}
        <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>업로드 이력</DialogTitle>
              <p className="text-sm text-muted-foreground">
                최근 업로드 기록을 확인하고 이전 상태로 복구할 수 있습니다.
              </p>
            </DialogHeader>
            
            <div className="space-y-4">
              {uploadHistory && Array.isArray(uploadHistory) && uploadHistory.length > 0 ? (
                <div className="max-h-96 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-3">업로드 시간</th>
                        <th className="text-left p-3">파일명</th>
                        <th className="text-left p-3">상태</th>
                        <th className="text-left p-3">결과</th>
                        <th className="text-left p-3">작업</th>
                      </tr>
                    </thead>
                    <tbody>
                      {uploadHistory.map((batch: any) => {
                        const summary = JSON.parse(batch.summaryJson || '{}');
                        return (
                          <tr key={batch.id} className="border-t">
                            <td className="p-3">
                              {new Date(batch.createdAt).toLocaleString('ko-KR')}
                            </td>
                            <td className="p-3">{batch.fileName}</td>
                            <td className="p-3">
                              <Badge 
                                variant={
                                  batch.status === 'committed' ? 'default' :
                                  batch.status === 'rolled_back' ? 'destructive' : 'secondary'
                                }
                              >
                                {batch.status === 'committed' ? '완료' :
                                 batch.status === 'rolled_back' ? '롤백됨' : '대기중'}
                              </Badge>
                            </td>
                            <td className="p-3">
                              <span className="text-xs text-muted-foreground">
                                성공: {summary.success || 0}, 실패: {summary.failed || 0}, 중복: {summary.duplicates || 0}
                              </span>
                            </td>
                            <td className="p-3">
                              {batch.status === 'committed' && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => restoreMutation.mutate(batch.id)}
                                  disabled={restoreMutation.isPending}
                                  data-testid={`button-restore-${batch.id}`}
                                >
                                  이전 상태로 복구
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  업로드 이력이 없습니다.
                </div>
              )}
              
              <div className="flex justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowHistoryDialog(false)}
                  data-testid="button-close-history"
                >
                  닫기
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 카테고리 생성 확인 다이얼로그 */}
        <Dialog open={showCategoryConfirmDialog} onOpenChange={setShowCategoryConfirmDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>존재하지 않는 카테고리 발견</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {missingCategories.length > 0 && currentMissingCategoryIndex < missingCategories.length && (
                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    새 카테고리 <strong>'{missingCategories[currentMissingCategoryIndex]?.category}'</strong>이(가) 존재하지 않습니다.
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    이 카테고리에 속한 강사: {missingCategories[currentMissingCategoryIndex]?.instructors.length}명
                  </p>
                  <div className="bg-muted p-3 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">해당 강사 목록:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {missingCategories[currentMissingCategoryIndex]?.instructors.slice(0, 3).map((instructor, idx) => (
                        <li key={idx}>• {instructor.name} (라인 {instructor.line})</li>
                      ))}
                      {missingCategories[currentMissingCategoryIndex]?.instructors.length > 3 && (
                        <li className="text-xs">... 외 {missingCategories[currentMissingCategoryIndex].instructors.length - 3}명</li>
                      )}
                    </ul>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    새 카테고리를 생성하시겠습니까?
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={handleCategoryConfirmNo}
                  data-testid="button-category-confirm-no"
                >
                  아니오 (건너뛰기)
                </Button>
                <Button 
                  onClick={handleCategoryConfirmYes}
                  data-testid="button-category-confirm-yes"
                >
                  예 (생성하기)
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 카테고리명 입력 다이얼로그 */}
        <Dialog open={showCategoryInputDialog} onOpenChange={setShowCategoryInputDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>새 카테고리 생성</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {missingCategories.length > 0 && currentMissingCategoryIndex < missingCategories.length && (
                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    카테고리 <strong>'{missingCategories[currentMissingCategoryIndex]?.category}'</strong>의 한국어 표시명을 입력해주세요.
                  </p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium">카테고리명 (영문)</label>
                      <Input 
                        value={missingCategories[currentMissingCategoryIndex]?.category || ""} 
                        disabled
                        className="bg-muted"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">표시명 (한국어) *</label>
                      <Input 
                        value={newCategoryDisplayName}
                        onChange={(e) => setNewCategoryDisplayName(e.target.value)}
                        placeholder="예: 데이터 사이언스"
                        data-testid="input-new-category-display-name"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCategoryInputDialog(false)}
                  data-testid="button-category-input-cancel"
                >
                  취소
                </Button>
                <Button 
                  onClick={handleCreateCategory}
                  disabled={!newCategoryDisplayName.trim()}
                  data-testid="button-category-input-create"
                >
                  생성하기
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

          </TabsContent>

          {/* 역할 관리 탭 */}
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