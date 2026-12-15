
import { useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { formatSize } from "~/lib/utils";

interface FileUploaderProps {
    onFileSelect?: (file: File | null) => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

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
    } = useDropzone({
        onDrop,
        multiple: false,
        accept: {
            "application/pdf": [".pdf"],
        },
        maxSize: MAX_FILE_SIZE,
    });

    const file = acceptedFiles[0] || null;

    const rejectionMessage =
        fileRejections[0]?.errors[0]?.code === "file-too-large"
            ? "Your file is too large. Maximum allowed size is 10 MB."
            : fileRejections.length > 0
                ? "Please select a valid PDF file."
                : "";

    return (
        <div className="w-full min-w-0">
            <AnimatePresence mode="wait">
                {file ? (
                    <motion.div
                        key="selected-file"
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="flex w-full min-w-0 items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 sm:p-5 shadow-sm"
                    >
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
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

                            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 400,
                                        damping: 12,
                                    }}
                                >
                                    ✓
                                </motion.span>
                                Resume selected and ready
                            </p>
                        </div>

                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onFileSelect?.(null)}
                            className="shrink-0 rounded-xl border border-red-100 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 sm:px-4"
                        >
                            Remove
                        </motion.button>
                    </motion.div>
                ) : (
                    <div
                        {...getRootProps()}
                        className="w-full min-w-0 cursor-pointer"
                    >
                        <motion.div
                            key="upload-area"
                            whileHover={{ scale: 1.005 }}
                            whileTap={{ scale: 0.995 }}
                            animate={{
                                borderColor: isDragActive ? "#7c3aed" : "#a5a9ca",
                                backgroundColor: isDragActive ? "#f1eaff" : "#f8f7fc",
                                boxShadow: isDragActive
                                    ? "0 0 0 4px rgba(124, 58, 237, 0.10)"
                                    : "0 0 0 0px rgba(124, 58, 237, 0)",
                            }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className={`group relative flex min-h-60 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-4 py-8 text-center outline-none sm:px-5 ${
                                isDragActive
                                    ? "border-purple-600"
                                    : "border-[#a5a9ca] hover:border-purple-400"
                            }`}
                        >
                            <input {...getInputProps()} />

                            <motion.div
                                animate={{
                                    y: isDragActive ? -5 : 0,
                                    scale: isDragActive ? 1.08 : 1,
                                }}
                                transition={{
                                    type: "spring",
                                    stiffness: 250,
                                    damping: 15,
                                }}
                                className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-white shadow-md ring-1 ring-[#8e97c5]/20 transition-shadow group-hover:shadow-lg"
                            >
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
                            </motion.div>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={isDragActive ? "dragging" : "idle"}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.15 }}
                                    className="w-full"
                                >
                                    <h3 className="text-base font-bold text-slate-900">
                                        {isDragActive
                                            ? "Drop your resume here"
                                            : "Drag and drop your resume"}
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        {isDragActive
                                            ? "Release to upload your PDF"
                                            : "Click anywhere here or drag your PDF into this area"}
                                    </p>
                                </motion.div>
                            </AnimatePresence>

                            <motion.span
                                whileHover={{ scale: 1.04 }}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#8e97c5]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#626d9e] shadow-sm transition-colors group-hover:border-purple-200 group-hover:text-purple-700"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="size-4"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 5v14" />
                                    <path d="M5 12h14" />
                                </svg>
                                Choose PDF
                            </motion.span>

                            <span className="mt-3 text-[11px] font-medium tracking-wide text-slate-400">
                                PDF FORMAT · MAXIMUM 10 MB
                            </span>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {rejectionMessage && (
                    <motion.p
                        initial={{ opacity: 0, height: 0, y: -5 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="mt-3 overflow-hidden rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {rejectionMessage}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FileUploader;
