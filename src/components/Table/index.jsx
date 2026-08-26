const Table = ({ children, className = "" }) => (
  <div className={`overflow-x-auto rounded-md border border-slate-200 dark:border-white/20 ${className}`}>
    {children}
  </div>
);

export default Table;
