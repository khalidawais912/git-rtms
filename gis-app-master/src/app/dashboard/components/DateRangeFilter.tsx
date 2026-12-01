import { format } from "date-fns";
import { useState } from "react";
import { DateRange, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { RangeType } from "../types";
const DateRangeFilter = () => {
  const [state, setState] = useState<RangeType[]>([
    {
      startDate: undefined,
      endDate: undefined,
      key: "selection",
    },
  ]);

  const handleSelect = (ranges: RangeKeyDict) => {
    const { selection } = ranges;
    setState([
      {
        startDate: selection.startDate,
        endDate: selection.endDate,
        key: selection.key || "selection",
      },
    ]);
  };

  const clearDateSelection = () => {
    setState([
      {
        startDate: undefined,
        endDate: undefined,
        key: "selection",
      },
    ]);
  };

  return (
    <div>
      <DateRange
        ranges={state}
        onChange={handleSelect}
        moveRangeOnFirstSelection={false}
        maxDate={new Date()}
        dateDisplayFormat="dd/MM/yyyy"
      />
      <p>
        Selected Range:{" "}
        {state[0].startDate
          ? format(state[0].startDate, "EEE-d-MMM-yyyy")
          : "No start date"}{" "}
        to{" "}
        {state[0].endDate
          ? format(state[0].endDate, "EEE-d-MMM-yyyy")
          : "No end date"}
      </p>
      <button
        onClick={clearDateSelection}
        style={{
          padding: "10px 15px",
          background: "#ff5c5c",
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        Clear Dates
      </button>
    </div>
  );
};

export default DateRangeFilter;
