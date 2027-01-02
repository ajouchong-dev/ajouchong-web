import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
    Bell, FileText, HeartHandshake, MapPinned, MessageSquare, Sparkles,
    ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Package, Pause, Play, Radio
} from 'lucide-react';
import './styles.css';

const apiClient = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'https://api.ajouchong.com'
});

const pickNoticeId = (notice) => notice?.nPost_id ?? notice?.npost_id ?? notice?.id ?? null;

const AHOPE_LOGO = '/images/logos/ahope-512.png';
const PHOTOS = [
    ['main_7', '기마상이 있는 아주대학교 캠퍼스'],
    ['spring_1', '벚꽃 너머로 보이는 운동장'],
    ['spring_2', '노천극장을 채운 아주대 학생들'],
    ['acentia_1', '대동제 깃발이 걸린 캠퍼스 가로수길'],
    ['acentia_2', '대동제 ACENTIA 야외 무대'],
    ['acentia_3', '대동제 무대에서 바라본 관객석'],
];

const SLIDE_INTERVAL = 7000;
const AGENDA_GOAL = 100;

const QUICK_LINKS = [
    { title: '소개', desc: '총학생회와 조직도, 오시는 길', path: '/introduction/about', icon: MapPinned },
    { title: '소식', desc: '총학생회 공지사항', path: '/news/notice', icon: Bell },
    { title: '소통', desc: 'Q&A와 100인 안건 상정제', path: '/communication/qna', icon: MessageSquare },
    { title: '자료실', desc: '회칙, 회의록, 감사자료', path: '/resources/bylaws', icon: FileText },
    { title: '학생복지', desc: '제휴 혜택과 물품 대여', path: '/welfare/promotion', icon: HeartHandshake },
    { title: 'ACENTIA', desc: '아주대학교 대동제', path: '/acentia/intro', icon: Sparkles },
];

// 숫자가 0에서 목표값까지 올라가는 표시
const CountUp = ({ value }) => {
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || !value) {
            setDisplay(value || 0);
            return undefined;
        }

        let frame;
        const start = performance.now();
        const duration = 700;
        const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(value * eased));
            if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [value]);

    return <>{display}</>;
};

const CampusPhotos = () => {
    const [slide, setSlide] = useState(0);
    const [paused, setPaused] = useState(() =>
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    );
    const start = useRef(null);
    const step = (direction) => {
        setSlide((current) => (current + direction + PHOTOS.length) % PHOTOS.length);
    };

    useEffect(() => {
        if (paused) return undefined;
        const timer = setInterval(() => {
            if (!document.hidden) step(1);
        }, SLIDE_INTERVAL);
        return () => clearInterval(timer);
    }, [paused, slide]);

    const swipe = (event) => {
        if (!start.current) return;
        const dx = event.changedTouches[0].clientX - start.current.clientX;
        const dy = event.changedTouches[0].clientY - start.current.clientY;
        start.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    };

    const ToggleIcon = paused ? Play : Pause;
    return (
        <div className="campus" role="group" aria-label="아주대학교 캠퍼스 사진">
            <div
                className="campus-frame"
                onTouchStart={(event) => { start.current = event.touches[0]; }}
                onTouchCancel={() => { start.current = null; }}
                onTouchEnd={swipe}
            >
                {PHOTOS.map(([name, alt], index) => (
                    <img
                        key={name}
                        src={`/images/banner/web/${name}.jpg`}
                        alt={alt}
                        aria-hidden={index !== slide}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        className={index === slide ? 'is-active' : ''}
                    />
                ))}
            </div>
            <img className="campus-logo" src={AHOPE_LOGO} alt="아홉 로고" />
            <div className="campus-controls">
                <span className="campus-count" aria-live={paused ? 'polite' : 'off'}>
                    <strong>{String(slide + 1).padStart(2, '0')}</strong>
                    <span aria-hidden="true">/</span> {String(PHOTOS.length).padStart(2, '0')}
                </span>
                <button type="button" aria-label="이전 사진" onClick={() => step(-1)}>
                    <ChevronLeft size={19} />
                </button>
                <button type="button" aria-label={paused ? '자동 재생' : '자동 재생 일시 정지'}
                        onClick={() => setPaused((value) => !value)}>
                    <ToggleIcon size={15} fill="currentColor" />
                </button>
                <button type="button" aria-label="다음 사진" onClick={() => step(1)}>
                    <ChevronRight size={19} />
                </button>
            </div>
        </div>
    );
};

const Hero = () => (
    <section className="ahope-hero" aria-labelledby="ahope-title">
        <div className="ahope-inner ahope-cover">
            <div className="ahope-copy">
                <p>아주대학교 제46대 총학생회 <strong>아홉</strong></p>
                <h1 id="ahope-title" aria-label="A:HOPE">
                    <span aria-hidden="true">A</span>
                    <span className="ahope-colon" aria-hidden="true">:</span>
                    <span aria-hidden="true">HOPE</span>
                </h1>
                <p className="ahope-slogan">희망찬 아주를 향한 우리의 도약</p>
                <div className="ahope-actions">
                    <Link to="/news/notice">공지사항 보기 <ArrowRight size={18} /></Link>
                    <Link to="/welfare/rental"><Package size={18} /> 물품 대여하기</Link>
                </div>
            </div>
            <CampusPhotos />
        </div>
    </section>
);

const getDateLabel = (date) => {
    const time = new Date(date);
    if (!date || Number.isNaN(time.getTime())) return '';
    return time.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
};

const getNotices = (posts) => posts
    .filter((post) => pickNoticeId(post) !== null)
    .sort((a, b) => (Date.parse(b.npCreateTime) || 0) - (Date.parse(a.npCreateTime) || 0))
    .slice(0, 4)
    .map((post) => ({
        id: pickNoticeId(post),
        title: post.npTitle,
        content: post.npContent,
        image: post.imageUrls?.[0] || AHOPE_LOGO,
        date: getDateLabel(post.npCreateTime),
    }));

// 각 영역을 독립적으로 불러와 한 요청이 지연돼도 다른 영역은 먼저 표시한다.
const useHomeList = (path) => {
    const [items, setItems] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        setFailed(false);
        apiClient.get(path, { signal: controller.signal, timeout: 10000 })
            .then(({ data }) => {
                if (!Array.isArray(data?.data) || (path === '/api/notice' && data.code !== 1)) {
                    setFailed(true);
                    return;
                }
                setItems(data.data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setFailed(true);
            });
        return () => controller.abort();
    }, [path]);
    return { items, failed };
};

const Meter = ({ value, total }) => (
    <span className="ahope-meter" aria-hidden="true">
        <span style={{ width: `${total ? Math.min(100, 100 * value / total) : 0}%` }} />
    </span>
);

const LiveStatus = ({ latest, message }) => {
    const rentals = useHomeList('/api/rental/items');
    const { items: agendas } = useHomeList('/api/agora');
    const available = rentals.items?.filter((item) => item.currentQuantity > 0).length;
    const ongoing = agendas?.filter((item) => !item.approve)
        .sort((a, b) => (b.apUserLikeCount || 0) - (a.apUserLikeCount || 0));
    const top = ongoing?.[0];
    const likes = top?.apUserLikeCount;

    return (
        <section className="ahope-now" aria-labelledby="ahope-now-title">
            <div className="ahope-inner ahope-now-row">
                <h2 id="ahope-now-title"><Radio size={24} /> 지금 총학</h2>
                <Link to={latest ? `/notice/${latest.id}` : '/news/notice'}>
                    <span>최근 공지 <ArrowUpRight size={17} /></span>
                    <strong>{latest ? latest.title : message}</strong>
                    <small>{latest?.date || '공지사항 전체 보기'}</small>
                </Link>
                <Link to="/welfare/rental">
                    <span>대여 가능 물품 <ArrowUpRight size={17} /></span>
                    {rentals.items?.length ? (
                        <>
                            <strong><CountUp value={available} />종 / 전체 {rentals.items.length}종</strong>
                            <Meter value={available} total={rentals.items.length} />
                        </>
                    ) : (
                        <>
                            <strong>{rentals.items || rentals.failed ? '대여 물품 확인하기' : '불러오는 중'}</strong>
                            <small>물품 대여 페이지</small>
                        </>
                    )}
                </Link>
                {top ? (
                    <Link to={top.apostId != null ? `/communication/require/${top.apostId}` : '/communication/require'}>
                        <span>100인 안건 상정제 <ArrowUpRight size={17} /></span>
                        <strong>{top.apTitle}</strong>
                        <small>
                            {likes != null && `${likes} / ${AGENDA_GOAL}명 동의 · `}진행 중 {ongoing.length}건
                        </small>
                        {likes != null && <Meter value={likes} total={AGENDA_GOAL} />}
                    </Link>
                ) : (
                    <Link to="/communication/qna">
                        <span>Q&amp;A <ArrowUpRight size={17} /></span>
                        <strong>총학생회에 질문하기</strong>
                        <small>질문과 답변 보기</small>
                    </Link>
                )}
            </div>
        </section>
    );
};

const Notices = ({ notices, message }) => (
    <section className="ahope-inner ahope-section" aria-labelledby="ahope-notices">
        <div className="ahope-heading">
            <h2 id="ahope-notices">공지사항</h2>
            <Link to="/news/notice">전체 보기 <ArrowRight size={17} /></Link>
        </div>
        {notices.length ? (
            <div className="ahope-notice-grid">
                {notices.map(({ id, title, image, date, content }) => (
                    <Link className="ahope-post" key={id} to={`/notice/${id}`}>
                        <div className="ahope-thumbnail">
                            <img
                                src={image} alt="" loading="lazy"
                                onError={(event) => {
                                    const img = event.currentTarget;
                                    if (img.getAttribute('src') !== AHOPE_LOGO) img.src = AHOPE_LOGO;
                                }}
                            />
                        </div>
                        <span>{date}</span>
                        <h3>{title}</h3>
                        <p>{content}</p>
                    </Link>
                ))}
            </div>
        ) : <p className="ahope-empty" role="status">{message}</p>}
    </section>
);

const QuickLinks = () => (
    <section className="ahope-links" aria-labelledby="ahope-quick">
        <div className="ahope-inner ahope-section">
            <div className="ahope-heading">
                <h2 id="ahope-quick">바로가기</h2>
            </div>
            <div className="ahope-link-grid">
                {QUICK_LINKS.map(({ title, desc, path, icon: Icon }) => (
                    <Link key={path} to={path}>
                        <Icon className="ahope-link-icon" size={24} />
                        <span><strong>{title}</strong><small>{desc}</small></span>
                        <ArrowUpRight size={20} />
                    </Link>
                ))}
            </div>
        </div>
    </section>
);

const Main = () => {
    const { items, failed } = useHomeList('/api/notice');
    const notices = getNotices(items || []);
    const message = failed ? '공지를 불러오지 못했습니다.' :
        items ? '등록된 공지가 없습니다.' : '공지를 불러오는 중입니다.';

    return (
        <main className="ahope">
            <Hero />
            <LiveStatus latest={notices[0]} message={message} />
            <Notices notices={notices} message={message} />
            <QuickLinks />
        </main>
    );
};

export default Main;
