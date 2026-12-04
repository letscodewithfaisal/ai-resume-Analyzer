
import { Link, useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

export const meta = () => ([
    { title: 'NextCV | Review' },
    { name: 'description', content: 'Detailed overview of your resume' },
]);

const Resume = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [imageUrl, setImageUrl] = useState('');
    const [resumeUrl, setResumeUrl] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    useEffect(() => {
        let isMounted = true;
        let createdUrls: string[] = [];

        const loadResume = async () => {
            try {
                // 1. Check the authenticated user
                const { data: { user }, error: authError } =
                    await supabase.auth.getUser();

                if (authError || !user) {
                    navigate(`/auth?next=/resume/${id}`);
                    return;
                }

                if (!id) {
                    throw new Error('Resume ID is missing.');
                }

                // 2. Fetch resume information from Supabase Database
                const { data, error: databaseError } = await supabase
                    .from('resumes')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (databaseError) {
                    throw databaseError;
                }

                // 3. Download the original PDF from private Storage
                const { data: resumeBlob, error: resumeError } =
                    await supabase.storage
                        .from('resumes')
                        .download(data.resume_path);

                if (resumeError || !resumeBlob) {
                    throw resumeError || new Error('Failed to load resume PDF.');
                }

                // 4. Download the preview image from private Storage
                const { data: imageBlob, error: imageError } =
                    await supabase.storage
                        .from('resumes')
                        .download(data.image_path);

                if (imageError || !imageBlob) {
                    throw imageError || new Error('Failed to load preview image.');
                }

                if (!isMounted) return;

                // 5. Create temporary URLs for displaying the files
                const newResumeUrl = URL.createObjectURL(resumeBlob);
                const newImageUrl = URL.createObjectURL(imageBlob);

                createdUrls = [newResumeUrl, newImageUrl];

                setResumeUrl(newResumeUrl);
                setImageUrl(newImageUrl);
                setFeedback(data.feedback as Feedback);

                console.log('Resume loaded successfully:', data);

            } catch (error) {
                console.error('Error loading resume:', error);

                if (isMounted) {
                    navigate('/');
                }
            }
        };

        loadResume();

        // Clean up temporary file URLs when leaving the page
        return () => {
            isMounted = false;
            createdUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [id, navigate]);

    return (
        <main className="pt-0!">
            <nav className="resume-nav">
                <Link to="/" className="back-button">
                    <img
                        src="/icons/back.svg"
                        alt="logo"
                        className="w-2.5 h-2.5"
                    />
                    <span className="text-gray-800 text-sm font-semibold">
                        Back to Homepage
                    </span>
                </Link>
            </nav>

            <div className="flex flex-row w-full max-lg:flex-col-reverse">
                <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover h-screen sticky top-0 items-center justify-center">
                    {imageUrl && resumeUrl && (
                        <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-wxl:h-fit w-fit">
                            <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-contain rounded-2xl"
                                    title="resume"
                                    alt="Uploaded resume preview"
                                />
                            </a>
                        </div>
                    )}
                </section>

                <section className="feedback-section">
                    <h2 className="text-4xl text-black! font-bold">
                        Resume Review
                    </h2>

                    {feedback ? (
                        <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
                            <Summary feedback={feedback} />

                            <ATS
                                score={feedback.ATS.score || 0}
                                suggestions={feedback.ATS.tips || []}
                            />

                            <Details feedback={feedback} />
                        </div>
                    ) : (
                        <img
                            src="/images/resume-scan-2.gif"
                            className="w-full"
                            alt="Loading resume analysis"
                        />
                    )}
                </section>
            </div>
        </main>
    );
};

export default Resume;
