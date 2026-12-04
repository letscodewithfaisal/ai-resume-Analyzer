
import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import { supabase } from "~/lib/supabase";
import { Link } from "react-router";
import { useEffect, useState } from "react";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "NextCV" },
        {
            name: "description",
            content: "Smart feedback for your dream job!",
        },
    ];
}

export default function Home() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loadingResumes, setLoadingResumes] = useState(false);

    // Check Supabase authentication
    useEffect(() => {
        let isMounted = true;

        const checkSession = async () => {
            const { data, error } = await supabase.auth.getSession();

            if (!isMounted) return;

            if (error) {
                console.error("Session error:", error.message);
            }

            setIsAuthenticated(!!data.session);
            setIsAuthLoading(false);
        };

        checkSession();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!isMounted) return;

            setIsAuthenticated(!!session);
        });

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);

    // Load resumes from Supabase Database
    useEffect(() => {
        let isMounted = true;

        const loadResumes = async () => {
            if (!isAuthenticated) {
                setResumes([]);
                setLoadingResumes(false);
                return;
            }

            setLoadingResumes(true);

            try {
                const { data: { user }, error: authError } =
                    await supabase.auth.getUser();

                if (authError || !user) {
                    throw authError || new Error("User not authenticated.");
                }

                const { data, error } = await supabase
                    .from("resumes")
                    .select("*")
                    .eq("user_id", user.id)
                    .order("created_at", { ascending: false });

                if (error) {
                    throw error;
                }

                // Convert database field names into the format
                // expected by the existing ResumeCard component.
                const parsedResumes: Resume[] = (data || []).map((resume) => ({
                    id: resume.id,
                    companyName: resume.company_name || undefined,
                    jobTitle: resume.job_title || undefined,
                    imagePath: resume.image_path,
                    resumePath: resume.resume_path,
                    feedback: resume.feedback as Feedback,
                }));

                if (isMounted) {
                    setResumes(parsedResumes);
                }
            } catch (error) {
                console.error("Failed to load resumes:", error);
            } finally {
                if (isMounted) {
                    setLoadingResumes(false);
                }
            }
        };

        loadResumes();

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated]);

    // Wait for authentication check
    if (isAuthLoading) {
        return (
            <main className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <img
                        src="/images/resume-scan-2.gif"
                        alt="Loading"
                        className="w-50"
                    />
                    <p>Initializing NextCV...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Track Your Applications & Resume Ratings</h1>

                    {!isAuthenticated ? (
                        <>
                            <h2>
                                Analyze your resume with AI and get smart feedback
                                to improve your chances of landing your dream job.
                            </h2>

                            <Link
                                to="/auth?next=/"
                                className="primary-button w-fit text-xl font-semibold mt-6 inline-block"
                            >
                                Get Started
                            </Link>
                        </>
                    ) : (
                        <>
                            {!loadingResumes && resumes.length === 0 ? (
                                <h2>
                                    No resumes found. Upload your first resume
                                    to get feedback.
                                </h2>
                            ) : (
                                <h2>
                                    Review your submissions and check AI-powered
                                    feedback.
                                </h2>
                            )}
                        </>
                    )}
                </div>

                {isAuthenticated && (
                    <>
                        {loadingResumes && (
                            <div className="flex flex-col items-center justify-center">
                                <img
                                    src="/images/resume-scan-2.gif"
                                    alt="Loading resumes"
                                    className="w-50"
                                />
                            </div>
                        )}

                        {!loadingResumes && resumes.length > 0 && (
                            <div className="resumes-section">
                                {resumes.map((resume) => (
                                    <ResumeCard
                                        key={resume.id}
                                        resume={resume}
                                    />
                                ))}
                            </div>
                        )}

                        {!loadingResumes && resumes.length === 0 && (
                            <div className="flex flex-col items-center justify-center mt-10 gap-4">
                                <Link
                                    to="/upload"
                                    className="primary-button w-fit text-xl font-semibold"
                                >
                                    Upload Resume
                                </Link>
                            </div>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}
