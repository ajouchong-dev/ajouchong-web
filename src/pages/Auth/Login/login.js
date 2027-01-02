import React from "react";
import { useMatch, useNavigate } from "react-router-dom";
import { useGoogleLogin, useGoogleOAuth } from "@react-oauth/google";
import { googleClientId, useAuth } from "../../../contexts/AuthContext";
import "../styles.css";

const popupError = "Google 로그인 창을 열 수 없습니다. 팝업을 허용하거나 기본 브라우저에서 다시 시도해 주세요.";

// GoogleOAuthProvider가 있을 때만 이 컴포넌트를 렌더링한다.
const GoogleSignInButton = ({ children, onSignedIn }) => {
    const navigate = useNavigate();
    const onLinkHub = useMatch("/linkHub");
    const { auth, signIn, signingIn, setLoginError } = useAuth();
    const { scriptLoadedSuccessfully } = useGoogleOAuth();
    const openGoogle = useGoogleLogin({
        onSuccess: async ({ access_token }) => {
            if (!(await signIn(access_token))) return;
            onSignedIn?.();
            if (!onLinkHub) navigate("/profile");
        },
        onError: () => setLoginError("Google 로그인을 완료하지 못했습니다. 학교 계정으로 다시 시도해 주세요."),
        onNonOAuthError: ({ type }) => {
            if (type !== "popup_closed") setLoginError(popupError);
        },
        scope: "https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
        prompt: "consent",
        hosted_domain: "ajou.ac.kr",
    });

    const startLogin = () => {
        setLoginError("");
        if (!scriptLoadedSuccessfully || !window.google?.accounts?.oauth2) {
            setLoginError("Google 로그인 서비스를 불러오지 못했습니다. 잠시 후 다시 시도하거나 페이지를 새로고침해 주세요.");
            return;
        }
        try {
            openGoogle();
        } catch {
            setLoginError(popupError);
        }
    };

    return (
        <button type="button" className="auth-button login-button" onClick={startLogin}
                disabled={auth.loading || signingIn} aria-busy={signingIn}>
            {signingIn ? "로그인 중…" : children}
        </button>
    );
};

const Login = ({ children = "Login", onSignedIn }) => {
    const navigate = useNavigate();
    const { auth, handleLogout } = useAuth();

    return (
        <div className="login-container">
            {auth.isAuthenticated && auth.user ? (
                <button type="button" className="auth-button logout-button" onClick={() => handleLogout(navigate)}>
                    Logout
                </button>
            ) : googleClientId ? (
                <GoogleSignInButton onSignedIn={onSignedIn}>{children}</GoogleSignInButton>
            ) : (
                <button type="button" className="auth-button login-button" disabled
                        title="이 환경에서는 Google 로그인을 사용할 수 없습니다.">
                    {children}
                </button>
            )}
        </div>
    );
};

export default Login;
