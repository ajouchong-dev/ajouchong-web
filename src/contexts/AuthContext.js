import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { googleLogout } from "@react-oauth/google";
import Cookies from "js-cookie";
import axios from "axios";

const apiClient = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'https://api.ajouchong.com',
    timeout: 15000
});

const AuthContext = createContext();

export const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID?.trim();
const GOOGLE_API_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

export const AuthProvider = ({ children }) => {
    const [loginError, setLoginError] = useState("");
    const [signingIn, setSigningIn] = useState(false);
    const [auth, setAuth] = useState({
        isAuthenticated: false,
        token: null,
        user: null,
        loading: true,
    });

    const clearCookies = () => {
        Cookies.remove("refreshToken");
        Cookies.remove("accessToken");
        localStorage.removeItem("user");
    };

    const authenticateWithBackend = async (accessToken, refreshToken) => {
        const response = await apiClient.post(
            '/api/login/auth/oauth',
            {
                accessToken: accessToken,
                refreshToken: refreshToken,
            },
            {
                withCredentials: true,
                headers: { "Content-Type": "application/json" },
            }
        );
        return response.data;
    };

    const fetchGoogleUserInfo = async (accessToken) => {
        const response = await axios.get(GOOGLE_API_URL, {
            timeout: 15000,
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        return response.data;
    };

    const signIn = async (accessToken) => {
        setSigningIn(true);
        setLoginError("");
        try {
            if (!accessToken) throw new Error();
            const userInfo = await fetchGoogleUserInfo(accessToken);
            if (!userInfo?.email?.toLowerCase().endsWith("@ajou.ac.kr")) {
                setLoginError("아주대학교 Google 계정(@ajou.ac.kr)을 선택해 주세요.");
                return false;
            }
            const result = await authenticateWithBackend(accessToken, Cookies.get("refreshToken") || null);
            const { jwtToken, member } = result?.data || {};
            if (result?.code !== 1 || !jwtToken) throw new Error();

            login(jwtToken, {
                name: member?.name || userInfo.name,
                email: member?.email || userInfo.email,
                role: member?.role || null,
            });
            return true;
        } catch {
            setLoginError("로그인을 완료하지 못했습니다. 네트워크 연결과 학교 계정을 확인한 뒤 다시 시도해 주세요.");
            return false;
        } finally {
            setSigningIn(false);
        }
    };

    const handleLogout = async (navigate) => {
        try {
            await apiClient.post('/api/login/auth/logout', {}, {
                withCredentials: true
            });
        } catch {
            setLoginError("서버 로그아웃을 확인하지 못했습니다. 이 브라우저의 로그인 정보는 삭제했습니다.");
        } finally {
            googleLogout();
            clearCookies();
            logout();
            if (navigate) navigate("/");
        }
    };

    const fetchUser = useCallback(async (token, signal) => {
        try {
            const response = await apiClient.get('/api/login/auth/info', {
                signal,
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                withCredentials: true
            });

            if (signal.aborted) return;
            if (response.data.code === 1 && response.data.data) {
                localStorage.setItem("user", JSON.stringify(response.data.data));
                setAuth({
                    isAuthenticated: true,
                    token,
                    user: response.data.data,
                    loading: false,
                });
            } else {
                throw new Error("유저 정보를 불러올 수 없습니다.");
            }
        } catch {
            if (!signal.aborted) logout();
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("jwtToken");
        if (token) {
            const controller = new AbortController();
            fetchUser(token, controller.signal);
            return () => controller.abort();
        } else {
            setAuth((prev) => ({
                ...prev,
                loading: false,
            }));
        }
    }, [fetchUser]);

    const login = (token, user) => {
        localStorage.setItem("jwtToken", token);
        localStorage.setItem("user", JSON.stringify(user));
        setAuth({ isAuthenticated: true, token, user, loading: false });
    };

    const logout = () => {
        localStorage.removeItem("jwtToken");
        localStorage.removeItem("user");
        setAuth({ isAuthenticated: false, token: null, user: null, loading: false });
    };

    return (
        <AuthContext.Provider value={{
            auth, login, logout, handleLogout, clearCookies,
            signIn, signingIn, setLoginError,
        }}>
            {children}
            {loginError && (
                <div className="auth-notice" role="alert">
                    <span>{loginError}</span>
                    <button type="button" onClick={() => setLoginError("")}>닫기</button>
                </div>
            )}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
