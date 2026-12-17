import { useState } from "react";

interface IPaginationProps {
  totalCount: number;
  itemsPerPage: number;
  pagesPerGroup?: number;
  onPageChange: (page: number) => void;
  initialPage?: number; // 시작 페이지 번호(외부에서 페이지를 복원할 때 사용, 기본값: 1)
}

export default function Pagination({
  totalCount, // 총 데이터 수
  itemsPerPage, // 페이지 당 데이터 수
  pagesPerGroup = 5, // 페이지 그룹
  onPageChange, // 페이지 변경
  initialPage = 1,
}: IPaginationProps) {

  const pageCount = Math.ceil(totalCount / itemsPerPage); // 페이지 수
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [groupStart, setGroupStart] = useState(
    Math.floor((initialPage - 1) / pagesPerGroup) * pagesPerGroup + 1
  );

  const pages = Array.from(
    { length: pagesPerGroup },
    (_, i) => i + groupStart
  ).filter((page) => page <= pageCount);

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
    onPageChange(page);
  };

  const handlePrev = () => {
    if (currentPage <= 1) return;
    const newPage = currentPage - 1;
    if (newPage < groupStart) setGroupStart(groupStart - pagesPerGroup);
    handlePageClick(newPage);
  };

  const handleNext = () => {
    if (currentPage >= pageCount) return;
    const newPage = currentPage + 1;
    if (newPage >= groupStart + pagesPerGroup) setGroupStart(groupStart + pagesPerGroup);
    handlePageClick(newPage);
  };

  return (
    <div className="mt-6 flex items-center justify-center gap-1.25 sm:mt-8">
      <button
        onClick={handlePrev}
        disabled={currentPage <= 1}
        className="flex size-7.5 cursor-pointer items-center justify-center rounded text-sm text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        ‹
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => handlePageClick(page)}
          className={`flex size-7.5 cursor-pointer items-center justify-center rounded text-sm font-medium transition-colors ${
            currentPage === page
              ? "bg-gray-800 text-white"
              : "text-gray-500 hover:bg-gray-100"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={handleNext}
        disabled={currentPage >= pageCount}
        className="flex size-7.5 cursor-pointer items-center justify-center rounded text-sm text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        ›
      </button>
    </div>
  );
}
