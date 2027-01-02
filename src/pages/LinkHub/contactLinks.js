import { CONTACT_FORM_URL } from '../../constants/contactForm';

const oldTitle = "아주대학교 제45대 총학생회 'AU:SUM' 통합 소통 창구📮";
const currentTitle = '아주대학교 제46대 총학생회 아홉 A:HOPE 통합 소통 창구📮';
const editLink = /^(?:https?:\/\/)?docs\.google\.com\/forms\/d\/[\w-]+\/edit(?:[?#].*)?$/i;

// 관리자에게서 새 응답 주소가 오면 그 항목의 순서와 표시 설정을 따른다.
export function contactLinks(links) {
    const active = links.filter(item => item.active !== false);
    const current = active.find(item => item.link?.trim().split(/[?#]/)[0] === CONTACT_FORM_URL);
    let replaced = false;

    return active.flatMap(item => {
        if (item.title?.trim() !== oldTitle || !editLink.test(item.link?.trim())) return [item];
        if (current || replaced) return [];
        replaced = true;
        return [{ ...item, title: currentTitle, link: CONTACT_FORM_URL }];
    });
}
