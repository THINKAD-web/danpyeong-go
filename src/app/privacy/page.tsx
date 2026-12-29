import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "개인정보처리방침 — 단평GO",
  description:
    "단평GO의 개인정보 수집·이용·보관·파기 및 정보주체의 권리에 관한 처리방침입니다.",
  ...pageMeta("/privacy"),
};

export default function PrivacyPolicyPage() {
  return (
    <>
    <main className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-16">
      {/* 헤더 */}
      <header className="card p-6">
        <h1 className="font-display text-4xl font-bold">개인정보처리방침</h1>
        <p className="mt-3 inline-block rounded-full border-2 border-ink bg-sun/30 px-3 py-1 text-sm font-bold">
          시행일 · 2026년 12월 30일
        </p>
        <p className="mt-4 text-ink/70">
          단평GO(이하 &ldquo;서비스&rdquo;)를 운영하는 주식회사 싱커드(이하 &ldquo;회사&rdquo;)는
          「개인정보 보호법」 등 관련 법령을 준수하며, 이용자의 개인정보를 보호하기 위해
          다음과 같이 개인정보처리방침을 수립·공개합니다.
        </p>
      </header>

      <div className="mt-10 space-y-10">
        {/* 1 */}
        <Section n="1" title="수집하는 개인정보의 항목 및 수집 방법">
          <h3 className="font-bold">가. 교사 회원</h3>
          <Table
            head={["구분", "항목", "수집 방법"]}
            rows={[
              ["필수", "이메일 주소, 이름(또는 닉네임), 인증 식별자", "회원가입 시 (Clerk 인증 서비스 경유)"],
              [
                "간편 로그인 이용 시",
                "구글·네이버·카카오가 제공하는 이메일 주소, 이름(또는 닉네임), 프로필 사진, 이용자 식별자",
                "이용자가 해당 서비스에서 정보 제공에 동의한 때",
              ],
              [
                "자동 수집",
                "서비스 이용 기록(평가 생성·배포 이력, AI 문항 생성 횟수), 접속 로그",
                "서비스 이용 과정에서 자동 생성",
              ],
            ]}
          />

          <h3 className="mt-6 font-bold">나. 학생 응시자</h3>
          <Table
            head={["구분", "항목", "수집 방법"]}
            rows={[
              [
                "필수",
                "이름(또는 닉네임) 또는 출석번호 중 하나, 응시 답안 및 채점 결과",
                "교사가 배포한 응시 코드로 평가 참여 시 입력",
              ],
            ]}
          />
          <List
            items={[
              "학생은 별도의 회원가입 없이 응시 코드와 이름만으로 참여하며, 이메일·연락처 등 추가 정보는 수집하지 않습니다.",
              "학생은 실명 대신 번호 또는 닉네임을 입력하여 참여할 수 있습니다.",
              <>
                교사가 평가를 <b>&lsquo;출석번호만&rsquo; 모드</b>로 설정하면 학생의 이름은
                수집하지 않고 출석번호(1~99)만 입력받습니다.
              </>,
              "학생의 생년월일·연락처·학교명·기기 식별자·위치정보는 수집하지 않습니다.",
            ]}
          />

          <h3 className="mt-6 font-bold">다. 이벤트에 응모한 보호자</h3>
          <Table
            head={["구분", "항목", "수집 방법"]}
            rows={[["필수", "보호자 휴대전화 번호", "보호자가 이벤트 응모 화면에서 동의하고 직접 입력"]]}
          />
          <List
            items={[
              "이벤트에는 만 14세 이상인 보호자만 응모할 수 있으며, 어린이의 이름·학교·연락처는 수집하지 않습니다.",
              "어린이가 방탈출 게임에서 받는 응모 코드에는 개인정보가 들어 있지 않습니다.",
            ]}
          />

          <h3 className="mt-6 font-bold">라. 한눈에 보는 수집 항목 요약</h3>
          <Table
            head={["대상", "수집 항목", "목적", "보유 기간"]}
            rows={[
              ["교사", "이메일, 이름(닉네임)", "회원 식별·서비스 제공", "회원 탈퇴 시까지"],
              [
                "학생",
                "이름 또는 출석번호, 응답·채점 결과",
                "응시·자동 채점·교사용 리포트",
                "학기 단위 (학기 종료 후 이름 익명화)",
              ],
              ["이벤트 응모 보호자", "휴대전화 번호", "중복 응모 확인·당첨 안내·경품 발송", "응모 화면에 적힌 삭제일까지 (마감 후 최대 90일)"],
            ]}
          />
        </Section>

        {/* 2 */}
        <Section n="2" title="개인정보의 수집 및 이용 목적">
          <OrderedList
            items={[
              "교사 회원: 회원 식별 및 인증, 평가 생성·관리 기능 제공, AI 문항 생성 이용량 관리, 서비스 관련 안내",
              "학생 응시자: 평가 응시 및 자동 채점, 교사에게 채점 결과·학습 분석 리포트 제공",
              "이벤트 응모 보호자: 중복 응모 확인, 당첨 안내, 경품 발송 (광고 문자는 보내지 않음)",
              "서비스 운영: 부정 이용 방지, 서비스 개선을 위한 통계 분석(개인 식별 불가능한 형태)",
            ]}
          />
        </Section>

        {/* 3 */}
        <Section n="3" title="개인정보의 보유 및 이용 기간">
          <OrderedList
            items={[
              <>
                <b>교사 회원 정보</b>: 회원 탈퇴 시까지 보유하며, 탈퇴 시 지체 없이 파기합니다.
                단, 관련 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.
              </>,
              <>
                <b>학생 응시 기록(이름)</b>: <b>학기 단위로 보유</b>하며, 매년{" "}
                <b>2월 말일 및 8월 말일</b>에 직전 학기에 마감된 평가의 학생 이름을 일괄
                익명화(비식별 처리)합니다. 익명화 이후에는 개인을 식별할 수 없는 통계
                데이터만 유지됩니다.
              </>,
              <>
                <b>이벤트 응모 정보</b>: 응모 화면에 적힌 삭제일(<b>응모 마감 후 최대 90일</b>)이 지나면
                자동으로 삭제하며, 추첨 전에는 응모자가 응모 확인 화면에서 직접 취소·삭제할 수 있습니다.
              </>,
              "교사가 평가 또는 응시 기록을 직접 삭제하는 경우 해당 데이터는 지체 없이 파기됩니다.",
              <>
                <b>교사 계정 삭제 시</b>: 해당 교사가 만든 평가·문항과 그 평가에 응시한{" "}
                <b>학생의 이름·답안·채점 결과를 즉시 함께 삭제</b>합니다.
              </>,
            ]}
          />
        </Section>

        {/* 4 */}
        <Section n="4" title="개인정보의 제3자 제공">
          <p className="text-ink/80">
            회사는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만, 이용자가
            사전에 동의한 경우 또는 법령의 규정에 의한 경우는 예외로 합니다.
          </p>
          <h3 className="mt-6 font-bold">AI 문항 생성 시 외부 AI(Anthropic Claude)로 전송되는 정보</h3>
          <Table
            head={["전송됨", "전송되지 않음"]}
            rows={[
              [
                "학년, 단원명, 교육과정 성취기준, 단원별 출제 조건, 교사가 고른 난이도·문항 수·문항 유형",
                "교사 이메일·이름, 학생 이름·출석번호, 학생 답안·점수 등 모든 개인정보",
              ],
            ]}
          />
          <List
            items={[
              "학생 답안의 채점은 AI를 거치지 않고 단평GO 서버에서 정해진 정답과 비교하여 처리합니다.",
              "가입 전 미리보기(/demo)는 미리 만들어 둔 샘플 문항을 보여주며 외부 AI를 호출하지 않습니다.",
            ]}
          />
        </Section>

        {/* 5 */}
        <Section n="5" title="개인정보 처리의 위탁 및 국외 이전">
          <p className="text-ink/80">
            서비스 운영을 위해 다음과 같이 개인정보 처리를 국외 사업자에게 위탁하고 있습니다.
          </p>
          <Table
            head={["수탁자", "소재지", "위탁 업무", "이전되는 항목"]}
            rows={[
              ["Vercel Inc.", "미국", "웹 서비스 호스팅", "서비스 이용 과정의 접속 정보"],
              ["Neon Inc.", "미국", "데이터베이스 운영", "제1조의 수집 항목 일체"],
              ["Clerk Inc.", "미국", "교사 회원 인증", "교사 이메일, 이름, 인증 식별자"],
              [
                "Anthropic PBC",
                "미국",
                "AI 문항 생성",
                "교육과정·단원 정보 (※ 교사·학생의 개인정보는 전송되지 않음)",
              ],
            ]}
          />
          <List
            items={[
              "이전 방법: 서비스 이용 시점에 네트워크를 통한 전송",
              "이용자는 개인정보의 국외 이전을 원하지 않는 경우 서비스 이용을 중단하고 탈퇴할 수 있습니다.",
            ]}
          />
        </Section>

        {/* 6 */}
        <Section n="6" title="만 14세 미만 아동의 개인정보">
          <OrderedList
            items={[
              <>
                학생 응시자는 대부분 만 14세 미만의 아동입니다. 서비스는 아동의 개인정보
                수집을 최소화하기 위해 <b>이름(또는 번호·닉네임)과 응시 기록 외 어떠한
                정보도 수집하지 않습니다.</b>
              </>,
              "학생의 평가 참여는 소속 학급의 교사가 교육 목적으로 안내·관리하며, 회사는 교사에게 학생 및 법정대리인에 대한 사전 안내를 권고합니다.",
              "법정대리인은 아동의 개인정보에 대한 열람·삭제를 요구할 수 있으며, 아래 제8조의 연락처로 요청 시 지체 없이 조치합니다.",
            ]}
          />
        </Section>

        {/* 7 */}
        <Section n="7" title="개인정보의 파기 절차 및 방법">
          <OrderedList
            items={[
              "파기 사유가 발생한 개인정보는 지체 없이 파기합니다.",
              "교사 계정이 삭제되면 인증 서비스(Clerk)의 삭제 알림을 받는 즉시 교사 정보, 교사가 만든 평가·문항, 해당 평가의 학생 응시 기록(이름·답안·채점 결과)을 하나의 처리 단위로 일괄 삭제합니다.",
              "학기 익명화는 매년 2월 말일·8월 말일에 자동 실행되며, 직전 학기에 마감된 평가의 학생 이름(또는 출석번호)을 무작위 식별값(예: 학생_ab12cd)으로 대체합니다.",
              "전자적 파일 형태의 정보는 복구할 수 없는 방법으로 영구 삭제하며, 학생 이름의 익명화는 원본을 식별 불가능한 값으로 대체하는 방식으로 수행합니다.",
            ]}
          />
        </Section>

        {/* 8 */}
        <Section n="8" title="정보주체의 권리와 행사 방법">
          <OrderedList
            items={[
              "이용자(학생의 경우 법정대리인 포함)는 언제든지 자신의 개인정보에 대한 열람·정정·삭제·처리정지를 요구할 수 있습니다.",
              <>
                권리 행사는 아래 연락처를 통해 요청할 수 있으며, 회사는 지체 없이
                조치합니다.
                <br />
                이메일:{" "}
                <a className="font-bold text-brand underline" href="mailto:mannote@tkad.co.kr">
                  mannote@tkad.co.kr
                </a>
              </>,
              <>
                교사 회원은 서비스 내에서 본인이 생성한 평가 및 응시 기록을 직접 삭제할 수 있으며,{" "}
                <Link href="/teacher/settings" className="font-bold text-brand underline">
                  계정 설정
                </Link>
                에서 회원 탈퇴(계정 삭제)를 할 수 있습니다. 삭제 방법은{" "}
                <Link href="/account-deletion" className="font-bold text-brand underline">
                  계정 삭제 안내
                </Link>
                페이지에서 확인할 수 있습니다.
              </>,
            ]}
          />
        </Section>

        {/* 9 */}
        <Section n="9" title="개인정보의 안전성 확보 조치">
          <OrderedList
            items={[
              "개인정보는 암호화된 통신 구간(HTTPS)을 통해 전송됩니다.",
              "학생 응시 데이터의 정답·채점 정보는 서버에서만 처리되며, 접근 권한은 해당 평가를 생성한 교사로 제한됩니다.",
              "AI 문항 생성 시 학생 개인정보는 AI 모델에 전송되지 않습니다.",
              "데이터베이스 접근은 인증된 서비스 계정으로 제한됩니다.",
            ]}
          />
        </Section>

        {/* 10 */}
        <Section n="10" title="개인정보 보호책임자">
          <Table
            head={["구분", "내용"]}
            rows={[
              ["성명", "이재한"],
              ["직책", "대표"],
              ["소속", "주식회사 싱커드 (THINKAD)"],
              ["연락처", "02-515-2772 · mannote@tkad.co.kr"],
            ]}
          />
          <p className="mt-4 text-ink/80">
            개인정보 침해에 대한 신고·상담은 개인정보침해신고센터(privacy.kisa.or.kr, 국번
            없이 118), 개인정보분쟁조정위원회(www.kopico.go.kr, 1833-6972)에 문의할 수
            있습니다.
          </p>
        </Section>

        {/* 11 */}
        <Section n="11" title="개인정보처리방침의 변경">
          <p className="text-ink/80">
            본 방침의 내용이 변경되는 경우 시행 7일 전부터 서비스 내 공지사항을 통해
            고지합니다.
          </p>
          <List
            items={[
              "공고일: 2026년 12월 23일",
              "시행일: 2026년 12월 30일",
              "추가 공고일: 2026년 12월 26일 (이벤트에 응모한 보호자의 휴대전화 번호 항목 추가, 2027년 1월 4일부터 적용)",
              "이전 방침: 2026년 10월 2일 시행 (변경 사항: 서비스 운영 주체를 개인 운영자에서 주식회사 싱커드로 변경, 개인정보 보호책임자 소속·연락처 추가)",
              "그 전 방침: 2026년 8월 1일 시행 (변경 사항: 출석번호만 모드 추가, 수집 항목 요약표, AI 전송 정보 명시, 계정 삭제 시 파기 절차 구체화)",
            ]}
          />
        </Section>
      </div>

      <footer className="mt-16 border-t-2 border-ink/10 pt-6 text-center text-sm text-ink/40">
        <Link href="/" className="font-bold text-brand">
          ← 단평GO 홈으로 돌아가기
        </Link>
      </footer>
    </main>
    <SiteFooter />
    </>
  );
}

function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-2xl font-bold">
        <span className="text-brand">{n}.</span> {title}
      </h2>
      <div className="mt-4 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th
                key={i}
                className="border-2 border-ink bg-ink/5 px-3 py-2 text-left font-bold"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci} className="border-2 border-ink px-3 py-2 align-top text-ink/80">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink/80">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}

function OrderedList({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="list-decimal space-y-1.5 pl-5 text-ink/80">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ol>
  );
}
