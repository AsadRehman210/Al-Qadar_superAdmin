import { useState, useCallback } from "react";
import { debounce } from "global/helper";
import Input from "components/Input";
import { AiOutlineSearch } from "react-icons/ai";

const SearchInput = ({
  onSearch,
  debounceTime = 500,
  placeholder = "Search",
  initialValue = "",
  className = "",
  inputClass,
}) => {
  const [inputValue, setInputValue] = useState(initialValue);

  const debouncedSearch = useCallback(
    debounce((value) => {
      if (onSearch) onSearch(value);
    }, debounceTime),
    [onSearch, debounceTime],
  );

  const handleChange = (value) => {
    const formatted = value.trimStart().replace(/\s\s+/g, " ");
    setInputValue(formatted);
    debouncedSearch(formatted);
  };

  return (
    <div className={`relative ${className}`}>
      <Input
        value={inputValue}
        onChange={handleChange}
        placeholder={placeholder}
        icon={AiOutlineSearch}
        iconClass="w-5 h-5 text-gray-400"
        className={inputClass}
      />
    </div>
  );
};

export default SearchInput;
