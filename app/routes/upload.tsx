
import { type FormEvent, useState } from 'react';
import Navbar from '~/components/Navbar';
import FileUploader from '~/components/FileUploader';
import { useNavigate } from 'react-router';
import { convertPdfToImage } from '~/lib/pdf2img';
import { generateUUID } from '~/lib/utils';
import { supabase } from '~/lib/supabase';

const Upload = () => {
    const navigate = useNavigate();

    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleFileSelect = (file: File | null) => {
        setFile(file);
    };

    const handleAnalyze = async ({
        companyName,
        jobTitle,
        jobDescription,
        file,
    }: {
        companyName: string;
        jobTitle: string;
        jobDescription: string;
        file: File;
    }) => {
        setIsProcessing(true);

        try {
            // 1. Get the authenticated Supabase user
            setStatusText('Checking authentication...');

            const { data: { user }, error: userError } =
                await supabase.auth.getUser();

            if (userError || !user) {
                throw new Error('Please sign in before uploading your resume.');
            }

            const uuid = generateUUID();

            // 2. Upload the PDF to Supabase Storage
            setStatusText('Uploading your resume...');

            const resumePath = `${user.id}/${uuid}/resume.pdf`;

            const { error: resumeUploadError } =
                await supabase.storage
                    .from('resumes')
                    .upload(resumePath, file, {
                        contentType: 'application/pdf',
                        upsert: false,
                    });

            if (resumeUploadError) {
                throw resumeUploadError;
            }

            // 3. Convert the PDF into an image
            setStatusText('Converting resume to image...');

            const imageFile = await convertPdfToImage(file);

            if (!imageFile.file) {
                throw new Error('Failed to convert PDF to image.');
            }

            // 4. Upload the preview image
            setStatusText('Uploading preview image...');

            const imageExtension =
                imageFile.file.type === 'image/png' ? 'png' : 'jpg';

            const imagePath =
                `${user.id}/${uuid}/preview.${imageExtension}`;

            const { error: imageUploadError } =
                await supabase.storage
                    .from('resumes')
                    .upload(imagePath, imageFile.file, {
                        contentType: imageFile.file.type,
                        upsert: false,
                    });

            if (imageUploadError) {
                throw imageUploadError;
            }

            // 5. Call the deployed Gemini Edge Function
            setStatusText('Analyzing your resume with AI...');

            const { data: analysisData, error: analysisError } =
                await supabase.functions.invoke('analyze-resume', {
                    body: {
                        resumePath,
                        jobTitle,
                        jobDescription,
                    },
                });

            if (analysisError) {
                throw analysisError;
            }

            if (!analysisData?.success || !analysisData?.feedback) {
                throw new Error(
                    analysisData?.error || 'Failed to analyze your resume.'
                );
            }

            // 6. Save the resume and AI feedback in Supabase Database
            setStatusText('Saving your analysis...');

            const { error: databaseError } = await supabase
                .from('resumes')
                .insert({
                    id: uuid,
                    user_id: user.id,
                    company_name: companyName,
                    job_title: jobTitle,
                    job_description: jobDescription,
                    resume_path: resumePath,
                    image_path: imagePath,
                    feedback: analysisData.feedback,
                });

            if (databaseError) {
                throw databaseError;
            }

            // 7. Navigate to the resume details page
            setStatusText('Analysis complete, redirecting...');

            console.log('Resume analysis saved successfully:', {
                id: uuid,
                feedback: analysisData.feedback,
            });

            navigate(`/resume/${uuid}`);

        } catch (error) {
            console.error('Resume analysis error:', error);

            setStatusText(
                error instanceof Error
                    ? `Error: ${error.message}`
                    : 'Something went wrong while analyzing your resume.'
            );

            setIsProcessing(false);
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form);

        const companyName = formData.get('company-name') as string;
        const jobTitle = formData.get('job-title') as string;
        const jobDescription = formData.get('job-description') as string;

        if (!file) {
            setStatusText('Please upload your resume first.');
            return;
        }

        handleAnalyze({
            companyName,
            jobTitle,
            jobDescription,
            file,
        });
    };

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job</h1>

                    {isProcessing ? (
                        <>
                            <h2>{statusText}</h2>
                            <img
                                src="/images/resume-scan.gif"
                                className="w-full"
                                alt="Analyzing your resume"
                            />
                        </>
                    ) : (
                        <h2>
                            Drop your resume for an ATS score and improvement tips
                        </h2>
                    )}

                    {!isProcessing && (
                        <form
                            id="upload-form"
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-4 mt-8"
                        >
                            <div className="form-div">
                                <label htmlFor="company-name">Company Name</label>
                                <input
                                    type="text"
                                    name="company-name"
                                    placeholder="Company Name"
                                    id="company-name"
                                />
                            </div>

                            <div className="form-div">
                                <label htmlFor="job-title">Job Title</label>
                                <input
                                    type="text"
                                    name="job-title"
                                    placeholder="Job Title"
                                    id="job-title"
                                />
                            </div>

                            <div className="form-div">
                                <label htmlFor="job-description">Job Description</label>
                                <textarea
                                    rows={5}
                                    name="job-description"
                                    placeholder="Job Description"
                                    id="job-description"
                                />
                            </div>

                            <div className="form-div">
                                <label htmlFor="uploader">Upload Resume</label>
                                <FileUploader onFileSelect={handleFileSelect} />
                            </div>

                            <button className="primary-button" type="submit">
                                Analyze Resume
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </main>
    );
};

export default Upload;
