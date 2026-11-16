import { BookOpen } from "lucide-react";

function BrandLogo() {
  return (
    <div className="d-flex align-items-center gap-2 text-white">
      <BookOpen size={20} strokeWidth={2} />
      <span className="fw-semibold">CampusOne</span>
    </div>
  );
}

export default BrandLogo;