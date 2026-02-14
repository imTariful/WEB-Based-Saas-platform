'use client';

import React from 'react';

export default function Dashboard() {
    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Dashboard Hook</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-zinc-800 rounded shadow">
                    <h3 className="font-semibold">Messages</h3>
                    <p className="text-2xl">120</p>
                </div>
                <div className="p-4 bg-white dark:bg-zinc-800 rounded shadow">
                    <h3 className="font-semibold">Sentiment</h3>
                    <p className="text-2xl text-green-500">Positive</p>
                </div>
                <div className="p-4 bg-white dark:bg-zinc-800 rounded shadow">
                    <h3 className="font-semibold">Pending Review</h3>
                    <p className="text-2xl text-orange-500">5</p>
                </div>
            </div>
        </div>
    );
}
