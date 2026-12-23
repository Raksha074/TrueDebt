"use client";

import { FileUp, Loader2 } from "lucide-react";

export default function PdfDropzone({
    fileName,
    loading,
    onFileSelect,
}: {
    fileName: string | null;
    loading: boolean;
    onFileSelect: (file: File) => void;
}) {
    return (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-12 text-center transition hover:border-emerald-500/50 hover:bg-zinc-900/70">
            {loading ? (
                <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
            ) : (
                <FileUp className="h-10 w-10 text-emerald-400" />
            )}
            <span className="mt-3 text-sm font-medium text-white">
                {loading
                    ? "Scanning fine print with AI..."
                    : fileName
                        ? `Selected: ${fileName}`
                        : "Click to upload your loan sanction letter (PDF)"}
            </span>
            <span className="mt-1 text-xs text-zinc-500">
                Client-side PDF parsing • Zero permanent file storage
            </span>
            <input
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onFileSelect(file);
                }}
                className="hidden"
            />
        </label>
    );
}