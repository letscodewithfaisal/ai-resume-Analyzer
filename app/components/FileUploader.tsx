
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { formatSize } from "~/lib/utils";

interface FileUploaderProps {
    onFileSelect?: (file: File | null) => void;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const FileUploader = ({ onFileSelect }: FileUploaderProps) => {
    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            onFileSelect?.(acceptedFiles[0] || null);
        },
        [onFileSelect]
    );

    const {
        getRootProps,
        getInputProps,
        isDragActive,
        acceptedFiles,
        fileRejections,
        open,
    } = useDropzone({
        onDrop,
        multiple: false,
        noClick: true,
        accept: {
            "application/pdf": [".pdf"],
        },
        maxSize: MAX_FILE_SIZE,
    });

    const file = acceptedFiles[0] || null;

    const rejectionMessage =
        fileRejections[0]?.errors[0]?.code === "file-too-large"
            ? "Your file is too large. Maximum allowed size is 20 MB."
            : fileRejections.length > 0
                ? "Please select a valid PDF file."
                : "";

    return (
        <div className="w-full">
            {file ? (
                <div className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white">
                        <img
                            src="/images/pdf.png"
                            alt="PDF"
                            className="size-9 object-contain"
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">
                            {file.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            {formatSize(file.size)}
                        </p>

                        <p className="mt-2 text-xs font-semibold text-emerald-700">
                            ✓ Resume selected and ready
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => onFileSelect?.(null)}
                        className="rounded-xl border border-red-100 bg-white px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                        Remove
                    </button>
                </div>
            ) : (
                <>
                    <div
                        {...getRootProps()}
                        className={`flex min-h-55 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-all duration-200 ${
                            isDragActive
                                ? "border-[#8e97c5] bg-[#8e97c5]/10"
                                : "border-[#8e97c5]/40 bg-[#f8f7fc] hover:border-purple-400 hover:bg-purple-50/60"
                        }`}
                    >
                        <input {...getInputProps()} />

                        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-[#8e97c5]/20">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="size-8 text-[#737eae]"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 16V4" />
                                <path d="m7 9 5-5 5 5" />
                                <path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" />
                            </svg>
                        </div>

                        <h3 className="text-base font-bold text-slate-900">
                            {isDragActive
                                ? "Drop your resume here"
                                : "Drag and drop your resume"}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Your resume must be in PDF format
                        </p>

                        <span className="mt-4 rounded-lg border border-[#8e97c5]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#737eae]">
                            PDF · Maximum 20 MB
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={open}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#8e97c5]/40 bg-[#8e97c5]/10 px-5 py-3.5 text-sm font-bold text-[#626d9e] transition hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="size-5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 5v14" />
                            <path d="M5 12h14" />
                        </svg>
                        Choose Resume
                    </button>
                </>
            )}

            {rejectionMessage && (
                <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {rejectionMessage}
                </p>
            )}
        </div>
    );
};

export default FileUploader;
