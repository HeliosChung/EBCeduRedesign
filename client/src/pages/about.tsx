import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Users, 
  Target, 
  Heart, 
  Star, 
  Award, 
  Globe, 
  Lightbulb,
  GraduationCap,
  Building,
  Quote
} from 'lucide-react';
import Header from '@/components/header';
import Footer from '@/components/footer';
import PageUtilityLinks from '@/components/page-utility-links';

interface ValueItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
}

const coreValues: ValueItem[] = [
  {
    icon: Users,
    title: "학습자 중심",
    titleEn: "Learner-Centered",
    description: "모든 교육과정은 학습자의 성장과 성공을 최우선으로 설계됩니다.",
    descriptionEn: "Every educational program is designed with learner growth and success as our top priority."
  },
  {
    icon: Lightbulb,
    title: "혁신과 창의",
    titleEn: "Innovation & Creativity", 
    description: "최신 기술과 창의적 교육방법으로 미래를 준비하는 인재를 양성합니다.",
    descriptionEn: "We foster future-ready talent through cutting-edge technology and innovative teaching methods."
  },
  {
    icon: Heart,
    title: "진정성과 신뢰",
    titleEn: "Authenticity & Trust",
    description: "투명하고 진정성 있는 교육 서비스로 신뢰받는 파트너가 됩니다.",
    descriptionEn: "We become trusted partners through transparent and authentic educational services."
  },
  {
    icon: Award,
    title: "전문성과 품질",
    titleEn: "Excellence & Quality",
    description: "업계 최고 수준의 전문 강사진과 체계적인 커리큘럼을 제공합니다.",
    descriptionEn: "We provide industry-leading expert instructors and systematic curricula of the highest quality."
  },
  {
    icon: Globe,
    title: "글로벌 역량",
    titleEn: "Global Competency",
    description: "국제적 감각과 글로벌 경쟁력을 갖춘 인재 양성에 힘씁니다.",
    descriptionEn: "We are committed to developing talent with international perspective and global competitiveness."
  },
  {
    icon: GraduationCap,
    title: "평생 학습",
    titleEn: "Lifelong Learning",
    description: "변화하는 시대에 맞춰 지속적으로 성장할 수 있는 학습 문화를 조성합니다.",
    descriptionEn: "We foster a learning culture that enables continuous growth in our rapidly changing world."
  }
];

export default function AboutPage() {
  const [language, setLanguage] = useState<'ko' | 'en'>('ko');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <PageUtilityLinks />
        
        {/* 헤더 */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center gap-4 mb-6">
            <h1 className="text-4xl font-bold text-foreground">
              {language === 'ko' ? '회사소개' : 'About EBC Edu'}
            </h1>
            <div className="flex gap-2">
              <Button
                variant={language === 'ko' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('ko')}
                data-testid="button-language-ko"
              >
                한국어
              </Button>
              <Button
                variant={language === 'en' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('en')}
                data-testid="button-language-en"
              >
                English
              </Button>
            </div>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {language === 'ko' 
              ? 'EBC Edu는 IT, 비즈니스, 디자인 분야의 전문 교육을 통해 미래를 이끌어갈 인재를 양성하는 교육 전문 기업입니다.'
              : 'EBC Edu is a professional education company that nurtures future leaders through specialized training in IT, Business, and Design.'
            }
          </p>
        </div>

        {/* CEO 인사말 */}
        <Card className="mb-12" data-testid="ceo-message-section">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Quote className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {language === 'ko' ? '대표자 인사말' : 'CEO Message'}
                </h2>
                <p className="text-muted-foreground">
                  {language === 'ko' ? '한순덕 대표이사' : 'CEO Han Soondeok'}
                </p>
              </div>
            </div>
            
            <div className="space-y-4 text-lg leading-relaxed">
              {language === 'ko' ? (
                <>
                  <p>
                    안녕하세요, EBC Edu 대표이사 한순덕입니다.
                  </p>
                  <p>
                    급변하는 디지털 시대, 교육의 패러다임이 빠르게 변화하고 있습니다. 
                    이러한 변화의 중심에서 EBC Edu는 개인과 기업 모두에게 실질적인 성장 기회를 제공하기 위해 끊임없이 노력하고 있습니다.
                  </p>
                  <p>
                    저희는 단순한 지식 전달을 넘어, 실무에 바로 적용할 수 있는 <strong>실전형 교육</strong>을 지향합니다. 
                    업계 최고 수준의 전문가들과 함께 IT, 비즈니스, 디자인 각 분야에서 실제 현장 경험을 바탕으로 한 체계적인 커리큘럼을 제공하고 있습니다.
                  </p>
                  <p>
                    모든 학습자가 자신만의 특별한 재능을 발견하고, 그 재능을 통해 개인의 성장과 더 나아가 사회 전체의 발전에 기여할 수 있도록 돕는 것이 저희의 사명입니다.
                  </p>
                  <p>
                    여러분의 꿈과 목표를 현실로 만들어가는 여정에 EBC Edu가 든든한 동반자가 되겠습니다.
                  </p>
                  <div className="pt-4">
                    <p className="text-right font-semibold">
                      EBC Edu 대표이사 <span className="text-primary">한순덕</span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Greetings, I am Han Soondeok, CEO of EBC Edu.
                  </p>
                  <p>
                    In our rapidly evolving digital age, the paradigm of education is transforming at an unprecedented pace. 
                    At the center of this transformation, EBC Edu continuously strives to provide meaningful growth opportunities for both individuals and organizations.
                  </p>
                  <p>
                    We go beyond simple knowledge transfer, focusing on <strong>practical, hands-on education</strong> that can be immediately applied in real-world situations. 
                    Working with industry-leading experts, we offer systematic curricula in IT, Business, and Design based on actual field experience.
                  </p>
                  <p>
                    Our mission is to help every learner discover their unique talents and contribute to personal growth and societal advancement through those talents.
                  </p>
                  <p>
                    EBC Edu will be your reliable partner in the journey of turning your dreams and goals into reality.
                  </p>
                  <div className="pt-4">
                    <p className="text-right font-semibold">
                      CEO of EBC Edu, <span className="text-primary">Han Soondeok</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 미션, 비전, 핵심가치 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* 미션 */}
          <Card className="relative overflow-hidden" data-testid="mission-section">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  {language === 'ko' ? '미션' : 'Mission'}
                </h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {language === 'ko' 
                  ? '실무 중심의 전문 교육을 통해 개인의 역량을 최대한 발휘할 수 있도록 돕고, 급변하는 산업 환경에 능동적으로 대응할 수 있는 미래형 인재를 양성합니다.'
                  : 'Through practical, specialized education, we help individuals maximize their potential and develop future-ready professionals who can proactively adapt to rapidly changing industry environments.'
                }
              </p>
            </CardContent>
          </Card>

          {/* 비전 */}
          <Card className="relative overflow-hidden" data-testid="vision-section">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Star className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  {language === 'ko' ? '비전' : 'Vision'}
                </h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {language === 'ko' 
                  ? '2030년까지 아시아 최고의 실무형 교육 플랫폼으로 성장하여, 100만 명의 전문가를 배출하고 혁신적인 교육 생태계를 구축합니다.'
                  : 'By 2030, we will become Asia\'s leading practical education platform, producing 1 million professionals and building an innovative educational ecosystem.'
                }
              </p>
            </CardContent>
          </Card>

          {/* 핵심가치 개요 */}
          <Card className="relative overflow-hidden" data-testid="values-overview-section">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <Building className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  {language === 'ko' ? '핵심가치' : 'Core Values'}
                </h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {language === 'ko' 
                  ? '학습자 중심의 교육철학을 바탕으로 혁신, 신뢰, 전문성, 글로벌 역량, 평생학습의 6가지 핵심가치를 실천합니다.'
                  : 'Based on our learner-centered educational philosophy, we practice six core values: innovation, trust, excellence, global competency, and lifelong learning.'
                }
              </p>
            </CardContent>
          </Card>
        </div>

        <Separator className="my-12" />

        {/* 핵심가치 상세 */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8" data-testid="core-values-title">
            {language === 'ko' ? '우리의 핵심가치' : 'Our Core Values'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coreValues.map((value, index) => {
              const IconComponent = value.icon;
              return (
                <Card key={index} className="group hover:shadow-lg transition-shadow duration-300" data-testid={`value-card-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <IconComponent className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">
                          {language === 'ko' ? value.title : value.titleEn}
                        </h3>
                        <Badge variant="secondary" className="text-xs">
                          {language === 'ko' ? value.titleEn : value.title}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {language === 'ko' ? value.description : value.descriptionEn}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <Separator className="my-12" />

        {/* 회사 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Card data-testid="company-info-section">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4 text-foreground">
                {language === 'ko' ? '회사 정보' : 'Company Information'}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === 'ko' ? '회사명' : 'Company Name'}
                  </span>
                  <span className="font-medium">EBC Edu</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === 'ko' ? '설립년도' : 'Founded'}
                  </span>
                  <span className="font-medium">2005</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === 'ko' ? '대표자' : 'CEO'}
                  </span>
                  <span className="font-medium">
                    {language === 'ko' ? '한순덕' : 'Han Soondeok'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === 'ko' ? '사업영역' : 'Business Areas'}
                  </span>
                  <span className="font-medium">IT, Business, Design</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === 'ko' ? '누적 교육생' : 'Total Students'}
                  </span>
                  <span className="font-medium">50,000+</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="achievements-section">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4 text-foreground">
                {language === 'ko' ? '주요 성과' : 'Key Achievements'}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" />
                  <span>
                    {language === 'ko' 
                      ? '교육부 우수 교육기관 인증 (2023)'
                      : 'Ministry of Education Excellence Certification (2023)'
                    }
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-primary" />
                  <span>
                    {language === 'ko' 
                      ? '평균 교육 만족도 4.8/5.0'
                      : 'Average Training Satisfaction 4.8/5.0'
                    }
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  <span>
                    {language === 'ko' 
                      ? '전문 강사진 200+ 명 보유'
                      : '200+ Professional Instructors'
                    }
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  <span>
                    {language === 'ko' 
                      ? '취업 연계율 85% 달성'
                      : '85% Job Placement Rate'
                    }
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" />
                  <span>
                    {language === 'ko' 
                      ? '해외 파트너십 15개국 체결'
                      : 'Global Partnerships in 15 Countries'
                    }
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}