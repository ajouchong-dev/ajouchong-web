/*
 * 성과(어썸이 바꾼 것) 보기
 * 본문은 열 때만 내려받는다. 사이트 헤더가 X-Frame-Options: DENY 라 주소 대신 srcDoc 으로 띄우고,
 * sandbox 로 로그인 정보(localStorage)와 분리한다.
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Play } from "lucide-react";
import { AdminPanelHead, AdminStatus } from "./AdminUI";
import "./record.css";

const RecordViewer = () => {
    const [html, setHtml] = useState("");
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const openButtonRef = useRef(null);
    const closeButtonRef = useRef(null);

    const handleOpen = async () => {
        setError("");
        setLoading(true);
        try {
            const module = html ? null : await import("./recordHtml");
            if (module) setHtml(module.default);
            setOpen(true);
        } catch (err) {
            setError("페이지를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = useCallback(() => setOpen(false), []);

    useEffect(() => {
        if (!open) return undefined;
        const opener = openButtonRef.current;
        const previousOverflow = document.body.style.overflow;
        // 바깥이 스크롤된 채면 휴대폰에서 iframe 터치가 어긋난다. 열려 있는 동안 맨 위에 두고 닫을 때 되돌린다
        const previousScroll = window.scrollY;
        window.scrollTo({ top: 0, behavior: "instant" });
        document.body.style.overflow = "hidden";
        closeButtonRef.current?.focus();

        // 휴대폰에서 뒤로 가기를 누르면 관리자 화면이 아니라 보기 화면만 닫는다
        window.history.pushState({ ...window.history.state, record: true }, "");
        let popped = false;
        const onPop = () => {
            popped = true;
            handleClose();
        };
        const onKeyDown = (event) => {
            if (event.key === "Escape") handleClose();
        };
        window.addEventListener("popstate", onPop);
        window.addEventListener("keydown", onKeyDown);

        return () => {
            window.removeEventListener("popstate", onPop);
            window.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
            if (!popped && window.history.state?.record) window.history.back();
            opener?.focus({ preventScroll: true });
            window.requestAnimationFrame(() => window.scrollTo({ top: previousScroll, behavior: "instant" }));
        };
    }, [open, handleClose]);

    return (
        <>
            <AdminPanelHead
                title="성과"
                description="2026학년도 총학생회 활동과 학교 사업을 모은 「어썸이 바꾼 것」입니다."
            />
            <AdminStatus error={error} onDismissError={() => setError("")} />
            <button
                ref={openButtonRef}
                type="button"
                className="record-card"
                onClick={handleOpen}
                disabled={loading}
            >
                <span className="record-card-title">어썸이 바꾼 것</span>
                <span className="record-card-open">
                    <Play size={18} aria-hidden="true" />
                    {loading ? "불러오는 중" : "열기"}
                </span>
            </button>

            {open &&
                createPortal(
                    <div className="record-viewer" role="dialog" aria-modal="true" aria-label="어썸이 바꾼 것">
                        <div className="record-viewer-bar">
                            <button ref={closeButtonRef} type="button" onClick={handleClose}>
                                <ArrowLeft size={18} aria-hidden="true" />
                                관리자로 돌아가기
                            </button>
                        </div>
                        <iframe
                            title="어썸이 바꾼 것"
                            srcDoc={html}
                            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                        />
                    </div>,
                    document.body
                )}
        </>
    );
};

export default RecordViewer;
