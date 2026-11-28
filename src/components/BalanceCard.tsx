import type { Member } from '../types';
import { formatINR } from '../utils/money';

export default function BalanceCard({ member, balance }: { member: Member; balance: number }) {
  const text = balance > 0 ? `gets back ${formatINR(balance)}` : balance < 0 ? `owes ${formatINR(Math.abs(balance))}` : 'settled up';
  return <article className="balance-card"><div className="avatar" aria-hidden="true">{member.name.slice(0, 1)}</div><div><strong>{member.name}</strong><span className={balance === 0 ? 'balance neutral' : balance > 0 ? 'balance positive' : 'balance negative'}>{text}</span></div></article>;
}
