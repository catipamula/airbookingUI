import React from "react";
import "../styles/seatSelection.css";

export function getSeatPosition(col, colsLeft, colsRight) {
  const allCols = [...colsLeft, ...colsRight];
  const idx = allCols.indexOf(col);
  if (idx === 0 || idx === allCols.length - 1) return "Window";
  if (idx === colsLeft.length - 1 || idx === colsLeft.length) return "Aisle";
  return "Middle";
}

export default function AircraftCabinMap({
  seatConfig,
  occupiedSeats,
  selectedSeats,
  onToggleSeat,
  aircraftType,
}) {
  const colsLeft = seatConfig?.columns_left || ["A", "B", "C"];
  const colsRight = seatConfig?.columns_right || ["D", "E", "F"];
  const totalRows = Number(seatConfig?.total_rows || 18);
  const businessRows = new Set(seatConfig?.business_rows || [1, 2, 3]);
  const exitRows = new Set(seatConfig?.exit_rows || [10, 11]);
  const occupiedSet = new Set((occupiedSeats || []).map((s) => String(s).toUpperCase()));
  const selectedSet = new Set((selectedSeats || []).map((s) => String(s).toUpperCase()));

  const renderSeatButton = (row, col) => {
    const code = `${row}${col}`;
    const isOccupied = occupiedSet.has(code);
    const isSelected = selectedSet.has(code);
    const isBusiness = businessRows.has(row);
    const isExit = exitRows.has(row);
    const position = getSeatPosition(col, colsLeft, colsRight);

    const classes = [
      "cabin-seat",
      isOccupied ? "occupied" : "available",
      isSelected ? "selected" : "",
      isBusiness ? "business" : "",
      isExit ? "exit-legroom" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        key={code}
        type="button"
        disabled={isOccupied}
        className={classes}
        onClick={() => onToggleSeat(code, { row, col, isBusiness, isExit, position })}
        title={`Seat ${code} • ${isBusiness ? "Business" : "Economy"} • ${position}${isExit ? " • Extra Legroom" : ""}${isOccupied ? " (Occupied)" : ""}`}
        aria-label={`Seat ${code}, ${position}, ${isOccupied ? "Occupied" : isSelected ? "Selected" : "Available"}`}
      >
        <span className="seat-headrest" />
        <span className="seat-code">{code}</span>
        {isExit && !isOccupied && <span className="seat-extra-dot" title="Extra Legroom">+</span>}
      </button>
    );
  };

  const rows = Array.from({ length: totalRows }, (_, i) => i + 1);

  return (
    <div className="aircraft-fuselage">
      {/* Nosecone & Cockpit */}
      <div className="aircraft-nose">
        <div className="cockpit-windshield" aria-hidden="true">
          <span className="cockpit-pane" />
          <span className="cockpit-pane" />
        </div>
        <span className="cockpit-label">FLIGHT DECK • {aircraftType || "BOEING 737-800"}</span>
      </div>

      {/* Cabin Header */}
      <div className="cabin-column-headers">
        <div className="col-group">
          {colsLeft.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
        <span className="aisle-label">AISLE</span>
        <div className="col-group">
          {colsRight.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
      </div>

      {/* Cabin Rows */}
      <div className="cabin-rows-container">
        {rows.map((row) => {
          const isBusinessStart = row === 1 && businessRows.size > 0;
          const isEconomyStart = row === Math.max(...businessRows, 0) + 1;
          const isExit = exitRows.has(row);

          return (
            <React.Fragment key={row}>
              {isBusinessStart && (
                <div className="cabin-divider business-divider">
                  <span>✦ BUSINESS CLASS CABIN</span>
                </div>
              )}
              {isEconomyStart && (
                <div className="cabin-divider economy-divider">
                  <span>ECONOMY CLASS CABIN</span>
                </div>
              )}
              {isExit && (
                <div className="exit-row-banner">
                  <span>◀ EXIT</span>
                  <span>EXTRA LEGROOM ROW {row}</span>
                  <span>EXIT ▶</span>
                </div>
              )}

              <div className={`cabin-row ${businessRows.has(row) ? "business-row" : ""}`}>
                <span className="window-marker left" title="Window side" />
                <div className="seat-cluster">
                  {colsLeft.map((col) => renderSeatButton(row, col))}
                </div>
                <div className="row-number tabular-nums">{row}</div>
                <div className="seat-cluster">
                  {colsRight.map((col) => renderSeatButton(row, col))}
                </div>
                <span className="window-marker right" title="Window side" />
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Rear Galley */}
      <div className="aircraft-tail">
        <span>REAR GALLEY &amp; LAVATORIES</span>
      </div>
    </div>
  );
}
