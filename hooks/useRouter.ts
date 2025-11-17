import { useState, useEffect } from 'react';

export const useRouter = () => {
    const [path, setPath] = useState(window.location.hash.slice(1) || '/');

    useEffect(() => {
        const handleHashChange = () => {
            setPath(window.location.hash.slice(1) || '/');
        };

        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const navigate = (newPath: string) => {
        window.location.hash = newPath;
        window.scrollTo(0, 0);
    };

    return { path, navigate };
};
