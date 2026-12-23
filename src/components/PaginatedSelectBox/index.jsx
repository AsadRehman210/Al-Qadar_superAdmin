import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Search, X } from "lucide-react";
import { t as i18nT } from "i18next";

const SEARCH_DEBOUNCE_MS = 350;
const MENU_HEIGHT = 280;

const PaginatedSelectBox = ({
  loadOptions,
  value,
  selectedOption,
  onOptionChange,
  disabled,
  placeholder = "Select an option",
  pageSize = 20,
  label,
  required,
  labelClass,
}) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState("bottom");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const requestSeq = useRef(0);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const seq = ++requestSeq.current;
    setLoading(true);
    loadOptions({ page: 1, size: pageSize, search: debouncedSearch })
      .then((res) => {
        if (cancelled || seq !== requestSeq.current) return;
        // Dedupe by value: duplicate values = duplicate React keys = stale rows.
        const seen = new Set();
        setOptions((res?.options || []).filter((o) => !seen.has(String(o.value)) && seen.add(String(o.value))));
        setHasNextPage(Boolean(res?.hasNextPage));
        setPage(1);
      })
      .finally(() => {
        if (!cancelled && seq === requestSeq.current) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, debouncedSearch]);

  useEffect(() => {
    if (!open || !triggerRef.current) return undefined;

    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setPosition(
        spaceBelow < MENU_HEIGHT && spaceAbove > spaceBelow ? "top" : "bottom",
      );
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick, true);
    return () => document.removeEventListener("mousedown", handleClick, true);
  }, [open]);

  const loadMore = async () => {
    if (loadingMore || !hasNextPage) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const res = await loadOptions({ page: nextPage, size: pageSize, search: debouncedSearch });
      const seen = new Set(options.map((o) => String(o.value)));
      const merged = [...options, ...(res?.options || []).filter((o) => !seen.has(String(o.value)))];
      setOptions(merged);
      setHasNextPage(Boolean(res?.hasNextPage));
      setPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 40) loadMore();
  };

  const handleSelect = (opt) => {
    onOptionChange?.(opt);
    setOpen(false);
    setSearch("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onOptionChange?.(null);
  };

  return (
    <div ref={rootRef} className={`relative ${open ? "z-[99999]" : ""}`}>
      {label ? (
        <label className={`text-sm text-linkText font-medium mb-1 block ${labelClass || ""}`}>
          {label}
          {required ? <span className="text-[#EC1212]"> *</span> : null}
        </label>
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`relative z-[1] h-10 w-full flex items-center justify-between gap-2 rounded-md border border-[#E0E5F2] dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm text-left transition ${
          disabled ? "opacity-60 cursor-not-allowed" : "hover:border-primary cursor-pointer"
        }`}
      >
        <span className={` ${selectedOption ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0 text-slate-400">
          {selectedOption && !disabled && (
            <X size={14} onClick={handleClear} className="hover:text-slate-600 dark:hover:text-white/80" />
          )}
          <ChevronDown size={16} className={open ? "rotate-180 transition-transform" : "transition-transform"} />
        </span>
      </button>

      {open && (
        <div
          className="absolute z-[99999] w-full rounded-md border border-[#E0E5F2] dark:border-white/20 bg-white dark:bg-slate-800 shadow-lg overflow-hidden"
          style={{
            top: position === "bottom" ? "100%" : "auto",
            bottom: position === "top" ? "100%" : "auto",
            marginTop: position === "bottom" ? 4 : 0,
            marginBottom: position === "top" ? 4 : 0,
          }}
        >
          <div className="flex items-center gap-2 border-b border-[#E0E5F2] dark:border-white/10 px-3 py-2">
            <Search size={14} className="text-slate-400 shrink-0" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>
          <div ref={listRef} onScroll={handleScroll} className="max-h-[220px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-400">
                <Loader2 size={16} className="animate-spin" /> Loading...
              </div>
            ) : options.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">{i18nT("ui_no_results_found")}</p>
            ) : (
              <>
                {options.map((opt) => (
                  <button
                    type="button"
                    key={String(opt.value)}
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left px-3 py-2 text-sm  transition-colors ${
                      String(value) === String(opt.value)
                        ? "bg-teal-500/10 text-teal-700 dark:text-teal-300 font-medium"
                        : "text-slate-700 dark:text-white/90 hover:bg-slate-50 dark:hover:bg-white/10"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                {loadingMore && (
                  <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-400">
                    <Loader2 size={14} className="animate-spin" /> {i18nT("ui_loading_more")}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PaginatedSelectBox;
