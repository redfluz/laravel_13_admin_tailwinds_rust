interface FlashProps {
    status: string | null;
    error: string | null;
}

   
                                                                                                     
                                                                    
   
export function Flash({ status, error }: FlashProps) {
    if (error) {
        return <div className="mb-4 px-4 py-3 bg-red-50 border border-red-300 text-red-700 rounded">{error}</div>;
    }

    if (status) {
        return (
            <div className="mb-4 px-4 py-3 bg-green-100 border border-green-400 text-green-700 rounded">{status}</div>
        );
    }

    return null;
}
