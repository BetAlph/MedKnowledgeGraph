import React, { useRef } from 'react';
import SparklesIcon from './icons/SparklesIcon';
import UploadIcon from './icons/UploadIcon';
import ImportIcon from './icons/ImportIcon';

interface TextInputPanelProps {
    textChunk: string;
    setTextChunk: (text: string) => void;
    onAnalyze: () => void;
    onPdfUpload: (file: File) => void;
    onGraphUpload: (file: File) => void;
    isLoading: boolean;
    error: string | null;
}

const TextInputPanel: React.FC<TextInputPanelProps> = ({
    textChunk,
    setTextChunk,
    onAnalyze,
    onPdfUpload,
    onGraphUpload,
    isLoading,
    error,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const graphFileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onPdfUpload(file);
        }
        event.target.value = ''; // Reset to allow re-uploading the same file
    };

    const handleGraphFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onGraphUpload(file);
        }
        event.target.value = ''; // Reset to allow re-uploading the same file
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleImportClick = () => {
        graphFileInputRef.current?.click();
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col gap-4 h-full xl:col-span-1">
            <h2 className="text-xl font-bold text-gray-900">Input Document</h2>
            <p className="text-sm text-gray-500">
                Paste text, upload a PDF, or import an existing knowledge graph JSON file to continue your work.
            </p>
            
            <textarea
                value={textChunk}
                onChange={(e) => setTextChunk(e.target.value)}
                placeholder="Paste medical text here..."
                className="w-full flex-grow p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out min-h-[300px] resize-y"
                disabled={isLoading}
            />

            {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded" role="alert">
                <p className="font-bold">Error</p>
                <p>{error}</p>
            </div>}
            
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf"
                    disabled={isLoading}
                />
                <input
                    type="file"
                    ref={graphFileInputRef}
                    onChange={handleGraphFileChange}
                    className="hidden"
                    accept=".json"
                    disabled={isLoading}
                />
                <button
                    onClick={handleUploadClick}
                    disabled={isLoading}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg border border-gray-300 hover:bg-gray-200 transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <UploadIcon />
                    Upload PDF
                </button>
                <button
                    onClick={handleImportClick}
                    disabled={isLoading}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg border border-gray-300 hover:bg-gray-200 transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <ImportIcon />
                    Import JSON
                </button>
                <button
                    onClick={onAnalyze}
                    disabled={isLoading || !textChunk}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:bg-indigo-300 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <SparklesIcon />
                            Analyze Text
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default TextInputPanel;