
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import FileUploader from "~/components/FileUploader";
import { supabase } from "~/lib/supabase";
import { generateUUID } from "~/lib/utils";
import { convertPdfToImage } from "~/lib/pdf2img";

const PENDING_RESUME_DB = "hammercv-quick-scan";
const PENDING_RESUME_STORE = "pending-files";
const PENDING_RESUME_KEY = "resume";

type StoredResumeFile = {
    blob: Blob;
    name: string;
    type: string;
    lastModified: number;
};

function openPendingResumeDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(PENDING_RESUME_DB, 1);

        request.onupgradeneeded = () => {
            const database = request.result;
            if (!database.objectStoreNames.contains(PENDING_RESUME_STORE)) {
                database.createObjectStore(PENDING_RESUME_STORE);
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function savePendingResume(file: File): Promise<void> {
    const database = await openPendingResumeDb();

    await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(PENDING_RESUME_STORE, "readwrite");
        const storedFile: StoredResumeFile = {
            blob: file,
            name: file.name,
            type: file.type || "application/pdf",
            lastModified: file.lastModified,
        };

        transaction.objectStore(PENDING_RESUME_STORE).put(
            storedFile,
            PENDING_RESUME_KEY
        );
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    }).finally(() => database.close());
}

async function restorePendingResume(): Promise<File | null> {
    const database = await openPendingResumeDb();

    try {
        const storedFile = await new Promise<StoredResumeFile | undefined>(
            (resolve, reject) => {
                const transaction = database.transaction(PENDING_RESUME_STORE, "readonly");
                const request = transaction
                    .objectStore(PENDING_RESUME_STORE)
                    .get(PENDING_RESUME_KEY);

                request.onsuccess = () => resolve(request.result as StoredResumeFile | undefined);
                request.onerror = () => reject(request.error);
            }
        );

        if (!storedFile?.blob) return null;

        return new File([storedFile.blob], storedFile.name, {
            type: storedFile.type || "application/pdf",
            lastModified: storedFile.lastModified,
        });
    } finally {
        database.close();
    }
}

async function clearPendingResume(): Promise<void> {
    const database = await openPendingResumeDb();

    try {
        await new Promise<void>((resolve, reject) => {
            const transaction = database.transaction(PENDING_RESUME_STORE, "readwrite");
            transaction.objectStore(PENDING_RESUME_STORE).delete(PENDING_RESUME_KEY);
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    } finally {
        database.close();
    }
}

const Upload = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const navigationState = location.state as { file?: File } | null;

    const [file, setFile] = useState<File | null>(() => {
        if (
            typeof File !== "undefined" &&
            navigationState?.file instanceof File
        ) {
            return navigationState.file;
        }

        return null;
    });
    const [uploaderKey, setUploaderKey] = useState(0);
    const [targetedFile, setTargetedFile] = useState<File | null>(null);
    const [targetedUploaderKey, setTargetedUploaderKey] = useState(0);
    const [companyName, setCompanyName] = useState("");
    const [jobTitle, setJobTitle] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [activeAnalysis, setActiveAnalysis] = useState<"quick" | "targeted" | null>(null);
    const pendingRestoreAttempted = useRef(Boolean(navigationState?.file));

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [statusText, setStatusText] = useState("");

    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [showPaymentDetails, setShowPaymentDetails] = useState(false);

    const [transactionReference, setTransactionReference] = useState("");
    const [paymentSubmitting, setPaymentSubmitting] = useState(false);
    const [paymentSubmitted, setPaymentSubmitted] = useState(false);
    const [paymentMessage, setPaymentMessage] = useState("");

    useEffect(() => {
        if (
            file ||
            pendingRestoreAttempted.current ||
            typeof window === "undefined" ||
            !("indexedDB" in window)
        ) {
            return;
        }

        let cancelled = false;
        pendingRestoreAttempted.current = true;

        restorePendingResume()
            .then((pendingFile) => {
                if (!cancelled && pendingFile) {
                    setFile(pendingFile);
                }
            })
            .catch((error) => {
                console.error("Could not restore the selected resume:", error);
            });

        return () => {
            cancelled = true;
        };
    }, [file]);

    const closeUpgradeModal = () => {
        if (paymentSubmitting) return;

        setShowUpgradeModal(false);
        setShowPaymentDetails(false);
        setTransactionReference("");
        setPaymentMessage("");
        setPaymentSubmitted(false);
    };

    const validatePdf = (selectedFile: File | null) => {
        if (!selectedFile) return true;
        return selectedFile.type === "application/pdf" ||
            selectedFile.name.toLowerCase().endsWith(".pdf");
    };

    const handleFileSelect = (selectedFile: File | null) => {
        if (!validatePdf(selectedFile)) {
            setErrorMessage("Please upload a PDF file.");
            return;
        }
        if (!selectedFile) {
            setUploaderKey((previous) => previous + 1);
            clearPendingResume().catch((error) => {
                console.error("Could not clear the pending resume:", error);
            });
        }
        setFile(selectedFile);
        setErrorMessage("");
    };

    const handleTargetedFileSelect = (selectedFile: File | null) => {
        if (!validatePdf(selectedFile)) {
            setErrorMessage("Please upload a PDF file.");
            return;
        }
        if (!selectedFile) setTargetedUploaderKey((previous) => previous + 1);
        setTargetedFile(selectedFile);
        setErrorMessage("");
    };

    // Submit Premium payment reference through the secure database RPC.
    const handlePremiumPaymentSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const reference = transactionReference.trim();

        if (!reference) {
            setPaymentMessage(
                "Please enter your UPI transaction reference."
            );
            return;
        }

        if (reference.length < 6) {
            setPaymentMessage(
                "Please enter a valid transaction reference."
            );
            return;
        }

        setPaymentSubmitting(true);
        setPaymentMessage("");

        try {
            const {
                data: authData,
                error: authError,
            } = await supabase.auth.getUser();

            if (authError || !authData.user) {
                navigate("/auth?next=/upload");
                return;
            }

            const { error } = await supabase.rpc(
                "submit_premium_payment",
                {
                    p_transaction_reference: reference,
                }
            );

            if (error) {
                if (error.code === "23505") {
                    throw new Error(
                        "This transaction reference has already been submitted."
                    );
                }

                throw error;
            }

            setPaymentSubmitted(true);
            setPaymentMessage(
                "Your payment request has been submitted successfully."
            );
        } catch (error) {
            console.error(
                "Premium payment submission error:",
                error
            );

            setPaymentMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to submit your payment request. Please try again."
            );
        } finally {
            setPaymentSubmitting(false);
        }
    };

    const runAnalysis = async (
        selectedFile: File | null,
        mode: "quick" | "targeted"
    ) => {
        setErrorMessage("");

        if (mode === "targeted") {
            if (!companyName.trim()) return setErrorMessage("Please enter the company name.");
            if (!jobTitle.trim()) return setErrorMessage("Please enter the job role.");
            if (!jobDescription.trim()) return setErrorMessage("Please enter the job description.");
        }
        if (!selectedFile) return setErrorMessage("Please upload your resume in PDF format.");

        setActiveAnalysis(mode);
        setLoading(true);
        let imageUrl = "";
        const uploadedPaths: string[] = [];

        try {
            setStatusText("Checking your account...");
            const { data: authData, error: authError } = await supabase.auth.getUser();

            if (authError || !authData.user) {
                if (mode === "quick") {
                    setStatusText("Saving your resume before sign in...");
                    await savePendingResume(selectedFile);
                }
                navigate("/auth?next=/upload");
                return;
            }

            const user = authData.user;
            const resumeId = generateUUID();
            const resumePath = `${user.id}/${resumeId}/resume.pdf`;
            const imagePath = `${user.id}/${resumeId}/image.png`;

            setStatusText("Preparing your resume...");
            const conversion = await convertPdfToImage(selectedFile);
            if (conversion.error || !conversion.file) {
                throw new Error(conversion.error || "Could not convert your PDF.");
            }
            imageUrl = conversion.imageUrl;

            setStatusText("Uploading your resume...");
            const { error: resumeUploadError } = await supabase.storage
                .from("resumes")
                .upload(resumePath, selectedFile, { contentType: "application/pdf", upsert: false });
            if (resumeUploadError) throw resumeUploadError;
            uploadedPaths.push(resumePath);

            const { error: imageUploadError } = await supabase.storage
                .from("resumes")
                .upload(imagePath, conversion.file, { contentType: "image/png", upsert: false });
            if (imageUploadError) throw imageUploadError;
            uploadedPaths.push(imagePath);

            const analysisJobTitle = mode === "quick" ? "General Resume Review" : jobTitle.trim();
            const analysisJobDescription = mode === "quick"
                ? "No specific job description was provided. Evaluate the resume for general ATS compatibility, clarity, structure, relevant skills, measurable impact, and completeness."
                : jobDescription.trim();

            setStatusText("AI is analyzing your resume...");
            const { data: analysisData, error: analysisError } = await supabase.functions.invoke("analyze-resume", {
                body: { resumePath, jobTitle: analysisJobTitle, jobDescription: analysisJobDescription },
            });

            let noCredits = false;
            if (analysisError) {
                const context = (analysisError as { context?: unknown }).context;
                if (context instanceof Response) {
                    const responseBody = await context.clone().json().catch(() => null);
                    const responseText = JSON.stringify(responseBody ?? {});
                    noCredits = responseBody?.code === "NO_CREDITS" || responseBody?.error === "NO_CREDITS" ||
                        /no.*credits|credits.*exhausted|insufficient.*credits/i.test(responseText);
                }
                if (noCredits) throw new Error("NO_CREDITS");
                throw new Error(analysisError.message || "Resume analysis failed.");
            }
            if (analysisData?.code === "NO_CREDITS" || analysisData?.error === "NO_CREDITS") {
                throw new Error("NO_CREDITS");
            }
            if (!analysisData?.success || !analysisData?.feedback) {
                throw new Error(analysisData?.error || "The AI could not analyze your resume. Please try again.");
            }

            setStatusText("Saving your analysis...");
            const { error: insertError } = await supabase.from("resumes").insert({
                id: resumeId,
                user_id: user.id,
                company_name: mode === "quick" ? "General Resume Analysis" : companyName.trim(),
                job_title: analysisJobTitle,
                job_description: mode === "quick" ? "General ATS analysis without a specific job description." : analysisJobDescription,
                resume_path: resumePath,
                image_path: imagePath,
                feedback: analysisData.feedback,
            });
            if (insertError) throw insertError;

            if (mode === "quick") {
                await clearPendingResume().catch((error) => console.error("Could not clear the saved guest resume:", error));
            }
            navigate(`/resume/${resumeId}`);
        } catch (error) {
            console.error("Resume upload error:", error);
            if (uploadedPaths.length > 0) {
                const { error: cleanupError } = await supabase.storage.from("resumes").remove(uploadedPaths);
                if (cleanupError) console.error("Storage cleanup error:", cleanupError);
            }
            if (error instanceof Error && error.message === "NO_CREDITS") {
                setShowUpgradeModal(true);
            } else {
                setErrorMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
            }
        } finally {
            if (imageUrl) URL.revokeObjectURL(imageUrl);
            setLoading(false);
            setStatusText("");
            setActiveAnalysis(null);
        }
    };

    return (
        <main className="hcv-upload-page min-h-screen w-full overflow-x-hidden bg-(--page-bg,#f7f5fc) text-(--page-text,#17152b) transition-colors">
            <style>{`
                .hcv-upload-page { --page-bg: #f7f5fc; --page-text: #17152b; --surface: #ffffff; --line: #e8e2f4; --muted: #77718b; --input-bg: #fbfaff; }
                :root[data-theme="dark"] .hcv-upload-page,
                [data-theme="dark"] .hcv-upload-page { --page-bg: #11101b; --page-text: #f4f0ff; --surface: #1b1928; --line: #343047; --muted: #aaa3bd; --input-bg: #151321; }
                [data-theme="dark"] .hcv-upload-page .bg-purple-50\/80 { background-color: #29223d; }
                [data-theme="dark"] .hcv-upload-page .text-slate-700 { color: #d8d2e7; }
                [data-theme="dark"] .hcv-upload-page .text-slate-800 { color: #eee9f8; }
                [data-theme="dark"] .hcv-upload-page .bg-purple-50 { background-color: #29223d; }
                [data-theme="dark"] .hcv-upload-page input,
                [data-theme="dark"] .hcv-upload-page textarea { color: #f4f0ff; }
                [data-theme="dark"] .hcv-upload-page .bg-white { background-color: #1b1928; color: #f4f0ff; }
                [data-theme="dark"] .hcv-upload-page .bg-slate-100 { background-color: #302c40; }
                [data-theme="dark"] .hcv-upload-page .text-slate-500,
                [data-theme="dark"] .hcv-upload-page .text-slate-600 { color: #aaa3bd; }
                [data-theme="dark"] .hcv-upload-page .text-slate-700 { color: #d8d2e7; }
                [data-theme="dark"] .hcv-upload-page .border-slate-200 { border-color: #454057; }
                @keyframes hcv-status-pulse { 0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(124, 58, 237, .35); } 50% { opacity: .45; box-shadow: 0 0 0 5px rgba(124, 58, 237, 0); } }
                .hcv-status-dot { width: 7px; height: 7px; border-radius: 9999px; background: #8b5cf6; animation: hcv-status-pulse 1.6s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) { .hcv-status-dot { animation: none; } }
            `}</style>
            <header className="border-b border-(--line,#e8e2f4) bg-(--surface,#ffffff)/90 backdrop-blur-xl">
                <div className="flex w-full items-center justify-between px-4 py-4 sm:px-7 lg:px-10">
                   <Link
    to="/"
    className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-purple-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-purple-500/20 transition-all duration-300 hover:-translate-y-1 hover:from-purple-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-purple-500/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-500/30 active:translate-y-0"
>
    <span aria-hidden="true">←</span>
    Home
</Link>
                    <Link to="/" className="text-2xl font-extrabold tracking-tight text-purple-700">HammerCV</Link>
                </div>
            </header>

            <section className="w-full px-4 pb-10 pt-8 sm:px-7 lg:px-10 xl:px-12">
                <div className="mb-7 max-w-4xl text-left">
                    <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700"><span className="hcv-status-dot" aria-hidden="true" />AI-powered resume intelligence</span>
                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-(--page-text,#17152b) sm:text-4xl">Check Your Resume&apos;s <span className="text-purple-600">ATS Score</span></h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-(--muted,#77718b) sm:text-base">Choose a quick resume scan or check how well you match a specific job.</p>
                </div>

                <div className="grid items-stretch gap-5 lg:grid-cols-2">
                    {/* Quick scan */}
                    <section className="flex min-w-0 flex-col rounded-3xl border border-(--line,#e8e2f4) bg-(--surface,#ffffff) p-5 shadow-[0_10px_35px_rgba(65,45,110,0.07)] sm:p-7">
                        <div className="mb-6 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-2xl">📄</div>
                                <div><h2 className="text-xl font-bold">Quick Resume Scan</h2><p className="mt-1 text-sm text-(--muted,#77718b)">A general review of your resume.</p></div>
                            </div>
                            <span className="shrink-0 rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700">⚡ 1 credit</span>
                        </div>

                        {file ? (
                            <div className="flex min-h-47.5 flex-col items-center justify-center rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-5 text-center">
                                <span className="text-3xl text-emerald-600">✓</span><p className="mt-3 max-w-full break-all text-sm font-bold text-slate-800">{file.name}</p><p className="mt-1 text-xs text-slate-500">PDF ready to scan</p>
                                <button type="button" onClick={() => handleFileSelect(null)} disabled={loading} className="mt-3 text-xs font-semibold text-purple-700 hover:underline">Choose another file</button>
                            </div>
                        ) : (
                            <FileUploader key={uploaderKey} onFileSelect={handleFileSelect} />
                        )}

                        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-(--line,#eee8f5) pt-5">
                            <div className="rounded-xl bg-purple-50/80 p-3 text-center"><span className="text-lg">▥</span><p className="mt-1 text-xs font-semibold text-slate-700">ATS score</p></div>
                            <div className="rounded-xl bg-purple-50/80 p-3 text-center"><span className="text-lg">✓</span><p className="mt-1 text-xs font-semibold text-slate-700">Strengths & gaps</p></div>
                            <div className="rounded-xl bg-purple-50/80 p-3 text-center"><span className="text-lg">✦</span><p className="mt-1 text-xs font-semibold text-slate-700">Actionable tips</p></div>
                        </div>
                        <p className="mt-4 text-xs leading-5 text-(--muted,#77718b)">No job details needed. Get an overall ATS and content review.</p>
                        <button type="button" onClick={() => runAnalysis(file, "quick")} disabled={loading} className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60">
                            {loading && activeAnalysis === "quick" ? <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />{statusText || "Analyzing..."}</> : <>Analyze Resume <span>→</span></>}
                        </button>
                    </section>

                    {/* Targeted analysis */}
                    <section className="flex min-w-0 flex-col rounded-3xl border border-(--line,#e8e2f4) bg-(--surface,#ffffff) p-5 shadow-[0_10px_35px_rgba(65,45,110,0.07)] sm:p-7">
                        <div className="mb-5 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3"><div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">💼</div><div><h2 className="text-xl font-bold">Targeted Analysis</h2><p className="mt-1 text-sm text-(--muted,#77718b)">Match your resume to a specific job.</p></div></div>
                            <span className="shrink-0 rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700">⚡ 1 credit</span>
                        </div>
                        <div className="space-y-3">
                            <div><label htmlFor="companyName" className="mb-1.5 block text-sm font-semibold">Company name</label><input id="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} disabled={loading} placeholder="e.g. Google" className="w-full rounded-xl border border-(--line,#e4deef) bg-(--input-bg,#fbfaff)] px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/10 disabled:opacity-60" /></div>
                            <div><label htmlFor="jobTitle" className="mb-1.5 block text-sm font-semibold">Job role</label><input id="jobTitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} disabled={loading} placeholder="e.g. Frontend Developer" className="w-full rounded-xl border border-(--line,#e4deef) bg-(--input-bg,#fbfaff) px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/10 disabled:opacity-60" /></div>
                            <div><label htmlFor="jobDescription" className="mb-1.5 block text-sm font-semibold">Job description</label><textarea id="jobDescription" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} disabled={loading} rows={4} placeholder="Paste the job description here..." className="w-full resize-y rounded-xl border border-(--line,#e4deef) bg-(--input-bg,#fbfaff) px-3.5 py-2.5 text-sm leading-5 outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/10 disabled:opacity-60" /></div>
                        </div>
                        <div className="mt-4">
                            {targetedFile ? (
                                <div className="flex min-h-28 flex-col items-center justify-center rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-3 text-center"><span className="text-xl text-emerald-600">✓</span><p className="mt-1 max-w-full break-all text-xs font-bold text-slate-800">{targetedFile.name}</p><button type="button" onClick={() => handleTargetedFileSelect(null)} disabled={loading} className="mt-2 text-xs font-semibold text-purple-700 hover:underline">Choose another file</button></div>
                            ) : <FileUploader key={targetedUploaderKey} onFileSelect={handleTargetedFileSelect} />}
                        </div>
                        <button type="button" onClick={() => runAnalysis(targetedFile, "targeted")} disabled={loading} className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60">
                            {loading && activeAnalysis === "targeted" ? <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />{statusText || "Analyzing..."}</> : <>Analyze for Job <span>→</span></>}
                        </button>
                    </section>
                </div>

                {errorMessage && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700" role="alert">{errorMessage}</div>}
                <p className="mt-5 text-left text-xs text-(--muted,#77718b)">🔒 Your resume is securely processed and your analysis is saved to your account.</p>
            </section>

            {/* Premium Upgrade Modal */}
            {showUpgradeModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="upgrade-title"
                >
                    <div className="relative my-auto w-full max-w-md rounded-3xl border border-purple-200 bg-white p-7 shadow-2xl sm:p-9">

                        <button
                            type="button"
                            onClick={closeUpgradeModal}
                            disabled={paymentSubmitting}
                            className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:opacity-50"
                            aria-label="Close popup"
                        >
                            ×
                        </button>

                        {!showPaymentDetails ? (
                            <>
                                <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-purple-100 text-3xl">
                                    👑
                                </div>

                                <div className="mb-3 inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                                    YOUR FREE CREDITS ARE USED
                                </div>

                                <h2
                                    id="upgrade-title"
                                    className="text-2xl font-extrabold tracking-tight text-slate-950"
                                >
                                    Give your resume the upgrade it deserves.
                                </h2>

                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    Get more AI-powered resume improvements
                                    with HammerCV Premium.
                                </p>

                                <div className="mt-6 overflow-hidden rounded-2xl border border-purple-200 bg-linear-to-br from-purple-50 via-white to-[#f5efff]">
                                    <div className="bg-linear-to-r from-[#737eae] via-purple-600 to-[#ab8c95] px-5 py-3 text-center text-xs font-extrabold tracking-widest text-white">
                                        HAMMERCV PREMIUM LAUNCH OFFER
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-end justify-between">
                                            <div>
                                                <p className="text-sm font-bold text-slate-700">
                                                    One-time payment
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Valid for 30 days
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <span className="text-3xl font-extrabold text-purple-700">
                                                    ₹49
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between rounded-xl border border-purple-200 bg-white p-4">
                                            <div>
                                                <p className="text-xs font-semibold text-slate-500">
                                                    TOTAL PREMIUM CREDITS
                                                </p>
                                                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                                                    23
                                                </p>
                                            </div>

                                            <div className="rounded-xl bg-green-100 px-3 py-2 text-xs font-extrabold text-green-700">
                                                +3 BONUS
                                            </div>
                                        </div>

                                        <ul className="mt-5 space-y-3 text-sm text-slate-700">
                                            <li className="flex gap-3">
                                                <span className="font-bold text-purple-600">✓</span>
                                                20 regular Premium credits
                                            </li>
                                            <li className="flex gap-3">
                                                <span className="font-bold text-green-600">✓</span>
                                                3 additional bonus credits
                                            </li>
                                            <li className="flex gap-3">
                                                <span className="font-bold text-purple-600">✓</span>
                                                Improve individual resume sections
                                            </li>
                                            <li className="flex gap-3">
                                                <span className="font-bold text-purple-600">✓</span>
                                                Full resume improvement
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPaymentDetails(true);
                                        setPaymentMessage("");
                                    }}
                                    className="mt-7 w-full rounded-xl bg-linear-to-r from-[#737eae] via-purple-600 to-[#ab8c95] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-purple-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                                >
                                    Get Premium for ₹49 →
                                </button>

                                <p className="mt-3 text-center text-xs text-slate-400">
                                    Payment is verified manually before Premium activation.
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-purple-100 text-2xl">
                                    💳
                                </div>

                                <h2 className="text-2xl font-extrabold text-slate-950">
                                    Complete your payment
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Pay ₹49 using UPI and submit your transaction
                                    reference for verification.
                                </p>

                                <div className="mt-5 rounded-2xl border border-purple-100 bg-purple-50 p-5 text-center">
                                    <p className="text-sm font-bold text-purple-800">
                                        HammerCV Premium
                                    </p>

                                    <p className="mt-1 text-3xl font-extrabold text-purple-700">
                                        ₹49
                                    </p>

                                    <p className="mt-1 text-xs text-purple-600">
                                        23 credits · 30-day validity
                                    </p>

                                    <img
                                        src="/paytm-qr.webp"
                                        alt="HammerCV Premium UPI payment QR code"
                                        className="mx-auto mt-5 w-52 rounded-xl border border-purple-200 bg-white p-2"
                                    />

                                    <p className="mt-4 text-xs font-semibold text-slate-600">
                                        Pay using any UPI application
                                    </p>

                                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-purple-200 bg-white p-3">
                                        <span className="text-sm font-bold text-slate-800">
                                            faisal394@ptyes
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigator.clipboard.writeText(
                                                    "faisal394@ptyes"
                                                ).then(() => {
                                                    setPaymentMessage("UPI ID copied.");
                                                }).catch(() => {
                                                    setPaymentMessage(
                                                        "Please copy the UPI ID manually."
                                                    );
                                                });
                                            }}
                                            className="rounded-lg bg-purple-100 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-200"
                                        >
                                            Copy
                                        </button>
                                    </div>
                                </div>

                                {!paymentSubmitted ? (
                                    <form
                                        onSubmit={handlePremiumPaymentSubmit}
                                        className="mt-5 space-y-3"
                                    >
                                        <label
                                            htmlFor="transactionReference"
                                            className="block text-sm font-bold text-slate-700"
                                        >
                                            UPI transaction reference
                                        </label>

                                        <input
                                            id="transactionReference"
                                            type="text"
                                            value={transactionReference}
                                            onChange={(event) =>
                                                setTransactionReference(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Enter your UPI transaction ID"
                                            disabled={paymentSubmitting}
                                            className="w-full rounded-xl border border-purple-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 disabled:opacity-60"
                                        />

                                        <button
                                            type="submit"
                                            disabled={paymentSubmitting}
                                            className="w-full rounded-xl bg-linear-to-r from-[#737eae] via-purple-600 to-[#ab8c95] px-5 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {paymentSubmitting
                                                ? "Submitting..."
                                                : "Submit Payment Reference →"}
                                        </button>
                                    </form>
                                ) : (
                                    <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                                        <p className="font-bold text-green-800">
                                            Payment request submitted!
                                        </p>
                                        <p className="mt-1 text-sm leading-5 text-green-700">
                                            Your request is pending admin verification.
                                            Premium credits will be activated after approval.
                                        </p>
                                    </div>
                                )}

                                {paymentMessage && (
                                    <p className="mt-3 text-center text-xs font-medium text-slate-600">
                                        {paymentMessage}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPaymentDetails(false);
                                        setPaymentMessage("");
                                    }}
                                    disabled={paymentSubmitting || paymentSubmitted}
                                    className="mt-4 w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Back
                                </button>
                            </>
                        )}

                        <button
                            type="button"
                            onClick={closeUpgradeModal}
                            disabled={paymentSubmitting}
                            className="mt-3 w-full rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Maybe Later
                        </button>

                        <p className="mt-5 text-center text-xs text-slate-400">
                            Your existing resume data remains safe.
                        </p>
                    </div>
                </div>
            )}
        </main>
    );
};

export default Upload;
