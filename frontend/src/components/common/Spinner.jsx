const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };

const Spinner = ({ size = 'md' }) => (
  <div className={`${sizes[size]} animate-spin rounded-full border-2 border-slate-700 border-t-brand-500`} />
);

export default Spinner;
