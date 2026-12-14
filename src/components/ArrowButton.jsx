import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function ArrowButton({
  to,
  href,
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  onClick,
  disabled = false,
}) {
  const base =
    'group inline-flex min-h-[48px] max-w-full items-center justify-center gap-2 px-4 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] sm:gap-3 sm:px-6 sm:text-xs sm:font-medium sm:tracking-[0.16em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-3';

  const variants = {
    primary: 'bg-[#080808] text-[#FFFFFF] hover:bg-[#222222] border border-[#080808]',
    secondary:
      'bg-transparent text-[#080808] border border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]',
    light: 'bg-[#FFFFFF] text-[#080808] border border-[#FFFFFF] hover:bg-[#F5F4F0]',
    'light-outline':
      'bg-transparent text-[#FFFFFF] border border-[#FFFFFF]/40 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#080808]',
  };

  const content = (
    <>
      <span>{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
      />
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${base} ${variants[variant]} ${className}`}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={`${base} ${variants[variant]} ${className}`}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${disabled ? 'cursor-not-allowed opacity-60' : ''} ${className}`}
    >
      {content}
    </button>
  );
}
