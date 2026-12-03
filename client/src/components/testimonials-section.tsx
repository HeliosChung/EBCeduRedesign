import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  testimonials as allTestimonials,
  getFeaturedTestimonials,
  getAvatarFallbackUrl,
  type Testimonial,
} from "@/data";

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const rating = parseInt(testimonial.rating, 10);
  const [imgSrc, setImgSrc] = useState(
    testimonial.imageUrl || getAvatarFallbackUrl(testimonial.name),
  );

  return (
    <Card
      className="h-full hover:shadow-lg transition-shadow"
      data-testid={`card-testimonial-${testimonial.id}`}
    >
      <CardContent className="p-6 flex flex-col h-full">
        <div className="space-y-4 flex-1">
          {/* Quote Icon */}
          <div className="text-accent">
            <Quote className="w-8 h-8" />
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-1" data-testid={`rating-${testimonial.id}`}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                className={`w-4 h-4 ${
                  index < rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
                }`}
              />
            ))}
          </div>

          {/* Content */}
          <p className="text-muted-foreground leading-relaxed" data-testid={`content-${testimonial.id}`}>
            "{testimonial.content}"
          </p>
        </div>

        {/* Author Info */}
        <div className="pt-6 space-y-3">
          <div className="flex items-center space-x-4">
            <img
              src={imgSrc}
              alt={testimonial.name}
              onError={() => setImgSrc(getAvatarFallbackUrl(testimonial.name))}
              loading="lazy"
              className="w-12 h-12 rounded-full object-cover flex-shrink-0"
              data-testid={`img-${testimonial.id}`}
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-foreground" data-testid={`name-${testimonial.id}`}>
                {testimonial.name}
              </h4>
              <p className="text-sm text-muted-foreground truncate" data-testid={`position-${testimonial.id}`}>
                {testimonial.position}
                {testimonial.company && (
                  <span data-testid={`company-${testimonial.id}`}> • {testimonial.company}</span>
                )}
              </p>
            </div>
          </div>

          {testimonial.isFeatured === "true" && (
            <Badge variant="secondary" className="bg-accent text-accent-foreground">
              추천 후기
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface TestimonialsSectionProps {
  title?: string;
  description?: string;
  showOnlyFeatured?: boolean;
  className?: string;
  id?: string;
}

export default function TestimonialsSection({
  title = "수강생 후기",
  description = "실제 수강생들의 생생한 후기를 확인해보세요",
  showOnlyFeatured = true,
  className = "",
  id,
}: TestimonialsSectionProps) {
  const testimonials = showOnlyFeatured ? getFeaturedTestimonials() : allTestimonials;

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const gridClass =
    testimonials.length === 4
      ? "grid md:grid-cols-2 lg:grid-cols-4 gap-6"
      : "grid md:grid-cols-2 lg:grid-cols-3 gap-6";

  return (
    <section
      className={`py-16 bg-muted/30 ${className}`}
      data-testid="section-testimonials"
      id={id}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">{title}</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{description}</p>
        </div>

        {/* Testimonials Grid */}
        <div className={gridClass} data-testid="grid-testimonials">
          {testimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>

        {/* Show More Button */}
        {showOnlyFeatured && testimonials.length >= 3 && (
          <div className="text-center mt-12">
            <Link
              to="/inquiry"
              className="text-primary hover:text-primary/80 hover:underline font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors"
              data-testid="button-more-testimonials"
            >
              수강 문의 및 후기 남기기 →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export function FeaturedTestimonials() {
  return (
    <TestimonialsSection
      title="수강생들의 성공 스토리"
      description="실무 중심의 교육으로 꿈을 이룬 수강생들의 생생한 후기를 확인해보세요"
      showOnlyFeatured={true}
      id="testimonials"
    />
  );
}
