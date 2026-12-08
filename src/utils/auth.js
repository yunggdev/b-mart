import { checkAuth } from "./api";

export const isUserLoggedIn = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
        return false;
    }

    try {
        const res = await checkAuth();
        return res.status === 200;
    } catch (error) {
        console.error("Gagal memeriksa autentikasi:", error);
        return false;
    }
};