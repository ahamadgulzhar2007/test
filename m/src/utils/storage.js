// src/utils/storage.js
const memoryStorage = {};

const safeStorage = {
    get: (key) => {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return memoryStorage[key] || null;
        }
    },
    set: (key, value) => {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            memoryStorage[key] = value;
        }
    },
    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            delete memoryStorage[key];
        }
    }
};

export default safeStorage;
