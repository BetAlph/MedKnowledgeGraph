
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="bg-white shadow-md w-full p-4">
            <div className="max-w-7xl mx-auto flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10m-2 5a8 8 0 015-5m5 5a8 8 0 01-5 5m5-5s-1-2-3-3" />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                    Medical Knowledge Graph Builder
                </h1>
            </div>
        </header>
    );
};

export default Header;
