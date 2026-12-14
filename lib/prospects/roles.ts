// Roles that point to an automation budget, or to repetitive work an agent could take on with human review,
// including front-office roles at clinics, law and accounting firms, logistics and property businesses.
const AUTOMATION_ROLE_RE =
  /\b(ai automation|(?<!(?:test|qa|quality|sdet|devops|infrastructure|network|build|release)\s)automation (?:engineer|specialist|developer|lead|manager|consultant)|workflow automation|business automation|zapier|n8n|make\.com|revops|revenue operations|gtm engineer|go-to-market engineer|business systems (?:analyst|engineer|manager))\b/i;
const OPS_ROLE_RE =
  /\b(operations (?:coordinator|associate|specialist|analyst|assistant)|ops (?:associate|specialist|coordinator|analyst)|customer (?:support|service|success|experience) (?:specialist|representative|rep|agent|associate|manager|lead)|support (?:specialist|agent|representative|associate)|data entry|sales development|business development rep(?:resentative)?|sdr|bdr|implementation (?:specialist|manager|consultant)|onboarding (?:specialist|manager)|recruiting coordinator|recruiter|billing (?:specialist|coordinator)|claims (?:specialist|processor|adjuster)|account coordinator|order (?:management|fulfil?lment) (?:specialist|coordinator)|executive assistant|virtual assistant|bookkeeper|accounts (?:payable|receivable)|receptionist|front desk|patient (?:access |services |intake |care )?(?:coordinator|representative|specialist)|intake (?:coordinator|specialist)|scheduler|scheduling (?:coordinator|specialist)|medical (?:biller|billing (?:specialist|coordinator)|coder|records (?:clerk|specialist)|receptionist|secretary|office (?:assistant|manager))|insurance verification (?:specialist|coordinator)|prior authori[sz]ation (?:specialist|coordinator)|referral (?:coordinator|specialist)|care coordinator|credentialing (?:specialist|coordinator)|dispatcher|paralegal|legal (?:assistant|secretary)|property manager|leasing (?:agent|consultant|specialist)|office (?:manager|administrator|coordinator)|admin(?:istrative)? assistant|client services? (?:specialist|representative|coordinator|associate))s?\b/gi;

export const isAutomationRole = (title: string) => AUTOMATION_ROLE_RE.test(title);

const ROLE_ALIASES: Record<string, string> = {
  sdr: 'sales development',
  bdr: 'business development rep',
  'business development representative': 'business development rep',
  'admin assistant': 'administrative assistant',
};

export function opsRoles(text: string) {
  return [...new Set([...text.matchAll(OPS_ROLE_RE)].map((m) => {
    const role = m[1].toLowerCase();
    return ROLE_ALIASES[role] ?? role;
  }))];
}
