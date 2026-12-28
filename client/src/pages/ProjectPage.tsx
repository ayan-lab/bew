import type { Project, Review, User } from "@/types/api";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { apiUrl } from "@/lib/api";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { usePageMeta } from "@/hooks/use-page-meta";

async function fetchProject(id: string): Promise<Project> {
  const response = await fetch(apiUrl(`/api/projects/${id}`));
  if (!response.ok) {
    throw new Error("Failed to fetch project");
  }
  return response.json();
}

type ReviewWithUser = Review & {
  user: Pick<User, "id" | "firstName" | "lastName" | "profilePicture">;
};

async function fetchReviews(projectId: string): Promise<ReviewWithUser[]> {
  const response = await fetch(apiUrl(`/api/reviews/${projectId}`));
  if (!response.ok) {
    throw new Error("Failed to fetch reviews");
  }
  return response.json();
}

export default function ProjectPage() {
  const [, params] = useRoute("/projects/:id");
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [reviews, setReviews] = useState<ReviewWithUser[]>([]);

  usePageMeta({
    title: project?.title
      ? `${project.title} — Project`
      : "Project Details",
    description: project?.description
      ? project.description.slice(0, 155)
      : "Industrial project details from Baidya Engineering Works — fabrication, erection, and plant works in West Bengal.",
    path: params?.id ? `/projects/${params.id}` : "/projects",
  });

  useEffect(() => {
    if (!params?.id) {
      setIsLoading(false);
      setProject(null);
      setReviews([]);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    fetchProject(params.id)
      .then((data) => {
        if (!cancelled) {
          setProject(data);
          setActiveImageIndex(0);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProject(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    

    fetchReviews((params.id))
    .then((data)=>{
        if(!cancelled){
            setReviews(data);
        }
    })
    .catch(()=>{
        if(!cancelled){
            setReviews([]);
        }
    })

    return () => {
      cancelled = true;
    };
  }, [params?.id]);

  if (isLoading) {
    return <div className="container mx-auto px-4 py-24">Loading project...</div>;
  }

  if (!project) {
    return <div className="container mx-auto px-4 py-24">Project not found.</div>;
  }

  return (
    <>
      {/* Google Tag Manager */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function(w,d,s,l,i){
              w[l]=w[l]||[];
              w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
              var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),
              dl=l!='dataLayer'?'&l='+l:'';
              j.async=true;
              j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
              f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-T6378FKN');
          `,
        }}
      />
      {/* HERO SECTION */}
      <div className="overflow-hidden">
        <section className="relative h-[52vh] min-h-[300px] flex items-end justify-center pb-20">
          <div className="absolute inset-0 z-0">
            <img src={project.image[0]} alt={project.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent" />
          </div>
          <div className="container relative z-10 mx-auto px-6 pb-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-3xl"
            >
              <h1 className="text-5xl md:text-5xl font-bold text-hero-foreground mb-6 leading-tight uppercase font-display">
                {project.title}
              </h1>
            </motion.div>
          </div>
        </section>
        {/* path */}
        <div className="border-y border-border bg-muted text-black">
          <div className="container mx-auto px-4 py-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/projects">Projects</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{project.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>

        {/* PROJECT DETAILS */}
        <section className="py-24 bg-card">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-14 items-start"
            >
              {/* image gallery */}
              <div>
                <div className="overflow-hidden border border-border shadow-lg">
                  <img
                    src={project.image[activeImageIndex] ?? project.image[0]}
                    alt={project.title}
                    className="w-full h-[280px] md:h-[340px] lg:h-[390px] object-cover"
                  />
                </div>
                {project.image.length > 1 && (
                  <div className="mt-4 grid grid-cols-4 md:grid-cols-5 gap-3">
                    {project.image.map((image, index) => {
                      const isActive = index === activeImageIndex;
                      return (
                        <button
                          key={image}
                          type="button"
                          onClick={() => setActiveImageIndex(index)}
                          className={`overflow-hidden border transition ${ isActive ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-slate-400" }`}
                          aria-label={`Show image ${index + 1}`}
                        >
                          <img
                            src={image}
                            alt={`${project.title} thumbnail ${index + 1}`}
                            className="w-full h-16 object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* project details */}
              <div className="bg-card border border-border p-6 md:p-8 shadow-sm">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-wide text-foreground uppercase leading-tight">
                  {project.title}
                </h2>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center bg-muted px-3 py-1.5 text-xs font-semibold tracking-widest text-foreground/80 uppercase">
                    <ArrowUpRight className="mr-1.5 h-3.5 w-3.5" />
                    {project.category}
                  </span>
                  <span className="inline-flex items-center text-sm text-muted-foreground">
                    <MapPin className="mr-1.5 h-4 w-4 text-primary" />
                    {project.location}
                  </span>
                </div>

                <div className="mt-6 space-y-4 text-foreground/80">
                  <p className="text-sm leading-relaxed">
                    <span className="font-semibold text-foreground">Client :</span> {project.client}
                  </p>
                  <p className="text-sm leading-relaxed whitespace-pre-line">
                    <span className="font-semibold text-foreground">Scope: </span> 
                    {project.description}
                  </p>
                  <p className="text-sm leading-relaxed font-semibold text-foreground">
                    Project Status: {project.status}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="bg-card">
          <div className="container mx-auto px-4">
            <Separator className="bg-secondary" />
          </div>
        </div>

        {/* reviews section */}
        <section className="bg-card pb-24 pt-14 md:pt-16">
          <div className="container mx-auto px-4">
            <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
              <div>
                <h2 className="text-2xl font-bold uppercase tracking-tight text-foreground md:text-3xl">
                  Reviews
                </h2>
                <div className="mt-2 h-1 w-16 bg-primary" />
                <p className="mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
                  Feedback from people who worked with us on this project.
                </p>
              </div>
              <Button
                asChild
                size="lg"
                className="w-full shrink-0 border-0 bg-primary px-8 py-6 text-sm font-bold uppercase tracking-widest text-primary-foreground shadow-md transition-opacity hover:opacity-90 sm:w-auto"
              >
                <Link href={`/review/create_review/${project.id}`} className="inline-flex items-center justify-center gap-2">
                  Share your experience
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {reviews.map((review) =>{
                    return (    
                        <div key={review.id} className="flex h-full flex-col border border-border bg-card p-6 shadow-sm">
                            <div className="flex items-center gap-4">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={review.user.profilePicture ?? undefined} />
                                    <AvatarFallback>
                                    {`${review.user.firstName.charAt(0)}${review.user.lastName.charAt(0)}`}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                    <h3 className="text-base font-semibold text-foreground uppercase">{review.user.firstName} {review.user.lastName}</h3>
                                    <div className="mt-1 flex items-center gap-1" aria-label={`Rating: ${review.rating} out of 5`}>
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                        key={i}
                                        className={`h-4 w-4 ${ i < review.rating ? "fill-amber-400 text-amber-400" : "text-hero-foreground/70" }`}
                                        />
                                    ))}
                                    </div>
                                </div>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-muted-foreground italic">{review.comment}</p>
                        </div>
                    )
                })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}