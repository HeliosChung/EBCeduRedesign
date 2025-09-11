import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Upload, ImageIcon, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertInstructorSchema } from "@shared/schema";
import { Link } from "wouter";
import type { Instructor, InsertInstructor } from "@shared/schema";
import { z } from "zod";

// 관리자 폼을 위한 스키마 (문자열 입력용)
const adminInstructorSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  title: z.string().min(1, "직책을 입력해주세요"),
  category: z.enum(["IT", "Business", "Design"]),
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

type AdminInstructorForm = z.infer<typeof adminInstructorSchema>;

export default function AdminPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const { data: instructors, isLoading } = useQuery<Instructor[]>({
    queryKey: ['/api/instructors'],
  });

  const form = useForm<AdminInstructorForm>({
    resolver: zodResolver(adminInstructorSchema),
    defaultValues: {
      name: "",
      title: "",
      category: "IT",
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

  const createMutation = useMutation({
    mutationFn: async (formData: AdminInstructorForm) => {
      // 폼 데이터를 서버 스키마에 맞게 변환
      const instructorData: InsertInstructor = {
        name: formData.name,
        title: formData.title,
        category: (formData.category || "IT") as "IT" | "Business" | "Design",
        imageUrl: formData.imageUrl || undefined,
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
        category: (formData.category || "IT") as "IT" | "Business" | "Design",
        imageUrl: formData.imageUrl || undefined,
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

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const imageUrl = await uploadImage(file);
        form.setValue('imageUrl', imageUrl);
        toast({ title: "이미지가 성공적으로 업로드되었습니다." });
      } catch (error) {
        toast({ title: "이미지 업로드에 실패했습니다.", variant: "destructive" });
      }
    }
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/">
                <Button variant="outline" size="sm" data-testid="button-back-home">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  홈으로 돌아가기
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-foreground">강사 관리</h1>
                <p className="text-muted-foreground mt-1">강사 프로필을 추가하고 관리하세요</p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingInstructor(null)} data-testid="button-add-instructor">
                  <Plus className="w-4 h-4 mr-2" />
                  새 강사 추가
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingInstructor ? '강사 정보 수정' : '새 강사 추가'}
                  </DialogTitle>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* 기본 정보 */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">기본 정보</h3>
                        
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>이름</FormLabel>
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
                              <FormLabel>직책/타이틀</FormLabel>
                              <FormControl>
                                <Input placeholder="예: 시니어 개발자" {...field} data-testid="input-instructor-title" />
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
                              <FormLabel>카테고리</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-instructor-category">
                                    <SelectValue placeholder="카테고리 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="IT">IT & 프로그래밍</SelectItem>
                                  <SelectItem value="Business">비즈니스 & 마케팅</SelectItem>
                                  <SelectItem value="Design">디자인 & 크리에이티브</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* 이미지 업로드 */}
                        <FormField
                          control={form.control}
                          name="imageUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>프로필 이미지</FormLabel>
                              <div className="space-y-4">
                                {field.value && (
                                  <div className="w-24 h-24 rounded-lg overflow-hidden border">
                                    <img 
                                      src={field.value} 
                                      alt="프로필 미리보기" 
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                                <div className="flex items-center space-x-2">
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    id="image-upload"
                                    data-testid="input-image-upload"
                                  />
                                  <label htmlFor="image-upload">
                                    <Button 
                                      type="button" 
                                      variant="outline" 
                                      disabled={uploadingImage}
                                      asChild
                                    >
                                      <span>
                                        {uploadingImage ? (
                                          <>업로드 중...</>
                                        ) : (
                                          <>
                                            <Upload className="w-4 h-4 mr-2" />
                                            이미지 선택
                                          </>
                                        )}
                                      </span>
                                    </Button>
                                  </label>
                                  <FormControl>
                                    <Input 
                                      placeholder="또는 이미지 URL 직접 입력" 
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
                      </div>

                      {/* 상세 정보 */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">상세 정보</h3>

                        <FormField
                          control={form.control}
                          name="skills"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>전문 기술 (쉼표로 구분)</FormLabel>
                              <FormControl>
                                <Input placeholder="React, Node.js, Python" {...field} data-testid="input-skills" />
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
                                <Input placeholder="웹 개발, 데이터 분석" {...field} data-testid="input-specializations" />
                              </FormControl>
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
                                  placeholder="강사의 배경과 전문성을 설명해주세요" 
                                  rows={4}
                                  {...field} 
                                  data-testid="textarea-biography"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* 경력 및 학력 정보 */}
                    <Separator />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">경력 정보</h3>
                        
                        <FormField
                          control={form.control}
                          name="experience"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>주요 경력 (줄바꿈으로 구분)</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder={`전 네이버 시니어 개발자\n스타트업 CTO 경험\n개발 경력 10년`}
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
                                  placeholder={`네이버 커넥트재단 강사 3년\n삼성 멀티캠퍼스 강사 2년`}
                                  rows={4}
                                  {...field} 
                                  data-testid="textarea-teaching-history"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">학력 및 연구</h3>
                        
                        <FormField
                          control={form.control}
                          name="education"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>학력 (줄바꿈으로 구분)</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder={`서울대학교 컴퓨터공학과 학사\nKAIST 소프트웨어대학원 석사`}
                                  rows={4}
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
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                      <Button type="button" variant="outline" onClick={closeDialog} data-testid="button-cancel">
                        취소
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createMutation.isPending || updateMutation.isPending}
                        data-testid="button-save-instructor"
                      >
                        {createMutation.isPending || updateMutation.isPending 
                          ? '저장 중...' 
                          : editingInstructor ? '수정' : '추가'
                        }
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* 강사 목록 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(instructors) && instructors.map((instructor: Instructor) => (
            <Card key={instructor.id} className="overflow-hidden" data-testid={`instructor-card-${instructor.id}`}>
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
                      {instructor.category}
                    </Badge>
                  </div>
                </div>
                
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
                    disabled={deleteMutation.isPending}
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
              <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">아직 등록된 강사가 없습니다</h3>
              <p className="text-muted-foreground mb-4">첫 번째 강사를 추가해보세요</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                강사 추가하기
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}