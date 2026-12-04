import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const BackLink = ({text}: { text: string }) => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="flex mb-2 cursor-pointer items-center gap-2 text-base font-semibold text-teal-600 transition-all duration-200 hover:scale-105 active:scale-95 hover:text-teal-500"
    >
      <FiArrowLeft size={16} />
      {text}
    </button>
  );
};

export default BackLink;