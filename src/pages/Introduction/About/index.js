import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './styles.css';

// 원본 소개 자료에서 로고와 기조 도형만 표시하고 설명은 글자로 제공한다.
const Emblem = ({ viewBox, className }) => (
    <svg className={className} viewBox={viewBox} aria-hidden="true" focusable="false">
        <image href="/images/logos/ahope-identity.jpg" width="1320" height="1880" />
    </svg>
);

const CouncilSlogan = () => (
    <section className="council-slogan" aria-labelledby="council-slogan-title">
        <div className="slogan-rule" aria-hidden="true"><span lang="en">SLOGAN</span></div>
        <h2 id="council-slogan-title">희망찬 아주를 향한 우리의 도약</h2>
        <div className="slogan-diagram">
            <Emblem className="slogan-mark" viewBox="142 958 277 216" />
            <div className="slogan-meaning slogan-hope">
                <div className="slogan-symbol">
                    <h3>희망</h3>
                    <Emblem className="slogan-sprout" viewBox="580 904 124 158" />
                </div>
                <p>피어나는 새싹의 형태로 <strong>희망</strong>이 자라나는 모습</p>
            </div>
            <div className="slogan-meaning slogan-leap">
                <div className="slogan-symbol">
                    <h3>도약</h3>
                    <Emblem className="slogan-petals" viewBox="945 1079 116 149" />
                </div>
                <p>위로 뻗어 나가는 형태로 더 나은 내일을 향한 <strong>도약</strong></p>
            </div>
        </div>
    </section>
);

const About = () => (
    <main className="context about-council">
        <h1 className="contextTitle">총학생회 소개</h1>
        <hr className="titleSeparator" />

        <div className="greeting-layout">
            <div className="greeting-identity">
                <Emblem className="greeting-logo" viewBox="438 300 437 287" />
                <div>
                    <p>제46대 총학생회</p>
                    <h2>아홉 <span lang="en">A:HOPE</span></h2>
                </div>
            </div>

            <article className="about-letter greeting-current" aria-label="제46대 총학생회 회장단 인사말">
                <p className="about-lead">안녕하십니까, 아주대학교 학우 여러분.</p>
                <p className="greeting-intro">
                    아주대학교 제46대 총학생회 〈A:HOPE〉의 총학생회장 정명훈, 부총학생회장 오윤석입니다.
                </p>
                <p>
                    먼저, 지난 선거에 관심을 가지고 소중한 한 표를 행사해 주신 모든 학우 여러분께 진심으로 감사드립니다. 여러분께서 보내주신 믿음과 기대를 잊지 않고, 더 나은 아주대학교를 만드는 것으로 보답하겠습니다.
                </p>
                <p>
                    &lt;A:HOPE&gt;은 아주대학교의 발전과 학우 여러분의 권익 증진을 위해 힘쓰겠습니다. 소통과 복지, 교육과 문화 전반에 걸쳐 학우 여러분께 더 많은 기회가 주어지고, 대학 생활에서 마주하는 어려움을 함께 나눌 수 있는 학생사회를 만들어가겠습니다.<br />
                    아울러 아주대학교 학생사회가 쌓아온 성과를 이어가며, 앞으로의 아주대학교를 위해 필요한 변화에도 앞장서겠습니다.
                </p>

                <CouncilSlogan />

                <p className="greeting-address">아주대학교 1만 학우 여러분!</p>
                <p>
                    다가올 2027년은 누군가에게는 아주대학교에서 첫 번째 봄이며, 누군가에게는 정든 교정을 떠나기 전 마지막 겨울입니다.<br />
                    아주에서 새로운 시작을 맞이하는 학우에게는 기대감이 현실이 되도록, 아주를 떠나는 학우에게는 지난날들의 추억 회상이 행복할 수 있도록 최선을 다하겠습니다.<br />
                    학우 여러분 한 분 한 분이 품은 희망이 아주의 내일이 될 수 있도록, 저희 &lt;A:HOPE&gt;이 함께하겠습니다.<br />
                    감사합니다.
                </p>
            </article>
        </div>

        <nav className="greeting-links" aria-label="총학생회 관련 메뉴">
            <Link to="/introduction/history">역대 총학생회 <ArrowRight aria-hidden="true" size={17} /></Link>
            <Link to="/linkHub">링크허브 <ArrowRight aria-hidden="true" size={17} /></Link>
        </nav>
    </main>
);

export default About;
