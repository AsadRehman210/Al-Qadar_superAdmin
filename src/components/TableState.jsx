import { FaSpinner } from "react-icons/fa";
import EmptyResult from "./EmptyResult";

// Empty state: every prop of EmptyResult can be passed as emptyTitle,
// emptyDescription, emptyIcon, emptyAction, filtered, onClearFilters.
const TableState = ({ loading, data, colSpan, children, emptyTitle, emptyDescription, emptyIcon, emptyAction, filtered, onClearFilters }) => {
  if (loading) {
    return (
      <tr>
        <td colSpan={colSpan} className="pt-4">
          <div className="flex justify-center items-center">
            <FaSpinner className="text-3xl m-auto animate-spin" />
          </div>
        </td>
      </tr>
    );
  }

  if (!data || data.length === 0) {
    return (
      <tr>
        <td colSpan={colSpan}>
          <EmptyResult
            title={emptyTitle}
            description={emptyDescription}
            icon={emptyIcon}
            action={emptyAction}
            filtered={filtered}
            onClearFilters={onClearFilters}
          />
        </td>
      </tr>
    );
  }

  return <>{children}</>;
};

export default TableState;
