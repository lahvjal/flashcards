"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Department {
  name: string;
  color: string;
}

interface Employee {
  id: string;
  full_name: string;
  preferred_name: string | null;
  job_title: string;
  job_description: string | null;
  profile_photo_url: string | null;
  location: string | null;
  departments: Department | null;
}

/* ------------------------------------------------------------------ */
/*  Utilities                                                          */
/* ------------------------------------------------------------------ */

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function cleanDescription(html: string | null): string {
  if (!html) return "";
  return html
    .replace(/<a[^>]*>.*?<\/a>/gi, "")
    .replace(/<p>\s*<\/p>/g, "")
    .replace(/<p><br\s*\/?><\/p>/g, "")
    .trim();
}

function textOnColor(hex: string): string {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55
    ? "#1e293b"
    : "#ffffff";
}

function fisherYates(length: number): number[] {
  const a = Array.from({ length }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

const iconProps = {
  width: 20,
  height: 20,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

function ChevronLeft() {
  return (
    <svg {...iconProps} width={24} height={24}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}
function ChevronRight() {
  return (
    <svg {...iconProps} width={24} height={24}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}
function ShuffleIcon() {
  return (
    <svg {...iconProps}>
      <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
function StackIcon() {
  return (
    <svg {...iconProps}>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 2h12a2 2 0 012 2v12" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg {...iconProps}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg
      width={14}
      height={14}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared small components                                            */
/* ------------------------------------------------------------------ */

function Avatar({
  employee,
  size = "lg",
}: {
  employee: Employee;
  size?: "sm" | "lg";
}) {
  const px = size === "lg" ? 128 : 64;
  const outer =
    size === "lg"
      ? "w-32 h-32 text-3xl border-4"
      : "w-14 h-14 text-base border-2";

  if (employee.profile_photo_url) {
    return (
      <div
        className={`${outer} rounded-full overflow-hidden border-white shadow-md flex-shrink-0 relative bg-gray-100`}
      >
        <Image
          src={employee.profile_photo_url}
          alt={employee.full_name}
          width={px}
          height={px}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${outer} rounded-full overflow-hidden border-white shadow-md flex-shrink-0 bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold`}
    >
      {getInitials(employee.full_name)}
    </div>
  );
}

function DeptBadge({ dept }: { dept: Department | null }) {
  if (!dept) return null;
  const needsBorder =
    textOnColor(dept.color) === "#1e293b" &&
    (0.299 * parseInt(dept.color.replace("#", "").substring(0, 2), 16) +
      0.587 * parseInt(dept.color.replace("#", "").substring(2, 4), 16) +
      0.114 * parseInt(dept.color.replace("#", "").substring(4, 6), 16)) /
      255 >
      0.85;

  return (
    <span
      className="inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
      style={{
        backgroundColor: dept.color,
        color: textOnColor(dept.color),
        border: needsBorder ? "1px solid #d1d5db" : undefined,
      }}
    >
      {dept.name.trim()}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Full employee card                                                 */
/* ------------------------------------------------------------------ */

function EmployeeCard({ employee }: { employee: Employee }) {
  const cleaned = cleanDescription(employee.job_description);

  return (
    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
      <div
        className="h-1.5 rounded-t-2xl"
        style={{
          backgroundColor: employee.departments?.color || "#6366f1",
        }}
      />

      <div className="p-8 flex flex-col items-center text-center">
        <Avatar employee={employee} size="lg" />

        <h2 className="text-2xl font-bold text-gray-900 mt-4 leading-tight">
          {employee.full_name}
        </h2>

        {employee.preferred_name &&
          employee.preferred_name !== employee.full_name.split(" ")[0] && (
            <p className="text-gray-400 text-sm">
              Goes by &ldquo;{employee.preferred_name}&rdquo;
            </p>
          )}

        <p className="text-gray-500 text-sm font-medium mt-1">
          {employee.job_title}
        </p>

        <div className="mt-3">
          <DeptBadge dept={employee.departments} />
        </div>

        {employee.location && (
          <p className="text-gray-400 text-xs mt-2 flex items-center gap-1">
            <MapPinIcon />
            {employee.location}
          </p>
        )}
      </div>

      {cleaned && (
        <div className="px-8 pb-8 border-t border-gray-100">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mt-5 mb-3">
            About the Role
          </h3>
          <div
            className="job-description text-gray-600 text-sm leading-relaxed max-h-52 overflow-y-auto pr-1"
            dangerouslySetInnerHTML={{ __html: cleaned }}
          />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main FlashcardApp                                                  */
/* ------------------------------------------------------------------ */

export default function FlashcardApp({
  employees,
}: {
  employees: Employee[];
}) {
  const [viewMode, setViewMode] = useState<"card" | "grid">("card");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [order, setOrder] = useState<number[]>(() =>
    employees.map((_, i) => i)
  );
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [isShuffled, setIsShuffled] = useState(false);
  const [cardKey, setCardKey] = useState(0);

  const total = order.length;
  const currentEmployee = employees[order[currentIndex]];

  const goNext = useCallback(() => {
    setCurrentIndex((i) => (i + 1) % total);
    setCardKey((k) => k + 1);
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => (i - 1 + total) % total);
    setCardKey((k) => k + 1);
  }, [total]);

  const doShuffle = useCallback(() => {
    setOrder(fisherYates(employees.length));
    setCurrentIndex(0);
    setCardKey((k) => k + 1);
    setIsShuffled(true);
  }, [employees.length]);

  const resetOrder = useCallback(() => {
    setOrder(employees.map((_, i) => i));
    setCurrentIndex(0);
    setCardKey((k) => k + 1);
    setIsShuffled(false);
  }, [employees]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (selectedEmployee) {
        if (e.key === "Escape") setSelectedEmployee(null);
        return;
      }
      if (viewMode === "card") {
        if (e.key === "ArrowRight") goNext();
        if (e.key === "ArrowLeft") goPrev();
      }
      if (e.key === "Escape" && viewMode === "grid") {
        setViewMode("card");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, selectedEmployee, goNext, goPrev]);

  if (!employees.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-400 text-lg">No employees found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* ---- Header ---- */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200/60 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <img src="/aveyo-logo.svg" alt="Aveyo" className="h-6" />

          <div className="flex items-center gap-2">
            {/* Shuffle / Reset */}
            {isShuffled ? (
              <button
                onClick={resetOrder}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition cursor-pointer"
              >
                <svg
                  {...iconProps}
                  width={16}
                  height={16}
                  className="rotate-180"
                >
                  <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                </svg>
                <span className="hidden sm:inline">Reset</span>
              </button>
            ) : (
              <button
                onClick={doShuffle}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition cursor-pointer"
              >
                <ShuffleIcon />
                <span className="hidden sm:inline">Shuffle</span>
              </button>
            )}

            {/* View toggle */}
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setViewMode("card")}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                  viewMode === "card"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <StackIcon />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <GridIcon />
                <span className="hidden sm:inline">Grid</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ---- Content ---- */}
      <main className="flex-1 flex flex-col">
        {viewMode === "card" ? (
          /* ---------- Card View ---------- */
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
            <div key={cardKey} className="card-enter w-full max-w-lg">
              <EmployeeCard employee={currentEmployee} />
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={goPrev}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-md hover:shadow-lg text-gray-500 hover:text-gray-900 transition cursor-pointer active:scale-95"
                aria-label="Previous employee"
              >
                <ChevronLeft />
              </button>

              <span className="text-sm text-gray-400 font-medium tabular-nums min-w-[72px] text-center select-none">
                {currentIndex + 1} of {total}
              </span>

              <button
                onClick={goNext}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-md hover:shadow-lg text-gray-500 hover:text-gray-900 transition cursor-pointer active:scale-95"
                aria-label="Next employee"
              >
                <ChevronRight />
              </button>
            </div>

            <p className="text-[11px] text-gray-300 mt-3 select-none">
              Arrow keys to navigate
            </p>
          </div>
        ) : (
          /* ---------- Grid View ---------- */
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6">
            <p className="text-sm text-gray-400 mb-4 select-none">
              {total} team members
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {order.map((idx) => {
                const emp = employees[idx];
                return (
                  <button
                    key={emp.id}
                    onClick={() => setSelectedEmployee(emp)}
                    className="bg-white rounded-xl shadow-sm hover:shadow-md p-4 flex flex-col items-center text-center transition-all duration-150 hover:scale-[1.03] cursor-pointer group"
                  >
                    <Avatar employee={emp} size="sm" />
                    <p className="text-sm font-semibold text-gray-900 mt-2.5 leading-tight group-hover:text-indigo-600 transition-colors">
                      {emp.preferred_name || emp.full_name}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-tight line-clamp-2">
                      {emp.job_title}
                    </p>
                    <div className="mt-2">
                      <DeptBadge dept={emp.departments} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ---- Modal ---- */}
      {selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEmployee(null);
          }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm backdrop-enter" />

          <div className="relative z-10 modal-enter w-full max-w-lg">
            <button
              onClick={() => setSelectedEmployee(null)}
              className="absolute -top-3 -right-3 z-20 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-lg text-gray-400 hover:text-gray-900 transition cursor-pointer"
              aria-label="Close"
            >
              <CloseIcon />
            </button>
            <EmployeeCard employee={selectedEmployee} />
          </div>
        </div>
      )}
    </div>
  );
}
