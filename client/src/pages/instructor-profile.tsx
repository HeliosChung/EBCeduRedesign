import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useDocumentHead } from "@/hooks/use-document-head";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { User, Edit3, Save, AlertCircle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Instructor, InsertInstructor } from "@shared/schema";

// Form schema for instructor profile updates
const instructorUpdateSchema = z.object({
  name: z.string().min(1, "이름을 입력해주세요"),
  title: z.string().min(1, "직책을 입력해주세요"),
  category: z.enum(["IT", "Business", "Design"], {
    required_error: "카테고리를 선택해주세요"
  }),
  imageUrl: z.string().url("올바른 이미지 URL을 입력해주세요").optional().or(z.literal("")),
  biography: z.string().optional(),
  experience: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  education: z.array(z.string()).default([]),
  teachingHistory: z.array(z.string()).default([]),
  publications: z.array(z.string()).default([]),
  papers: z.array(z.string()).default([]),
  specializations: z.array(z.string()).default([])
});

type InstructorUpdateForm = z.infer<typeof instructorUpdateSchema>;

// Helper function to convert arrays to comma-separated strings for form display
function arrayToString(arr?: string[]): string {
  return arr?.join(", ") || "";
}

// Helper function to convert comma-separated strings to arrays
function stringToArray(str: string): string[] {
  return str.split(",").map(s => s.trim()).filter(s => s.length > 0);
}

export default function InstructorProfile() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  useDocumentHead({
    title: "강사 프로필 관리 | 이비씨에듀",
    description: "강사 프로필을 관리하고 수정 요청을 제출하세요"
  });

  // Fetch user's instructor profiles
  const { data: instructors, isLoading: instructorsLoading, error: instructorsError } = useQuery<Instructor[]>({
    queryKey: ['/api/me/instructors'],
    enabled: !!user
  });

  // Create profile update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: InstructorUpdateForm) => {
      if (!currentInstructor) throw new Error("강사 프로필을 찾을 수 없습니다");
      
      const updateData: Partial<InsertInstructor> = {
        ...data,
        experience: data.experience?.length ? data.experience : undefined,
        skills: data.skills?.length ? data.skills : undefined,
        education: data.education?.length ? data.education : undefined,
        teachingHistory: data.teachingHistory?.length ? data.teachingHistory : undefined,
        publications: data.publications?.length ? data.publications : undefined,
        papers: data.papers?.length ? data.papers : undefined,
        specializations: data.specializations?.length ? data.specializations : undefined
      };

      const response = await apiRequest(
        'PUT',
        `/api/me/instructors/${currentInstructor.id}`,
        updateData
      );
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/me/instructors'] });
      toast({
        title: "프로필 수정 요청 제출 완료",
        description: "관리자 검토 후 변경사항이 반영됩니다."
      });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast({
        title: "프로필 수정 실패",
        description: error.message || "프로필 수정 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  });

  // Currently selected instructor
  const [selectedCategory, setSelectedCategory] = useState<string>("IT");
  const currentInstructor = instructors?.find(inst => inst.category === selectedCategory);

  // Form setup
  const form = useForm<InstructorUpdateForm>({
    resolver: zodResolver(instructorUpdateSchema),
    defaultValues: {
      name: "",
      title: "",
      category: "IT",
      imageUrl: "",
      biography: "",
      experience: [],
      skills: [],
      education: [],
      teachingHistory: [],
      publications: [],
      papers: [],
      specializations: []
    }
  });

  // Update form when instructor changes
  useEffect(() => {
    if (currentInstructor && !form.formState.isDirty) {
      form.reset({
        name: currentInstructor.name,
        title: currentInstructor.title,
        category: currentInstructor.category as "IT" | "Business" | "Design",
        imageUrl: currentInstructor.imageUrl || "",
        biography: currentInstructor.biography || "",
        experience: currentInstructor.experience || [],
        skills: currentInstructor.skills || [],
        education: currentInstructor.education || [],
        teachingHistory: currentInstructor.teachingHistory || [],
        publications: currentInstructor.publications || [],
        papers: currentInstructor.papers || [],
        specializations: currentInstructor.specializations || []
      });
    }
  }, [currentInstructor, form]);

  const onSubmit = (data: InstructorUpdateForm) => {
    updateProfileMutation.mutate(data);
  };

  const getCategoryDisplayName = (category: string) => {
    const nameMap = {
      'IT': 'IT & 프로그래밍',
      'Business': '비즈니스 & 마케팅',
      'Design': '디자인 & 크리에이티브'
    } as const;
    return nameMap[category as keyof typeof nameMap] || category;
  };

  // Loading states
  if (authLoading || instructorsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Error state
  if (instructorsError) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              강사 프로필을 불러오는데 실패했습니다. 페이지를 새로고침해주세요.
            </AlertDescription>
          </Alert>
        </div>
        <Footer />
      </div>
    );
  }

  // No instructor profiles
  if (!instructors || instructors.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">강사 프로필이 없습니다</h2>
              <p className="text-muted-foreground mb-4">
                아직 강사로 등록되지 않았습니다. 관리자에게 문의하여 강사 등록을 요청해주세요.
              </p>
              <Button variant="outline" onClick={() => window.location.href = "/inquiry"}>
                문의하기
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="title-instructor-profile">
            강사 프로필 관리
          </h1>
          <p className="text-muted-foreground">
            프로필을 수정하시면 관리자 검토 후 변경사항이 반영됩니다.
          </p>
        </div>

        {/* Category Selection */}
        {instructors.length > 1 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">카테고리 선택</CardTitle>
              <CardDescription>수정할 프로필의 카테고리를 선택하세요</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {instructors.map((instructor) => (
                  <Button
                    key={instructor.category}
                    variant={selectedCategory === instructor.category ? "default" : "outline"}
                    onClick={() => setSelectedCategory(instructor.category)}
                    data-testid={`button-category-${instructor.category.toLowerCase()}`}
                  >
                    <Badge variant="secondary" className="mr-2">
                      {getCategoryDisplayName(instructor.category)}
                    </Badge>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Current Profile Display / Edit Form */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  {getCategoryDisplayName(selectedCategory)} 프로필
                </CardTitle>
                <CardDescription>
                  {isEditing ? "프로필 정보를 수정하세요" : "현재 프로필 정보"}
                </CardDescription>
              </div>
              <Button
                variant={isEditing ? "outline" : "default"}
                onClick={() => {
                  if (isEditing) {
                    form.reset();
                  }
                  setIsEditing(!isEditing);
                }}
                data-testid="button-toggle-edit"
              >
                {isEditing ? (
                  <>취소</>
                ) : (
                  <>
                    <Edit3 className="h-4 w-4 mr-2" />
                    수정하기
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {currentInstructor ? (
              isEditing ? (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Tabs defaultValue="basic" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="basic">기본 정보</TabsTrigger>
                        <TabsTrigger value="professional">전문 정보</TabsTrigger>
                        <TabsTrigger value="detailed">상세 정보</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="basic" className="space-y-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>이름</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="input-name" />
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
                              <FormLabel>직책</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="input-title" />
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
                                  <SelectTrigger data-testid="select-category">
                                    <SelectValue placeholder="카테고리를 선택하세요" />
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
                        
                        <FormField
                          control={form.control}
                          name="imageUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>프로필 이미지 URL</FormLabel>
                              <FormControl>
                                <Input {...field} type="url" data-testid="input-image-url" />
                              </FormControl>
                              <FormDescription>
                                강사 프로필에 표시될 이미지 URL을 입력하세요
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                      
                      <TabsContent value="professional" className="space-y-4">
                        <FormField
                          control={form.control}
                          name="biography"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>자기소개</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  rows={4}
                                  data-testid="textarea-biography"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                      
                      <TabsContent value="detailed" className="space-y-4">
                        <div className="text-sm text-muted-foreground mb-4">
                          여러 항목은 쉼표(,)로 구분하여 입력하세요
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="experience"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>경력사항</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  value={arrayToString(field.value)}
                                  onChange={(e) => field.onChange(stringToArray(e.target.value))}
                                  rows={3}
                                  data-testid="textarea-experience"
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
                              <FormLabel>보유 기술</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  value={arrayToString(field.value)}
                                  onChange={(e) => field.onChange(stringToArray(e.target.value))}
                                  rows={3}
                                  data-testid="textarea-skills"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="education"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>학력</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  value={arrayToString(field.value)}
                                  onChange={(e) => field.onChange(stringToArray(e.target.value))}
                                  rows={2}
                                  data-testid="textarea-education"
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
                              <FormLabel>전문 분야</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  value={arrayToString(field.value)}
                                  onChange={(e) => field.onChange(stringToArray(e.target.value))}
                                  rows={2}
                                  data-testid="textarea-specializations"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                    </Tabs>
                    
                    <Separator />
                    
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                        data-testid="button-cancel-edit"
                      >
                        취소
                      </Button>
                      <Button
                        type="submit"
                        disabled={updateProfileMutation.isPending}
                        data-testid="button-submit-profile"
                      >
                        {updateProfileMutation.isPending ? (
                          <>
                            <Clock className="h-4 w-4 mr-2 animate-spin" />
                            제출 중...
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4 mr-2" />
                            수정 요청 제출
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              ) : (
                <div className="space-y-6">
                  {/* Profile Display */}
                  <div className="flex items-start space-x-6">
                    <div className="w-24 h-24 rounded-lg overflow-hidden border flex-shrink-0">
                      {currentInstructor.imageUrl ? (
                        <img 
                          src={currentInstructor.imageUrl} 
                          alt={currentInstructor.name}
                          className="w-full h-full object-cover"
                          data-testid="img-instructor-profile"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center">
                          <User className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-foreground mb-1" data-testid="text-instructor-name">
                        {currentInstructor.name}
                      </h3>
                      <p className="text-muted-foreground mb-3" data-testid="text-instructor-title">
                        {currentInstructor.title}
                      </p>
                      <Badge variant="secondary" data-testid="badge-instructor-category">
                        {getCategoryDisplayName(currentInstructor.category)}
                      </Badge>
                    </div>
                  </div>
                  
                  {currentInstructor.biography && (
                    <div>
                      <h4 className="font-medium mb-2">자기소개</h4>
                      <p className="text-muted-foreground" data-testid="text-instructor-biography">
                        {currentInstructor.biography}
                      </p>
                    </div>
                  )}
                  
                  {currentInstructor.experience && currentInstructor.experience.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">경력사항</h4>
                      <ul className="space-y-1 text-muted-foreground" data-testid="list-instructor-experience">
                        {currentInstructor.experience.map((exp, index) => (
                          <li key={index}>• {exp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {currentInstructor.skills && currentInstructor.skills.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">보유 기술</h4>
                      <div className="flex flex-wrap gap-2" data-testid="skills-instructor">
                        {currentInstructor.skills.map((skill, index) => (
                          <Badge key={index} variant="outline">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">선택한 카테고리의 프로필이 없습니다.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}