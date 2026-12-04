/*
 * 개발 인수인계(3D 방 + 서류철) 보기
 * 본문은 열 때만 내려받는다. 성과 탭과 같이 srcDoc + sandbox 로 띄운다.
 * 누르면 엘리베이터 문이 관리자 화면 위로 닫히고, 방 페이지 안의 같은 문이 이어받아 2층에서 열린다.
 * 이 저장소는 공개라서 계정 명의, 서버 명령, 파일 위치는 빼고 만든 공개용 사본만 싣는다.
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft } from "lucide-react";
import { AdminPanelHead, AdminStatus } from "./AdminUI";
import "./record.css";
import "./handover.css";

const HandoverViewer = () => {
    const [html, setHtml] = useState("");
    const [open, setOpen] = useState(false);
    const [covered, setCovered] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const openButtonRef = useRef(null);
    const closeButtonRef = useRef(null);

    const handleOpen = async () => {
        setError("");
        setLoading(true);
        try {
            const module = html ? null : await import("./handoverHtml");
            if (module) setHtml(module.default);
            setCovered(true);
            setOpen(true);
        } catch (err) {
            setError("페이지를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = useCallback(() => setOpen(false), []);

    // 바깥 문이 다 닫히고, 안쪽 페이지가 자기 문을 띄웠다고 알려 오면 바깥 문을 걷는다
    useEffect(() => {
        if (!open) return undefined;
        let closed = false;
        let ready = false;
        const lift = () => {
            if (closed && ready) setCovered(false);
        };
        const doorTimer = window.setTimeout(() => {
            closed = true;
            lift();
        }, 760);
        const onMessage = (event) => {
            if (event.data === "handover:lift") {
                ready = true;
                lift();
            }
        };
        // 안쪽이 끝내 알리지 않아도 갇히지 않게
        const fallback = window.setTimeout(() => setCovered(false), 8000);
        window.addEventListener("message", onMessage);
        return () => {
            window.clearTimeout(doorTimer);
            window.clearTimeout(fallback);
            window.removeEventListener("message", onMessage);
        };
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const opener = openButtonRef.current;
        const previousOverflow = document.body.style.overflow;
        const previousScroll = window.scrollY;
        window.scrollTo({ top: 0, behavior: "instant" });
        document.body.style.overflow = "hidden";
        closeButtonRef.current?.focus();

        window.history.pushState({ ...window.history.state, handover: true }, "");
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
            if (!popped && window.history.state?.handover) window.history.back();
            opener?.focus({ preventScroll: true });
            window.requestAnimationFrame(() => window.scrollTo({ top: previousScroll, behavior: "instant" }));
        };
    }, [open, handleClose]);

    return (
        <>
            <AdminPanelHead
                title="개발 인수인계"
                description="홈페이지와 축제 앱을 이어받는 개발 담당자를 위한 안내입니다. 방 안의 물건을 누르면 그 장이 열립니다."
            />
            <AdminStatus error={error} onDismissError={() => setError("")} />
            <button
                ref={openButtonRef}
                type="button"
                className="handover-card"
                onClick={handleOpen}
                disabled={loading}
            >
                <span className="handover-card-ind" aria-hidden="true">
                    <span className="handover-card-ar">▲</span>2<em>층 · 소통개발국</em>
                </span>
                <span className="handover-card-doors" aria-hidden="true">
                    <i />
                    <i />
                </span>
                <span className="handover-card-text">
                    <span className="handover-card-title">개발 인수인계</span>
                    <span className="handover-card-sub">1장 개발 업무 소개부터 7장 차기 담당자가 할 일까지</span>
                </span>
                <span className="handover-card-open">{loading ? "불러오는 중" : "올라가기"}</span>
            </button>
            <p className="handover-note">
                계정 명의와 로그인 정보, 서버 접속 방법은 이 화면에 없습니다. 총학생회 노션 「아주총 인수인계」와 Word 인수인계서에서 확인합니다.
            </p>

            {open &&
                createPortal(
                    <div className="record-viewer handover-viewer" role="dialog" aria-modal="true" aria-label="개발 인수인계">
                        <div className="record-viewer-bar">
                            <button ref={closeButtonRef} type="button" onClick={handleClose}>
                                <ArrowLeft size={18} aria-hidden="true" />
                                관리자로 돌아가기
                            </button>
                        </div>
                        <iframe
                            title="개발 인수인계"
                            srcDoc={html}
                            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                        />
                        {covered && (
                            <div className="handover-lift" aria-hidden="true">
                                <i className="handover-lift-door is-left" />
                                <i className="handover-lift-door is-right" />
                                <span className="handover-lift-ind">
                                    <span className="handover-card-ar">▲</span>1<em>층</em>
                                </span>
                            </div>
                        )}
                    </div>,
                    document.body
                )}
        </>
    );
};

export default HandoverViewer;
