/*
 * /ausum       「어썸이 바꾼 것」 공개 페이지
 * /ausum/film  「일곱 개의 더하기」 국별 성과 영화
 * 헤더·푸터 없이 화면 전체를 쓴다. 본문은 이 주소에 들어올 때만 내려받고,
 * sandbox iframe 으로 띄워 로그인 정보와 분리한다.
 *  - 어썸이 바꾼 것: 관리자 탭과 같은 파일(Admin/recordHtml). 원본 파일은 건드리지 않고,
 *    여기서 띄울 때만 첫 화면에 「국별 총학생회 성과」 버튼을 끼워 넣는다.
 *  - 영화: public/film/ausum.html 을 글자로 받아 srcDoc 으로 띄운다.
 *    (배포 설정이 X-Frame-Options: DENY 라 주소로는 iframe 에 넣을 수 없다)
 * 두 화면 사이 이동은 iframe 이 보내는 메시지({type:'ausum:go'})를 받아 주소를 바꾼다.
 */
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./styles.css";

const SANDBOX =
    "allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation";

const FILM_URL = `${process.env.PUBLIC_URL}/film/ausum.html`;
const FILM_MARK = "<!--ausum-film-->";

const PAGES = {
    record: { title: "어썸이 바꾼 것", bg: "#0b8f8c" },
    film: { title: "일곱 개의 더하기 · 국별 성과", bg: "#021a1d" },
};

/* 「어썸이 바꾼 것」 첫 화면의 「바로 보기」 옆에 영화로 가는 버튼을 끼워 넣는다 */
const JUMP_BUTTON = '<button class="pill" id="jump">바로 보기</button>';
const FILM_BUTTON =
    '<button class="pill" id="film" aria-label="국별 총학생회 성과 영화 보기">국별 총학생회 성과</button>';
const FILM_STYLE = `<style>
#film{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:9px;background:linear-gradient(100deg,#cfffdf,#7df0de 55%,#5ac6cf);color:#04302f;box-shadow:inset 0 0 0 1px #ffffff80,0 10px 34px -8px #4fe8d2b3;backdrop-filter:none;-webkit-backdrop-filter:none}
#film:hover,.noon #film:not(:hover){background:linear-gradient(100deg,#fff,#cfffdf);color:#04302f}
#film:before{content:"";flex:none;width:0;height:0;border-left:9px solid currentColor;border-top:6px solid transparent;border-bottom:6px solid transparent}
#film:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 36%,#ffffffc0 50%,transparent 64%);transform:translateX(-120%);animation:filmsheen 3.8s 2.4s infinite;pointer-events:none}
#film:focus-visible{outline:3px solid #fff;outline-offset:3px}
@keyframes filmsheen{45%,100%{transform:translateX(120%)}}
</style>`;
const FILM_SCRIPT = `<script>(function(){var b=document.getElementById("film");if(!b)return;b.addEventListener("click",function(){try{parent.postMessage({type:"ausum:go",to:"film"},"*")}catch(e){}})})();</script>`;

const withFilmButton = (html) => {
    const at = html.indexOf(JUMP_BUTTON);
    const end = html.lastIndexOf("</body>");
    if (at < 0 || end < at) return html;
    const afterJump = at + JUMP_BUTTON.length;
    return (
        html.slice(0, afterJump) +
        FILM_BUTTON +
        html.slice(afterJump, end) +
        FILM_STYLE +
        FILM_SCRIPT +
        html.slice(end)
    );
};

const loaders = {
    record: () => import("../Admin/recordHtml").then((module) => withFilmButton(module.default)),
    film: () =>
        fetch(FILM_URL, { credentials: "omit" })
            .then((response) => (response.ok ? response.text() : Promise.reject(new Error("film"))))
            .then((text) => (text.includes(FILM_MARK) ? text : Promise.reject(new Error("film")))),
};

const Ausum = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const mode = /\/film\/?$/.test(location.pathname) ? "film" : "record";
    const [docs, setDocs] = useState({});
    const [failed, setFailed] = useState("");
    const frame = useRef(null);

    useEffect(() => {
        document.documentElement.classList.add("ausum-page");
        return () => document.documentElement.classList.remove("ausum-page");
    }, []);

    useEffect(() => {
        const previousTitle = document.title;
        document.title = `${PAGES[mode].title} | 아주대학교 총학생회`;
        return () => {
            document.title = previousTitle;
        };
    }, [mode]);

    useEffect(() => {
        if (docs[mode]) return undefined;
        let alive = true;
        setFailed("");
        loaders[mode]()
            .then((html) => alive && setDocs((prev) => ({ ...prev, [mode]: html })))
            .catch(() => alive && setFailed(mode));
        return () => {
            alive = false;
        };
    }, [mode, docs]);

    /* iframe 안에서 보낸 「다른 화면으로」 요청만 받는다 */
    useEffect(() => {
        const onMessage = (event) => {
            if (!frame.current || event.source !== frame.current.contentWindow) return;
            const data = event.data;
            if (!data || data.type !== "ausum:go") return;
            if (data.to === "film") navigate("/ausum/film");
            else if (data.to === "record") navigate("/ausum");
        };
        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
    }, [navigate]);

    const html = docs[mode];
    const page = PAGES[mode];

    return (
        <main className="ausum" style={{ background: page.bg }}>
            {html ? (
                <iframe
                    key={mode}
                    ref={frame}
                    name="ausum"
                    title={page.title}
                    srcDoc={html}
                    sandbox={SANDBOX}
                    allow="autoplay"
                    onLoad={(event) => event.currentTarget.focus()}
                />
            ) : (
                <div className="ausum-wait" role="status">
                    {failed === mode ? (
                        <>
                            <p>페이지를 불러오지 못했습니다.</p>
                            <button type="button" onClick={() => window.location.reload()}>
                                다시 시도
                            </button>
                        </>
                    ) : (
                        <p>불러오는 중</p>
                    )}
                </div>
            )}
        </main>
    );
};

export default Ausum;
