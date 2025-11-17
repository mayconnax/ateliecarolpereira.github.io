import { useState, useEffect } from 'react';

// Custom event to notify other tabs/windows of changes
const dispatchStorageEvent = (key: string) => {
    window.dispatchEvent(new Event(`storage-change-${key}`));
};

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });
    
    // Listen for custom storage change event
    useEffect(() => {
        const handleStorageChange = () => {
             try {
                const item = window.localStorage.getItem(key);
                setStoredValue(item ? JSON.parse(item) : initialValue);
            } catch (error) {
                console.error(error);
                setStoredValue(initialValue);
            }
        };

        window.addEventListener(`storage-change-${key}`, handleStorageChange);
        return () => window.removeEventListener(`storage-change-${key}`, handleStorageChange);
    }, [key, initialValue]);


    const setValue = (value: T) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
            dispatchStorageEvent(key); // Notify other hooks
        } catch (error) {
            console.error(error);
        }
    };

    return [storedValue, setValue];
}
