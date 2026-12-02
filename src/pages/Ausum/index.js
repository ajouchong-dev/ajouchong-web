/*
 * /ausum 「어썸이 바꾼 것」 공개 페이지
 * 헤더·푸터 없이 화면 전체를 쓴다. 본문은 이 주소에 들어올 때만 내려받고,
 * 관리자 탭과 같은 파일(Admin/recordHtml)을 sandbox iframe 으로 띄워 로그인 정보와 분리한다.
 */
import React, { useEffect, useState } from "react";
import "./styles.css";

const Ausum = () => {
    const [html, setHtml] = useState("");
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const previousTitle = document.title;
        document.title = "어썸이 바꾼 것 | 아주대학교 총학생회";
        document.documentElement.classList.add("ausum-page");
        let alive = true;
        import("../Admin/recordHtml")
            .then((module) => alive && setHtml(module.default))
            .catch(() => alive && setFailed(true));
        return () => {
            alive = false;
            document.title = previousTitle;
            document.documentElement.classList.remove("ausum-page");
        };
    }, []);

    return (
        <main className="ausum">
            {html ? (
                <iframe
                    title="어썸이 바꾼 것"
                    srcDoc={html}
                    sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                />
            ) : (
                <div className="ausum-wait" role="status">
                    {failed ? (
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
