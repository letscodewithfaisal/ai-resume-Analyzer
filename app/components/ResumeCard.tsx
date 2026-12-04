
import { Link } from "react-router";
import ScoreCircle from "~/components/ScoreCircle";
import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";

const ResumeCard = ({
    resume: { id, companyName, jobTitle, feedback, imagePath },
}: {
    resume: Resume;
}) => {
    const [resumeUrl, setResumeUrl] = useState("");

    useEffect(() => {
        let isMounted = true;
        let objectUrl = "";

        const loadResume = async () => {
            try {
                const { data: imageBlob, error } = await supabase.storage
                    .from("resumes")
                    .download(imagePath);

                if (error || !imageBlob) {
                    throw error || new Error("Failed to load resume preview.");
                }

                if (!isMounted) return;

                objectUrl = URL.createObjectURL(imageBlob);
                setResumeUrl(objectUrl);
            } catch (error) {
                console.error("Failed to load resume preview:", error);
            }
        };

        loadResume();

        return () => {
            isMounted = false;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [imagePath]);

    return (
        <Link
            to={`/resume/${id}`}
            className="resume-card animate-in fade-in duration-1000"
        >
            <div className="resume-card-header">
                <div className="flex flex-col gap-2">
                    {companyName && (
                        <h2 className="text-black! font-bold wrap-break-words">
                            {companyName}
                        </h2>
                    )}

                    {jobTitle && (
                        <h3 className="text-lg wrap-break-words text-gray-500">
                            {jobTitle}
                        </h3>
                    )}

                    {!companyName && !jobTitle && (
                        <h2 className="text-black! font-bold">Resume</h2>
                    )}
                </div>

                <div className="shrink-0">
                    <ScoreCircle score={feedback.overallScore} />
                </div>
            </div>

            {resumeUrl && (
                <div className="gradient-border animate-in fade-in duration-1000">
                    <div className="w-full h-full">
                        <img
                            src={resumeUrl}
                            alt="Resume preview"
                            className="w-full h-87.5 max-sm:h-50 object-cover object-top"
                        />
                    </div>
                </div>
            )}
        </Link>
    );
};

export default ResumeCard;
